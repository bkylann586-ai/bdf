import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Eye,
  EyeOff,
  FileText,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { protectPdfDocument } from '../../lib/protectPdf';
import { terminateQpdfInstance } from '../../lib/unlockPdf';
import { formatBytes } from '../../lib/fileHelpers';
import { validateSelectedFiles } from '../../lib/fileValidation';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

export const ProtectPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [userPassword, setUserPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [showUserPassword, setShowUserPassword] = useState(false);
  const [showOwnerPassword, setShowOwnerPassword] = useState(false);

  const [allowPrint, setAllowPrint] = useState(true);
  const [allowExtract, setAllowExtract] = useState(false);

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 100, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);
  const passwordInputRef = useRef<HTMLInputElement>(null);
  const confirmPasswordInputRef = useRef<HTMLInputElement>(null);
  const ownerPasswordInputRef = useRef<HTMLInputElement>(null);

  const scrubPasswordMemory = () => {
    setUserPassword('');
    setConfirmPassword('');
    setOwnerPassword('');
    setShowUserPassword(false);
    setShowOwnerPassword(false);
    if (passwordInputRef.current) passwordInputRef.current.value = '';
    if (confirmPasswordInputRef.current) confirmPasswordInputRef.current.value = '';
    if (ownerPasswordInputRef.current) ownerPasswordInputRef.current.value = '';
  };

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (file?.id) {
      passwordInputRef.current?.focus();
    }
  }, [file?.id]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      if (passwordInputRef.current) passwordInputRef.current.value = '';
      if (confirmPasswordInputRef.current) confirmPasswordInputRef.current.value = '';
      if (ownerPasswordInputRef.current) ownerPasswordInputRef.current.value = '';
    };
  }, []);

  const handleFileSelected = async (incomingFiles: File[]) => {
    if (statusRef.current === 'processing' || statusRef.current === 'success') return;
    if (incomingFiles.length === 0) return;

    setErrorMessage(null);
    const validation = await validateSelectedFiles(incomingFiles, {
      accept: 'application/pdf,.pdf',
      multiple: false,
      language,
    });

    if (validation.validFiles.length === 0) {
      if (validation.errorMessage) setErrorMessage(validation.errorMessage);
      return;
    }

    const selected = validation.validFiles[0];
    try {
      const { getPdfPageCount } = await import('../../lib/pdfUtils');
      const pages = await getPdfPageCount(selected);
      setStatus('idle');
      setResult(null);
      setUserPassword('');
      setConfirmPassword('');
      setOwnerPassword('');
      setFile({
        id: `${selected.name}-${Date.now()}`,
        file: selected,
        name: selected.name,
        size: selected.size,
        type: selected.type,
        pageCount: pages > 0 ? pages : undefined,
      });
    } catch (err) {
      setFile(null);
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذرت قراءة ملف PDF. قد يكون تالفاً أو مشفّراً بكلمة مرور.'
            : 'Failed to read PDF. It may be corrupted or encrypted.'
      );
    }
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        void handleFileSelected(dropped);
      },
      isAr ? 'حماية PDF بكلمة مرور' : 'Protect PDF',
      canAcceptDrop
    );
  }, [registerDropHandler, status, isAr]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('protect-pdf');
    try {
      const sample = await createSamplePdf('Confidential Contract', 2);
      await handleFileSelected([sample]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر إنشاء مستند العينة.'
            : 'Unable to generate sample PDF.'
      );
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    void terminateQpdfInstance();
    scrubPasswordMemory();
    setStatus('idle');
    setErrorMessage(
      isAr ? 'تم إلغاء التشفير وإيقاف المعالج.' : 'Encryption cancelled cleanly.'
    );
  };

  const handleProtect = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!file) return;

    if (!userPassword.trim()) {
      setErrorMessage(
        isAr
          ? 'يرجى إدخال كلمة مرور لفتح الملف.'
          : 'Please enter a password to protect this PDF.'
      );
      passwordInputRef.current?.focus();
      return;
    }

    if (userPassword !== confirmPassword) {
      setErrorMessage(
        isAr
          ? 'كلمتا المرور غير متطابقتين. يرجى التأكد من إدخالهما بشكل متطابق.'
          : 'Passwords do not match. Please enter the exact same open password twice.'
      );
      return;
    }

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 5, total: 100, message: t('progress.processing') });
    trackToolStart('protect-pdf');
    const startTime = Date.now();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Pass local options copy and wipe form state/DOM values immediately
    let pwdPayload: string | null = userPassword;
    let ownerPayload: string | null = ownerPassword;
    scrubPasswordMemory();

    try {
      const res = await protectPdfDocument(file, {
        userPassword: pwdPayload,
        ownerPassword: ownerPayload,
        allowPrint,
        allowExtract,
        language: langCode,
        signal: controller.signal,
        onProgress: (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
      });

      setResult(res);
      setStatus('success');
      trackToolSuccess('protect-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err) {
      if (controller.signal.aborted || (err instanceof Error && err.name === 'AbortError')) {
        setStatus('idle');
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : isAr
            ? 'فشل تشفير ملف PDF.'
            : 'Failed to encrypt PDF.';
      setStatus('error');
      setErrorMessage(message);
      trackToolError('protect-pdf', err instanceof Error ? err.name : 'ProtectPdfError');
    } finally {
      pwdPayload = null;
      ownerPayload = null;
      scrubPasswordMemory();
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    scrubPasswordMemory();
    setStatus('idle');
    setResult(null);
    setFile(null);
    setAllowPrint(true);
    setAllowExtract(false);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        onReset={handleReset}
        title={
          isAr
            ? 'تم تشفير وحماية ملف PDF بنجاح!'
            : 'PDF Password Protection Applied!'
        }
        relatedToolPath="/unlock-pdf"
        relatedToolName={t('tool.unlockPdf.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={isAr ? 'تشفير PDF بمعيار AES-256' : 'Protecting PDF with AES-256'}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-6">
      {/* Unrecoverable password warning */}
      <div
        data-unrecoverable-warning="true"
        className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-xs sm:text-sm text-amber-950"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold">
            {isAr
              ? 'تنبيه هام: لا يمكن استعادة كلمة المرور عند نسيانها'
              : 'Important: Passwords Cannot Be Recovered If Forgotten'}
          </div>
          <p className="leading-relaxed">
            {isAr
              ? 'يجري التشفير محلياً بالكامل بتقنية AES-256 داخل متصفحك دون إرسال الملف أو كلمة المرور إلى أي خادم. إذا فقدت كلمة المرور فلن يتمكن PDFQuick أو أي جهة أخرى من استعادتها أو فتح الملف.'
              : 'Encryption runs locally in your browser using AES-256 without storing keys or documents on any server. If you forget your open password, neither PDFQuick nor any recovery service can restore access to the encrypted file.'}
          </p>
        </div>
      </div>

      {!file ? (
        <div className="space-y-4">
          <DropZone
            accept=".pdf,application/pdf"
            multiple={false}
            onFilesSelected={(files) => {
              void handleFileSelected(files);
            }}
            onSampleRequested={handleLoadSample}
            sampleLabel={
              isAr
                ? 'تحميل مستند عينة لتجربة الحماية بكلمة مرور'
                : 'Load sample contract PDF to test encryption'
            }
          />
          {errorMessage && <ToolErrorBanner message={errorMessage} />}
        </div>
      ) : (
        <form onSubmit={handleProtect} className="space-y-6">
          {/* Selected file summary */}
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#7C3AED] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0F172A] truncate">{file.name}</div>
                <div className="text-xs text-[#64748B] font-mono tabular-nums">
                  {formatBytes(file.size)}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 min-h-[36px] rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white cursor-pointer"
            >
              {isAr ? 'تغيير الملف' : 'Change File'}
            </button>
          </div>

          {/* Passwords */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="protectUserPassword"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                {isAr ? 'كلمة مرور فتح الملف (مطلوبة)' : 'Open Document Password (Required)'}
              </label>
              <div className="relative">
                <input
                  ref={passwordInputRef}
                  id="protectUserPassword"
                  type={showUserPassword ? 'text' : 'password'}
                  value={userPassword}
                  onChange={(e) => {
                    setUserPassword(e.target.value);
                    if (errorMessage) setErrorMessage(null);
                  }}
                  placeholder={isAr ? 'أدخل كلمة مرور قوية' : 'Enter strong password'}
                  autoComplete="new-password"
                  className="w-full pe-10 ps-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
                <button
                  type="button"
                  onClick={() => setShowUserPassword((prev) => !prev)}
                  aria-label={
                    showUserPassword
                      ? isAr
                        ? 'إخفاء كلمة المرور'
                        : 'Hide password'
                      : isAr
                        ? 'إظهار كلمة المرور'
                        : 'Show password'
                  }
                  className="absolute inset-y-0 end-0 px-3 flex items-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                >
                  {showUserPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="protectConfirmPassword"
                className="block text-xs font-bold text-[#0F172A] mb-1.5"
              >
                {isAr ? 'تأكيد كلمة المرور' : 'Confirm Open Password'}
              </label>
              <input
                ref={confirmPasswordInputRef}
                id="protectConfirmPassword"
                type={showUserPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder={isAr ? 'أعد كتابة كلمة المرور' : 'Re-enter open password'}
                autoComplete="new-password"
                className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
            </div>
          </div>

          {/* Optional Owner Password */}
          <div>
            <label
              htmlFor="protectOwnerPassword"
              className="block text-xs font-bold text-[#0F172A] mb-1"
            >
              {isAr
                ? 'كلمة مرور المالك للصلاحيات (اختيارية)'
                : 'Owner Permissions Password (Optional)'}
            </label>
            <p className="text-[11px] text-[#64748B] mb-2">
              {isAr
                ? 'إذا تُركت فارغة، يولّد المتصفح مفتاح مالك عشوائياً لضمان تطبيق قيود الطباعة والنسخ في قارئات PDF.'
                : 'Leave blank to generate a cryptographic owner key automatically so viewer printing and copy restrictions stay enforced.'}
            </p>
            <div className="relative max-w-md">
              <input
                ref={ownerPasswordInputRef}
                id="protectOwnerPassword"
                type={showOwnerPassword ? 'text' : 'password'}
                value={ownerPassword}
                onChange={(e) => setOwnerPassword(e.target.value)}
                placeholder={
                  isAr ? 'اختياري: كلمة مرور إدارية منفصلة' : 'Optional separate permissions password'
                }
                autoComplete="new-password"
                className="w-full pe-10 ps-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CBD5E1] text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowOwnerPassword((prev) => !prev)}
                aria-label={
                  showOwnerPassword
                    ? isAr
                      ? 'إخفاء كلمة مرور المالك'
                      : 'Hide owner password'
                    : isAr
                      ? 'إظهار كلمة مرور المالك'
                      : 'Show owner password'
                }
                className="absolute inset-y-0 end-0 px-3 flex items-center text-[#64748B] hover:text-[#0F172A] cursor-pointer"
              >
                {showOwnerPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <QuickPresetBar
            presets={[
              {
                id: 'protect-strict',
                label: isAr ? 'أقصى تقييد (منع الطباعة والنسخ)' : 'Strict Lock (No Print / No Copy)',
                active: !allowPrint && !allowExtract,
                onSelect: () => {
                  setAllowPrint(false);
                  setAllowExtract(false);
                },
              },
              {
                id: 'protect-print-only',
                label: isAr ? 'سماح بالطباعة ومنع النسخ' : 'Allow Print Only (No Copy)',
                active: allowPrint && !allowExtract,
                onSelect: () => {
                  setAllowPrint(true);
                  setAllowExtract(false);
                },
              },
              {
                id: 'protect-open-only',
                label: isAr ? 'قفل الفتح مع كامل الصلاحيات' : 'Open Password Only (Print + Copy)',
                active: allowPrint && allowExtract,
                onSelect: () => {
                  setAllowPrint(true);
                  setAllowExtract(true);
                },
              },
            ]}
          />

          {/* Permissions checkboxes */}
          <fieldset className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-3">
            <legend className="text-xs font-bold text-[#0F172A] px-1 flex items-center gap-1.5">
              <KeyRound className="w-3.5 h-3.5 text-[#7C3AED]" />
              <span>
                {isAr ? 'صلاحيات المستلم بعد فتح الملف' : 'Recipient Permissions After Unlocking'}
              </span>
            </legend>

            <label
              htmlFor="allowPrintCheckbox"
              className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0F172A] cursor-pointer"
            >
              <input
                id="allowPrintCheckbox"
                type="checkbox"
                checked={allowPrint}
                onChange={(e) => setAllowPrint(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
              />
              <span>
                <strong className="font-semibold">
                  {isAr ? 'السماح بالطباعة' : 'Allow Printing'}
                </strong>{' '}
                <span className="text-[#64748B]">
                  {isAr
                    ? '(ألغِ التحديد لتقييد الطباعة في برامج القراءة الداعمة)'
                    : '(uncheck to restrict document printing)'}
                </span>
              </span>
            </label>

            <label
              htmlFor="allowExtractCheckbox"
              className="flex items-start gap-2.5 text-xs sm:text-sm text-[#0F172A] cursor-pointer"
            >
              <input
                id="allowExtractCheckbox"
                type="checkbox"
                checked={allowExtract}
                onChange={(e) => setAllowExtract(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-[#CBD5E1] text-[#2563EB]"
              />
              <span>
                <strong className="font-semibold">
                  {isAr ? 'السماح بنسخ النص والصور' : 'Allow Copying & Text Extraction'}
                </strong>{' '}
                <span className="text-[#64748B]">
                  {isAr
                    ? '(ألغِ التحديد لمنع تحديد ونسخ النصوص من القارئ)'
                    : '(uncheck to block clipboard copy and text extraction)'}
                </span>
              </span>
            </label>

            <div
              data-advisory-permissions-warning="true"
              className="mt-2 p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-start gap-2"
            >
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>
                {isAr
                  ? 'تحذير: الصلاحيات استشارية فقط — تلتزم بها قارئات PDF المتوافقة (مثل Adobe Acrobat)، لكن بعض المتصفحات والأدوات الخارجية قد تتجاهل قيود منع الطباعة أو النسخ، بينما تظل كلمة مرور فتح الملف هي الحماية التشفيرية الإلزامية.'
                  : 'Warning: Permissions are advisory — compliant PDF viewers honor Print and Copy flags, but some browsers or third-party tools ignore permission bits. Only the open document password enforces cryptographic access control.'}
              </span>
            </div>
          </fieldset>

          {errorMessage && <ToolErrorBanner message={errorMessage} />}

          <ToolActionBar
            statusNote={
              <span className="inline-flex items-center gap-1.5 text-xs text-[#047857] font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {isAr
                    ? 'تشفير AES-256 محلي عبر qpdf WebAssembly'
                    : 'Local AES-256 via qpdf WebAssembly'}
                </span>
              </span>
            }
          >
            <button
              id="protectPdfSubmitBtn"
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[46px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-bold shadow-sm transition-colors whitespace-nowrap cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {isAr ? 'تشفير وحماية PDF الآن' : 'Protect PDF with Password'}
              </span>
            </button>
          </ToolActionBar>
        </form>
      )}

      <div className="flex items-center gap-2 text-[11px] text-[#64748B] pt-2 border-t border-[#E2E8F0]">
        <ShieldAlert className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
        <span>
          {isAr
            ? 'لا يغادر المستند أو كلمة المرور جهازك، وتُفرَّغ حقول الإدخال تلقائياً فور التشفير.'
            : 'Both document bytes and entered passwords stay exclusively in browser memory and are cleared immediately upon completion.'}
        </span>
      </div>
    </div>
  );
};
