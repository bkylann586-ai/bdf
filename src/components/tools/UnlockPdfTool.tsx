import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  Unlock,
  Lock,
  ShieldCheck,
  Eye,
  EyeOff,
  Loader2,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';
import { ProcessingFile, ProcessingResult, UnlockPdfInspection } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { Link } from '../Link';
import { inspectPdfEncryption, unlockPdfDocument } from '../../lib/unlockPdf';
import { formatBytes } from '../../lib/fileHelpers';
import { validateSelectedFiles } from '../../lib/fileValidation';
import {
  createSampleEncryptedPdf,
  SAMPLE_ENCRYPTED_PDF_PASSWORD,
} from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import {
  trackToolStart,
  trackToolSuccess,
  trackToolError,
  trackSampleUse,
} from '../../lib/analytics';

export const UnlockPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [inspection, setInspection] = useState<UnlockPdfInspection | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isSampleFile, setIsSampleFile] = useState(false);

  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 100, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusRef = useRef(status);
  const isInspectingRef = useRef(isInspecting);
  const passwordInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    isInspectingRef.current = isInspecting;
  }, [isInspecting]);

  const handleFileSelected = async (files: File[], fromSample: boolean = false) => {
    if (
      isInspectingRef.current ||
      statusRef.current === 'processing' ||
      statusRef.current === 'success'
    ) {
      return;
    }
    if (files.length === 0) return;

    setErrorMessage(null);

    const validation = await validateSelectedFiles(files, {
      accept: 'application/pdf,.pdf',
      multiple: false,
      language,
    });

    const errorParts: string[] = [];
    if (validation.errorMessage) {
      errorParts.push(validation.errorMessage);
    }
    if (validation.validFiles.length === 0) {
      if (errorParts.length > 0) setErrorMessage(errorParts.join(' '));
      return;
    }

    const selected = validation.validFiles[0];
    const id = `${selected.name}-${Date.now()}`;

    setIsInspecting(true);
    try {
      const inspected = await inspectPdfEncryption(selected);

      if (errorParts.length > 0) {
        setErrorMessage(errorParts.join(' '));
      }

      setStatus('idle');
      setResult(null);
      setPassword('');
      setShowPassword(false);
      setIsSampleFile(fromSample);
      setInspection(inspected);
      setFile({
        id,
        file: selected,
        name: selected.name,
        size: selected.size,
        type: selected.type,
        pageCount: inspected.pageCount,
      });

      setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 60);
    } catch (err: any) {
      errorParts.push(
        err?.message || (isAr ? 'فشل فحص ملف PDF.' : 'Failed to inspect PDF file.')
      );
      setErrorMessage(errorParts.join(' '));
    } finally {
      setIsInspecting(false);
    }
  };

  useEffect(() => {
    const canAcceptDrop = !isInspecting && (status === 'idle' || status === 'error');
    return registerDropHandler(
      (dropped) => {
        handleFileSelected(dropped, false);
      },
      t('tool.unlockPdf.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status, isInspecting]);

  const handleLoadSample = async () => {
    if (isInspectingRef.current) return;
    setErrorMessage(null);
    setIsInspecting(true);
    trackSampleUse('unlock-pdf');
    try {
      const sample = await createSampleEncryptedPdf();
      isInspectingRef.current = false;
      setIsInspecting(false);
      await handleFileSelected([sample], true);
    } catch (err: any) {
      setIsInspecting(false);
      setErrorMessage(
        isAr
          ? `تعذر إنشاء ملف PDF المشفر التجريبي: ${err?.message || 'خطأ غير معروف'}`
          : `Could not create encrypted sample PDF: ${err?.message || 'Unknown error'}`
      );
    }
  };

  const handleUnlock = async (e?: React.FormEvent, overridePassword?: string) => {
    if (e) e.preventDefault();
    if (!file || !inspection) return;
    if (inspection.status === 'unencrypted') return;

    const effectivePassword = overridePassword !== undefined ? overridePassword : password;

    if (inspection.requiresPassword && effectivePassword.length === 0) {
      setErrorMessage(
        isAr
          ? 'يرجى إدخال كلمة مرور PDF لفتح قفل هذا المستند.'
          : 'Please enter the PDF password to unlock this document.'
      );
      passwordInputRef.current?.focus();
      return;
    }

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 5, total: 100, message: t('progress.processing') });
    trackToolStart('unlock-pdf');
    const startTime = Date.now();

    try {
      const res = await unlockPdfDocument(file, effectivePassword, (curr, tot, msg) => {
        setProgress({ current: curr, total: tot, message: msg });
      });

      // Clear password from React state after decryption finishes
      setPassword('');
      setShowPassword(false);
      setResult(res);
      setStatus('success');
      trackToolSuccess('unlock-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err?.message || (isAr ? 'فشل فتح قفل ملف PDF.' : 'Failed to unlock PDF.'));
      trackToolError('unlock-pdf', err?.name || 'UnlockPdfError');
      setTimeout(() => {
        passwordInputRef.current?.focus();
      }, 50);
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setResult(null);
    setFile(null);
    setInspection(null);
    setIsSampleFile(false);
    setPassword('');
    setShowPassword(false);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        onReset={handleReset}
        title={t('tool.unlockPdf.successTitle')}
        relatedToolPath="/edit-pdf-metadata"
        relatedToolName={t('tool.editMetadata.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.unlockPdf.title')}
      />
    );
  }

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)]">
      {isInspecting && !file ? (
        <div
          role="status"
          aria-live="polite"
          className="py-12 flex flex-col items-center justify-center text-center space-y-3"
        >
          <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin" />
          <p className="text-sm font-semibold text-[#102A56]">
            {isAr ? 'جارٍ فحص تشفير PDF محليًا...' : 'Inspecting PDF encryption locally...'}
          </p>
          <p className="text-xs text-[#64748B]">
            {isAr
              ? 'جارٍ تحميل وحدة فك التشفير WebAssembly داخل ذاكرة المتصفح (دون أي رفع).'
              : 'Loading WebAssembly decryption module in browser memory (zero uploads).'}
          </p>
        </div>
      ) : !file ? (
        <div className="space-y-3">
          <DropZone
            accept="application/pdf,.pdf"
            multiple={false}
            delegateValidation={true}
            onFilesSelected={(selected) => handleFileSelected(selected, false)}
            onSampleRequested={handleLoadSample}
            sampleLabel={isAr ? 'جرّب ملف PDF تجريبيًا مشفرًا بتقنية AES-256' : 'Try with a sample AES-256 encrypted PDF'}
            helperText={
              isAr
                ? 'اختر أو أسقط ملف PDF مشفرًا واحدًا ضمن سعة ذاكرة المتصفح لإزالة كلمة المرور أو قيود الصلاحيات محليًا.'
                : 'Select or drop 1 encrypted PDF file within your browser memory budget to remove password or permission locks inside your browser.'
            }
          />
          <ToolErrorBanner message={errorMessage} hideUnlockLink />
        </div>
      ) : (
        <form onSubmit={handleUnlock} className="space-y-6">
          {/* File Overview Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#17243A] truncate">{file.name}</p>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] font-mono tabular-nums mt-0.5">
                  <span>{formatBytes(file.size)}</span>
                  {typeof file.pageCount === 'number' && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {isAr
                          ? `${file.pageCount} ${file.pageCount === 1 ? 'صفحة' : 'صفحات'}`
                          : `${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'}`}
                      </span>
                    </>
                  )}
                  {inspection?.pdfVersion && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>PDF {inspection.pdfVersion}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              {inspection?.status === 'password-required' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-semibold">
                  <Lock className="w-3 h-3" />
                  <span>{isAr ? 'مطلوب كلمة مرور' : 'Password Required'}</span>
                </span>
              )}
              {inspection?.status === 'owner-locked' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EFF6FF] text-[#102A56] border border-[#2563EB]/30 text-[11px] font-semibold">
                  <KeyRound className="w-3 h-3 text-[#2563EB]" />
                  <span>{isAr ? 'قيود صلاحيات المالك' : 'Owner Restrictions'}</span>
                </span>
              )}
              {inspection?.status === 'unencrypted' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-200 text-[11px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{isAr ? 'مفتوح بالفعل' : 'Already Unlocked'}</span>
                </span>
              )}

              <button
                type="button"
                onClick={handleReset}
                className="text-xs font-medium text-[#64748B] hover:text-[#102A56] underline whitespace-nowrap cursor-pointer"
              >
                {isAr ? 'اختر ملفًا آخر' : 'Choose different file'}
              </button>
            </div>
          </div>

          {/* Client-Side Privacy Notice */}
          <div className="flex items-start gap-2.5 p-3.5 bg-emerald-50/70 border border-emerald-200/80 rounded-xl text-xs text-emerald-900">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {isAr ? (
                <>
                  <strong>فك تشفير داخل المتصفح بنسبة 100%:</strong> يبقى ملف PDF وكلمة المرور محصورين داخل ذاكرة WebAssembly المحلية على جهازك ولا يُرسلان أبدًا عبر الشبكة.
                </>
              ) : (
                <>
                  <strong>100% Browser-Only Decryption:</strong> Both your PDF and password remain strictly inside local WebAssembly memory on your device and are never transmitted over the network.
                </>
              )}
            </p>
          </div>

          {/* Unencrypted File Feedback */}
          {inspection?.status === 'unencrypted' ? (
            <div className="p-5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl space-y-3">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-bold text-[#102A56]">
                    {isAr ? 'هذا الملف غير محمي بكلمة مرور' : 'This PDF is not password-protected'}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    {isAr
                      ? 'لم يتم اكتشاف كلمة مرور للفتح أو قيود صلاحيات مالك على هذا المستند. يمكنك معالجته فورًا بأي أداة من أدوات PDFQuick:'
                      : 'No open password or owner permission restrictions were detected on this document. You can process it immediately with any PDFQuick tool:'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 ps-7">
                <Link
                  to="/merge-pdf"
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-[#17243A] hover:text-[#2563EB] rounded-lg transition-colors"
                >
                  {t('tool.merge.title')}
                </Link>
                <Link
                  to="/compress-pdf"
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-[#17243A] hover:text-[#2563EB] rounded-lg transition-colors"
                >
                  {t('tool.compress.title')}
                </Link>
                <Link
                  to="/edit-pdf-metadata"
                  className="px-3 py-1.5 text-xs font-semibold bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-[#17243A] hover:text-[#2563EB] rounded-lg transition-colors"
                >
                  {t('tool.editMetadata.title')}
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {inspection?.status === 'owner-locked' && (
                <div className="p-3.5 bg-[#EFF6FF] border border-[#2563EB]/25 rounded-xl text-xs text-[#102A56] leading-relaxed">
                  {isAr ? (
                    <>
                      <strong>تم اكتشاف قيود الصلاحيات:</strong> يفتح هذا الملف بدون كلمة مرور للمستخدم، لكنه يحتوي على قيود للمالك (مثل تعطيل الطباعة أو النسخ أو التعديل). اضغط على <strong>{t('tool.unlockPdf.button')}</strong> مباشرة لإزالة تلك القيود، أو أدخل كلمة مرور المالك إذا طُلب منك.
                    </>
                  ) : (
                    <>
                      <strong>Permission Restrictions Detected:</strong> This PDF opens without a user password, but has owner restrictions (such as disabled printing, copying, or editing). Click <strong>{t('tool.unlockPdf.button')}</strong> directly to strip those restrictions, or enter an owner password if prompted.
                    </>
                  )}
                </div>
              )}

              {isSampleFile && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900">
                  <div>
                    <span className="font-semibold">
                      {isAr ? 'كلمة مرور ملف PDF التجريبي المشفر:' : 'Sample Encrypted PDF Password:'}
                    </span>{' '}
                    <code className="px-1.5 py-0.5 bg-white border border-amber-200 rounded font-mono font-bold text-amber-950">
                      {SAMPLE_ENCRYPTED_PDF_PASSWORD}
                    </code>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setPassword(SAMPLE_ENCRYPTED_PDF_PASSWORD);
                      setErrorMessage(null);
                    }}
                    className="px-3 py-1.5 bg-amber-800 hover:bg-amber-900 text-white font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isAr ? 'تعبئة كلمة المرور التجريبية' : 'Fill demo password'}
                  </button>
                </div>
              )}

              <div>
                <label
                  htmlFor="unlockPdfPasswordInput"
                  className="block text-xs font-semibold text-[#17243A] mb-1.5"
                >
                  {inspection?.requiresPassword
                    ? isAr
                      ? 'أدخل كلمة مرور PDF (مطلوبة)'
                      : 'Enter PDF Password (Required)'
                    : isAr
                      ? 'كلمة مرور المالك (اختيارية)'
                      : 'Owner Password (Optional)'}
                </label>

                <div className="relative">
                  <input
                    ref={passwordInputRef}
                    id="unlockPdfPasswordInput"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="off"
                    spellCheck={false}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (errorMessage) setErrorMessage(null);
                    }}
                    placeholder={
                      inspection?.requiresPassword
                        ? isAr
                          ? 'أدخل كلمة مرور الفتح أو المالك...'
                          : 'Enter the open or owner password...'
                        : isAr
                          ? 'اختياري — اتركه فارغًا لإزالة قيود الصلاحيات'
                          : 'Optional — leave blank to remove owner restrictions'
                    }
                    className="w-full min-h-[44px] text-sm ps-3.5 pe-11 py-2.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? isAr
                          ? 'إخفاء كلمة المرور'
                          : 'Hide password'
                        : isAr
                          ? 'إظهار كلمة المرور'
                          : 'Show password'
                    }
                    className="absolute end-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#64748B] hover:text-[#17243A] rounded-lg cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
                <p className="text-[11px] text-[#64748B] mt-1.5">
                  {isAr
                    ? 'يدعم ملفات PDF المشفرة بخوارزميات RC4 (40/128 بت) وAES-128 وAES-256 سواء بكلمة مرور فتح المستند أو كلمة مرور المالك.'
                    : 'Supports RC4 (40/128-bit), AES-128, and AES-256 encrypted PDFs with either the document open password or owner password.'}
                </p>
              </div>
            </div>
          )}

          <QuickPresetBar
            presets={[
              ...(isSampleFile
                ? [
                    {
                      id: 'unlock-fill-sample',
                      label: isAr ? 'تعبئة كلمة المرور التجريبية' : 'Fill Sample Password',
                      onSelect: () => {
                        setPassword(SAMPLE_ENCRYPTED_PDF_PASSWORD);
                        setErrorMessage(null);
                      },
                    },
                  ]
                : []),
              ...(inspection?.status === 'owner-locked'
                ? [
                    {
                      id: 'unlock-strip-owner',
                      label: isAr ? 'إزالة قيود المالك بدون كلمة مرور' : 'Strip Owner Locks Directly',
                      onSelect: () => {
                        setPassword('');
                        setErrorMessage(null);
                        void handleUnlock(undefined, '');
                      },
                    },
                  ]
                : []),
              {
                id: 'unlock-toggle-visibility',
                label: showPassword
                  ? isAr
                    ? 'إخفاء كلمة المرور'
                    : 'Hide Password Characters'
                  : isAr
                    ? 'كشف كلمة المرور'
                    : 'Reveal Password Characters',
                onSelect: () => setShowPassword((prev) => !prev),
              },
              {
                id: 'unlock-clear-pwd',
                label: isAr ? 'تفريغ حقل كلمة المرور' : 'Clear Password Field',
                disabled: password.length === 0,
                onSelect: () => {
                  setPassword('');
                  setErrorMessage(null);
                  passwordInputRef.current?.focus();
                },
              },
            ]}
          />

          <ToolErrorBanner message={errorMessage} hideUnlockLink />

          {inspection?.status !== 'unencrypted' && (
            <ToolActionBar>
              <button
                type="submit"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
              >
                <Unlock className="w-4 h-4" />
                <span>{t('tool.unlockPdf.button')}</span>
              </button>
            </ToolActionBar>
          )}
        </form>
      )}
    </div>
  );
};
