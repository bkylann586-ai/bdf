import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Info,
  Sparkles,
  Wrench,
} from 'lucide-react';
import {
  ProcessingFile,
  ProcessingResult,
  RepairPdfDiagnosticReport,
  RepairPdfMode,
} from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { repairPdfDocument } from '../../lib/repairPdf';
import { terminateQpdfInstance } from '../../lib/unlockPdf';
import { formatBytes } from '../../lib/fileHelpers';
import { validateSelectedFiles } from '../../lib/fileValidation';
import { createDamagedSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

export const RepairPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [mode, setMode] = useState<RepairPdfMode>('qpdf-recover');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 100, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [diagnostics, setDiagnostics] = useState<RepairPdfDiagnosticReport | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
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
    setStatus('idle');
    setResult(null);
    setDiagnostics(null);
    setFile({
      id: `${selected.name}-${Date.now()}`,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
    });
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        void handleFileSelected(dropped);
      },
      isAr ? 'إصلاح ملف PDF' : 'Repair PDF',
      canAcceptDrop
    );
  }, [registerDropHandler, status, isAr]);

  const handleLoadDamagedSample = async () => {
    if (status === 'processing') return;
    setErrorMessage(null);
    trackSampleUse('repair-pdf');
    try {
      const sample = await createDamagedSamplePdf();
      await handleFileSelected([sample]);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر إنشاء ملف العينة التالف.'
            : 'Failed to generate damaged sample PDF.'
      );
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    void terminateQpdfInstance();
    setStatus('idle');
    setErrorMessage(
      isAr
        ? 'تم إلغاء عملية الإصلاح وإيقاف المعالج.'
        : 'PDF repair cancelled and local worker stopped.'
    );
  };

  const handleRepair = async () => {
    if (!file) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setDiagnostics(null);
    setStatus('processing');
    setProgress({
      current: 0,
      total: 100,
      message: isAr ? 'جاري فحص هيكل PDF محلياً...' : 'Scanning PDF file structure locally...',
    });
    trackToolStart('repair-pdf');
    const startedAt = Date.now();

    try {
      const output = await repairPdfDocument(
        file,
        mode,
        langCode,
        (curr, tot, msg) => setProgress({ current: curr, total: tot, message: msg }),
        controller.signal
      );

      setResult(output.result);
      setDiagnostics(output.diagnostics);
      setStatus('success');
      trackToolSuccess('repair-pdf', {
        durationMs: Date.now() - startedAt,
        pageCount: output.result.pageCount,
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء إصلاح PDF. الملف لا يزال محملاً وجاهزاً لإعادة المحاولة.'
            : 'PDF repair cancelled. Your file remains loaded.'
        );
        return;
      }

      const msg =
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر إصلاح ملف PDF نظراً لتلف حرج.'
            : 'Unable to repair this PDF due to severe structural corruption.';
      setStatus('error');
      setErrorMessage(msg);
      trackToolError('repair-pdf', err instanceof Error ? err.name : 'RepairError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setFile(null);
    setResult(null);
    setDiagnostics(null);
    setStatus('idle');
    setErrorMessage(null);
  };

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.repair.title')}
        onCancel={handleCancel}
      />
    );
  }

  if (status === 'success' && result) {
    return (
      <div className="space-y-4">
        <SuccessDownload
          result={result}
          onReset={handleReset}
          title={t('tool.repair.successTitle')}
          originalFile={file?.file || null}
          relatedToolPath="/compress-pdf"
          relatedToolName={isAr ? 'ضغط PDF' : 'Compress PDF'}
        />

        {diagnostics && (
          <div
            data-testid="repair-diagnostics"
            className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-5 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-3 text-start"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#17243A]">
                <CheckCircle2 className="w-4 h-4 text-[#10B981]" />
                <span>
                  {isAr ? 'تقرير فحص وإصلاح البنية (qpdf-wasm)' : 'PDF Structure Repair Diagnostics'}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums text-[#64748B]">
                {diagnostics.pdfVersion && <span>PDF {diagnostics.pdfVersion}</span>}
                <span>·</span>
                <span>exit {diagnostics.exitCode}</span>
                <span>·</span>
                <span>
                  {diagnostics.warningsCount}{' '}
                  {isAr ? 'تحذيرات معالجة' : 'resolved warning(s)'}
                </span>
              </div>
            </div>

            {diagnostics.warnings.length > 0 ? (
              <details className="rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] p-3 text-xs">
                <summary className="cursor-pointer font-semibold text-[#17243A]">
                  {isAr
                    ? `عرض تفاصيل التشخيص المعالجة (${diagnostics.warnings.length})`
                    : `Inspect recovered diagnostic messages (${diagnostics.warnings.length})`}
                </summary>
                <ul className="mt-2 space-y-1 font-mono text-[11px] text-[#475569] list-disc ps-5">
                  {diagnostics.warnings.map((w, idx) => (
                    <li key={idx} className="break-words">
                      {w}
                    </li>
                  ))}
                </ul>
              </details>
            ) : (
              <p className="text-xs text-[#64748B]">
                {isAr
                  ? 'أعيد بناء جدول المراجع المتقاطعة (XRef) وحزم الكائنات نظيفاً دون أخطاء متبقية.'
                  : 'Rebuilt cross-reference table and object streams cleanly with zero remaining structural warnings.'}
              </p>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-6">
      {/* Honest Capability Limitation Notice */}
      <div
        data-testid="repair-honest-notice"
        className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-start"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed space-y-1">
          <p className="font-bold">
            {isAr
              ? 'ملاحظة مهمة حول حدود إصلاح ملفات PDF التالفة'
              : 'Honest Scope: What Local PDF Repair Can & Cannot Recover'}
          </p>
          <p>
            {isAr
              ? 'يعيد محرك WebAssembly بناء جداول XRef التالفة وذيول الملف المكسورة وفهارس الكائنات إذا بقيت بيانات الصفحات سليمة. أمّا الملفات المبتورة في منتصف التنزيل أو التي فقدت ترويستها الثنائية (%PDF-) أو بيانات صورها الخام فلا يمكن استردادها تلقائياً.'
              : 'WebAssembly qpdf repair recovers damaged XRef tables, broken trailers, and misaligned object streams when raw page objects remain intact. Severely truncated downloads, overwritten %PDF- headers, or missing compressed image streams cannot be regenerated.'}
          </p>
        </div>
      </div>

      {!file ? (
        <div className="space-y-4">
          <DropZone
            accept="application/pdf,.pdf"
            multiple={false}
            delegateValidation={true}
            onFilesSelected={(files) => void handleFileSelected(files)}
            helperText={
              isAr
                ? 'أدرج ملف PDF تالفاً أو متعذر الفتح لإصلاح بنيته في ذاكرة المتصفح.'
                : 'Drop a damaged or unreadable PDF file to reconstruct its structure inside browser memory.'
            }
          />

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => void handleLoadDamagedSample()}
              className="inline-flex items-center gap-2 px-4 py-2 min-h-[42px] text-xs font-semibold text-[#102A56] bg-[#EFF6FF] border border-[#BFDBFE] hover:border-[#2563EB] rounded-xl cursor-pointer transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
              <span>
                {isAr
                  ? 'تجربة ملف PDF تالف نموذجياً (XRef معطّل)'
                  : 'Try with Damaged Sample PDF (Broken XRef)'}
              </span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6 text-start">
          {/* Selected File Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#047857] text-white flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {formatBytes(file.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#64748B] hover:text-[#102A56] bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
            >
              {isAr ? 'تغيير الملف' : 'Choose different file'}
            </button>
          </div>

          {/* One-click Preset Bar */}
          <QuickPresetBar
            title={isAr ? 'وضع الإصلاح السريع' : 'Repair Engine Mode'}
            presets={[
              {
                id: 'repair-qpdf-recover',
                label: isAr ? 'استرداد qpdf القياسي (موصى به)' : 'QPDF Recovery (Recommended)',
                active: mode === 'qpdf-recover',
                onSelect: () => setMode('qpdf-recover'),
              },
              {
                id: 'repair-qpdf-linearize',
                label: isAr ? 'إصلاح + تسريع الويب (Linearize)' : 'Repair + Web Linearize',
                active: mode === 'qpdf-linearize',
                onSelect: () => setMode('qpdf-linearize'),
              },
              {
                id: 'repair-pdflib-rebuild',
                label: isAr ? 'إعادة بناء شجرة الصفحات (Worker)' : 'Clean Page Rebuild (Worker)',
                active: mode === 'pdflib-rebuild',
                onSelect: () => setMode('pdflib-rebuild'),
              },
            ]}
          />

          {/* Detailed Mode Breakdown */}
          <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex items-start gap-2.5 text-xs text-[#475569]">
            <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {mode === 'qpdf-recover'
                ? isAr
                  ? 'يفحص محرك qpdf WebAssembly المستند سطراً بسطر ويعيد بناء جدول المراجع المتقاطعة (XRef) والذيل مع الإبلاغ عن أي تحذيرات مُعالجة.'
                  : 'qpdf-wasm inspects raw cross-reference tables, recovers orphaned streams, and rewrites a clean PDF index without flattening text.'
                : mode === 'qpdf-linearize'
                  ? isAr
                    ? 'يعيد تنظيم كائنات الملف ويحسّن الصفحة الأولى للعرض السريع على الإنترنت مع إعادة كتابة جدول XRef بالكامل.'
                    : 'Reconstructs XRef tables and linearizes object ordering for fast progressive browser viewing.'
                  : isAr
                    ? 'ينسخ الصفحات القابلة للقراءة إلى مستند PDF نظيف جديد عبر Web Worker كخيار بديل إذا تعثّر الفهرس الأصلي.'
                    : 'Salvages readable page dictionaries via pdf-lib inside a dedicated Web Worker into a brand-new PDF container.'}
            </p>
          </div>

          <ToolActionBar>
            <button
              type="button"
              onClick={() => void handleRepair()}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Wrench className="w-4 h-4" />
              <span>{t('tool.repair.button')}</span>
            </button>
          </ToolActionBar>
        </div>
      )}

      <ToolErrorBanner message={errorMessage} />
    </div>
  );
};
