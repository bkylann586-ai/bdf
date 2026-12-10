import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  FileSearch,
  FileText,
  ScanText,
  Search,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  OcrLanguageCode,
  OcrMode,
  OcrPdfOptions,
  OcrPdfResult,
  ProcessingFile,
} from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { PerformanceMonitor } from '../PerformanceMonitor';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { OCR_LANGUAGE_OPTIONS } from '../../lib/ocrLanguages';
import { downloadBlob, formatBytes } from '../../lib/fileHelpers';
import { validateSelectedFiles } from '../../lib/fileValidation';
import { useTranslation } from '../../lib/i18n';
import { useAutoDownload, useAutoDownloadOnce } from '../../lib/autoDownload';
import { useGlobalDrop } from '../../lib/globalDrop';
import {
  trackToolError,
  trackToolStart,
  trackToolSuccess,
  trackSampleUse,
} from '../../lib/analytics';

export const OcrPdfTool: React.FC = () => {
  const { t, language: uiLanguage } = useTranslation();
  const isAr = uiLanguage === 'ar';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [language, setLanguage] = useState<OcrLanguageCode>(() => (uiLanguage === 'ar' ? 'ara' : 'eng'));
  const [mode, setMode] = useState<OcrMode>('hybrid');
  const [scale, setScale] = useState<number>(1.5);
  const [pageSelection, setPageSelection] = useState<'all' | 'range'>('all');
  const [pageRange, setPageRange] = useState('1');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 100, message: '' });
  const [result, setResult] = useState<OcrPdfResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [selectedPageFilter, setSelectedPageFilter] = useState<number | 'all'>('all');
  const [textFilterQuery, setTextFilterQuery] = useState('');
  const [copiedText, setCopiedText] = useState(false);
  const [autoDownloadEnabled] = useAutoDownload();
  const didAutoDownload = useAutoDownloadOnce(
    status === 'success' ? result?.searchablePdfBlob : null,
    result?.searchablePdfFilename,
    autoDownloadEnabled
  );

  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);
  const hasManualLanguageSelectionRef = useRef(false);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    if (!hasManualLanguageSelectionRef.current && status === 'idle' && !file) {
      setLanguage(uiLanguage === 'ar' ? 'ara' : 'eng');
    }
  }, [uiLanguage, status, file]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleFileSelected = async (files: File[]) => {
    if (statusRef.current === 'processing' || statusRef.current === 'success') return;
    if (files.length === 0) return;

    setErrorMessage(null);
    const validation = await validateSelectedFiles(files, {
      accept: 'application/pdf,.pdf',
      multiple: false,
      language: uiLanguage,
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

    let pageCount = 1;
    try {
      const { getPdfPageCount } = await import('../../lib/pdfUtils');
      pageCount = await getPdfPageCount(selected);
    } catch (err: any) {
      setErrorMessage(
        err?.message || (isAr ? 'تعذر قراءة مستند PDF.' : 'Failed to read PDF document.')
      );
      return;
    }

    if (errorParts.length > 0) {
      setErrorMessage(errorParts.join(' '));
    }

    setResult(null);
    setStatus('idle');
    setSelectedPageFilter('all');
    setTextFilterQuery('');
    setFile({
      id,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type || 'application/pdf',
      pageCount,
    });
    setPageRange(pageCount > 1 ? `1-${Math.min(5, pageCount)}` : '1');
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFileSelected(dropped);
      },
      t('tool.ocrPdf.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('ocr-pdf');
    try {
      const { createSampleScannedPdf } = await import('../../lib/sampleFiles');
      const sample = await createSampleScannedPdf();
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء ملف PDF الممسوح التجريبي: ${err?.message || 'خطأ غير معروف'}`
          : `Could not create sample scanned PDF: ${err?.message || 'Unknown error'}`
      );
    }
  };

  const handleRunOcr = async () => {
    if (!file) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({
      current: 2,
      total: 100,
      message: isAr ? 'جارٍ تهيئة بيئة التعرف الضوئي المحلية...' : 'Initializing client-side OCR workspace...',
    });
    trackToolStart('ocr-pdf');
    const startedAt = Date.now();

    try {
      const options: OcrPdfOptions = {
        language,
        mode,
        scale,
        pageSelection,
        pageRange,
      };

      const { runPdfOcr } = await import('../../lib/ocrPdf');
      const ocrResult = await runPdfOcr(file, options, {
        signal: controller.signal,
        onProgress: (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
      });

      setResult(ocrResult);
      setSelectedPageFilter('all');
      setTextFilterQuery('');
      setStatus('success');
      trackToolSuccess('ocr-pdf', {
        durationMs: Date.now() - startedAt,
        pageCount: ocrResult.totalProcessedPages,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء التعرف الضوئي. يمكنك تعديل الإعدادات أو إعادة التشغيل في أي وقت.'
            : 'OCR run cancelled. Adjust settings or restart whenever ready.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(
        err?.message ||
          (isAr ? 'تعذر تنفيذ التعرف الضوئي على هذا المستند.' : 'OCR recognition failed for this document.')
      );
      trackToolError('ocr-pdf', err?.name || 'OcrError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleCancelOcr = () => {
    abortControllerRef.current?.abort();
  };

  const handleDownloadSearchablePdf = () => {
    if (!result) return;
    downloadBlob(result.searchablePdfBlob, result.searchablePdfFilename);
  };

  const handleDownloadText = () => {
    if (!result) return;
    const textBlob = new Blob([result.combinedText], {
      type: 'text/plain;charset=utf-8',
    });
    downloadBlob(textBlob, result.textFilename);
  };

  const handleCopyAllText = async () => {
    if (!result || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(displayedText || result.combinedText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      setErrorMessage(
        isAr
          ? 'تم رفض الوصول إلى الحافظة وفق أذونات المتصفح.'
          : 'Clipboard access was denied by browser permissions.'
      );
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    hasManualLanguageSelectionRef.current = false;
    setLanguage(uiLanguage === 'ar' ? 'ara' : 'eng');
    setFile(null);
    setResult(null);
    setStatus('idle');
    setErrorMessage(null);
    setSelectedPageFilter('all');
    setTextFilterQuery('');
    setCopiedText(false);
  };

  const visiblePages = useMemo(() => {
    if (!result) return [];
    let pages = result.pages;
    if (selectedPageFilter !== 'all') {
      pages = pages.filter((p) => p.pageNumber === selectedPageFilter);
    }
    const q = textFilterQuery.trim().toLowerCase();
    if (q) {
      pages = pages.filter((p) => p.text.toLowerCase().includes(q));
    }
    return pages;
  }, [result, selectedPageFilter, textFilterQuery]);

  const displayedText = useMemo(() => {
    if (visiblePages.length === 0) return '';
    if (visiblePages.length === 1 && selectedPageFilter !== 'all') {
      return (
        visiblePages[0].text ||
        (isAr ? '(لم يتم التعرف على نص في هذه الصفحة.)' : '(No text recognized on this page.)')
      );
    }
    return visiblePages
      .map(
        (p) =>
          isAr
            ? `=== صفحة ${p.pageNumber} (${p.source === 'ocr' ? `OCR · ثقة ${p.confidence ?? 0}%` : 'نص مضمن'}) ===\n${
                p.text || '(لم يتم اكتشاف نص في هذه الصفحة)'
              }`
            : `=== Page ${p.pageNumber} (${p.source === 'ocr' ? `OCR · ${p.confidence ?? 0}% confidence` : 'Embedded Text'}) ===\n${
                p.text || '(No text detected on this page)'
              }`
      )
      .join('\n\n');
  }, [visiblePages, selectedPageFilter, isAr]);

  const containsArabicResult = /[\u0600-\u06FF]/.test(displayedText) || language.includes('ara');

  if (status === 'processing') {
    return (
      <div className="space-y-4">
        <ProcessingProgress
          current={progress.current}
          total={progress.total}
          message={progress.message}
          operationTitle={t('tool.ocrPdf.title')}
          stageName="Tesseract.js WASM"
        />
        <div className="flex justify-center">
          <button
            type="button"
            onClick={handleCancelOcr}
            className="px-4 py-2 text-xs font-semibold text-[#17243A] hover:text-[#102A56] bg-white hover:bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap cursor-pointer"
          >
            {isAr ? 'إلغاء معالجة OCR' : 'Cancel OCR Processing'}
          </button>
        </div>
      </div>
    );
  }

  if (status === 'success' && result) {
    return (
      <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-6">
        {/* Header & Primary Export Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#E2E8F0]">
          <div>
            <h3 className="text-xl font-bold text-[#102A56]">
              {t('tool.ocrPdf.successTitle')}
            </h3>
            <p className="text-xs text-[#64748B] mt-1 tabular-nums">
              <span>
                {isAr
                  ? `تمت معالجة ${result.totalProcessedPages} ${result.totalProcessedPages === 1 ? 'صفحة' : 'صفحات'}`
                  : `${result.totalProcessedPages} ${result.totalProcessedPages === 1 ? 'page' : 'pages'} processed`}
              </span>
              <span aria-hidden="true"> · </span>
              <span>
                {isAr
                  ? `تم استخراج ${result.totalWords.toLocaleString()} كلمة`
                  : `${result.totalWords.toLocaleString()} words extracted`}
              </span>
              {result.averageConfidence !== null && (
                <>
                  <span aria-hidden="true"> · </span>
                  <span>
                    {isAr
                      ? `متوسط دقة OCR: ${result.averageConfidence}%`
                      : `${result.averageConfidence}% avg OCR confidence`}
                  </span>
                </>
              )}
              <span aria-hidden="true"> · </span>
              <span>{(result.durationMs / 1000).toFixed(1)}s</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadSearchablePdf}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isAr ? 'تنزيل PDF قابل للبحث' : 'Download Searchable PDF'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadText}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#17243A] bg-[#F4F7FB] hover:bg-[#E2E8F0]/60 border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-[#2563EB]" />
              <span>{isAr ? 'حفظ .TXT' : 'Save .TXT'}</span>
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[#17243A] hover:text-[#102A56] bg-white hover:bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isAr ? 'معالجة ملف PDF آخر' : 'OCR another PDF'}
            </button>
          </div>
        </div>

        {didAutoDownload && (
          <p
            data-auto-downloaded="true"
            role="status"
            className="text-xs font-semibold text-[#047857]"
          >
            {isAr
              ? '✓ بدأ التنزيل التلقائي لملف PDF القابل للبحث فور انتهاء المعالجة.'
              : '✓ Auto-download of your Searchable PDF started automatically.'}
          </p>
        )}

        <PerformanceMonitor
          variant="summary"
          durationMs={result.durationMs}
          inputBytes={file?.size}
          outputBytes={result.searchablePdfBlob.size}
        />

        {/* Quantitative Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-start">
          <div className="p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="text-[11px] font-medium text-[#64748B]">
              {isAr ? 'الصفحات الممسوحة بـ OCR' : 'OCR Scanned Pages'}
            </div>
            <div className="text-lg font-bold text-[#102A56] font-mono tabular-nums mt-0.5">
              {result.ocrPageCount}
            </div>
          </div>
          <div className="p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="text-[11px] font-medium text-[#64748B]">
              {isAr ? 'النصوص المضمنة المعاد استخدامها' : 'Existing Text Reused'}
            </div>
            <div className="text-lg font-bold text-[#102A56] font-mono tabular-nums mt-0.5">
              {result.embeddedTextPageCount}
            </div>
          </div>
          <div className="p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="text-[11px] font-medium text-[#64748B]">
              {isAr ? 'إجمالي الأحرف' : 'Total Characters'}
            </div>
            <div className="text-lg font-bold text-[#102A56] font-mono tabular-nums mt-0.5">
              {result.totalCharacters.toLocaleString()}
            </div>
          </div>
          <div className="p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="text-[11px] font-medium text-[#64748B]">
              {isAr ? 'حجم ملف PDF القابل للبحث' : 'Searchable PDF Size'}
            </div>
            <div className="text-lg font-bold text-[#102A56] font-mono tabular-nums mt-0.5">
              {formatBytes(result.searchablePdfBlob.size)}
            </div>
          </div>
        </div>

        {/* Recognized Text Inspector */}
        <div className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedPageFilter('all')}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  selectedPageFilter === 'all'
                    ? 'bg-[#102A56] text-white border-[#102A56]'
                    : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F4F7FB] hover:text-[#17243A]'
                }`}
              >
                {isAr ? `الكل (${result.pages.length})` : `All (${result.pages.length})`}
              </button>
              {result.pages.map((p) => (
                <button
                  key={p.pageNumber}
                  type="button"
                  onClick={() => setSelectedPageFilter(p.pageNumber)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors font-mono tabular-nums whitespace-nowrap cursor-pointer ${
                    selectedPageFilter === p.pageNumber
                      ? 'bg-[#2563EB] text-white border-[#2563EB]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:bg-[#F4F7FB] hover:text-[#17243A]'
                  }`}
                >
                  {isAr ? `ص.${p.pageNumber}` : `P.${p.pageNumber}`}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-52">
                <Search className="w-3.5 h-3.5 text-[#64748B] absolute start-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={textFilterQuery}
                  onChange={(e) => setTextFilterQuery(e.target.value)}
                  placeholder={isAr ? 'تصفية النص المستخرج...' : 'Filter extracted text...'}
                  aria-label={isAr ? 'تصفية النص المستخرج' : 'Filter extracted text'}
                  className="w-full ps-8 pe-7 py-1.5 text-xs bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                />
                {textFilterQuery && (
                  <button
                    type="button"
                    onClick={() => setTextFilterQuery('')}
                    aria-label={isAr ? 'مسح تصفية النص' : 'Clear text filter'}
                    className="absolute end-2 top-1/2 -translate-y-1/2 text-[#64748B] hover:text-[#17243A] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={handleCopyAllText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#17243A] hover:text-[#102A56] bg-white hover:bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copiedText ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedText ? (isAr ? 'تم النسخ' : 'Copied') : isAr ? 'نسخ النص' : 'Copy Text'}</span>
              </button>
            </div>
          </div>

          <textarea
            readOnly
            dir={containsArabicResult ? 'rtl' : 'ltr'}
            value={
              displayedText ||
              (isAr
                ? 'لم تطابق أي صفحة عبارة التصفية أو لم يتم اكتشاف نص مقروء.'
                : 'No pages matched your filter or no readable text was detected.')
            }
            aria-label={isAr ? 'معاينة النص المستخرج بالتعرف الضوئي' : 'Extracted OCR text preview'}
            rows={12}
            className="w-full p-4 text-xs sm:text-sm font-mono leading-relaxed text-[#17243A] bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none resize-y"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)]">
      {!file ? (
        <div className="space-y-3">
          <DropZone
            accept="application/pdf,.pdf"
            multiple={false}
            delegateValidation={true}
            onFilesSelected={handleFileSelected}
            onSampleRequested={handleLoadSample}
            sampleLabel={isAr ? 'تحميل ملف PDF ممسوح ضوئيًا من صفحتين للتجربة' : 'Load a 2-page scanned sample PDF'}
            helperText={
              isAr
                ? 'ارفع ملف PDF واحدًا ممسوحًا ضوئيًا أو مبنيًا على الصور ضمن سعة ذاكرة المتصفح. يعمل محرك Tesseract.js OCR محليًا بالكامل داخل متصفحك.'
                : 'Upload 1 scanned or image-based PDF within your browser memory budget. Tesseract.js OCR runs strictly inside your browser.'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* File Overview */}
          <div className="flex items-center justify-between p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileSearch className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {isAr
                    ? `${formatBytes(file.size)} · إجمالي ${file.pageCount} ${file.pageCount === 1 ? 'صفحة' : 'صفحات'}`
                    : `${formatBytes(file.size)} · ${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'} total`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-[#64748B] hover:text-[#102A56] underline ms-3 shrink-0 whitespace-nowrap cursor-pointer"
            >
              {isAr ? 'اختر ملفًا آخر' : 'Choose different file'}
            </button>
          </div>

          <QuickPresetBar
            presets={[
              {
                id: 'ocr-en-hybrid',
                label: isAr ? 'إنجليزي سريع (1.5× هجين)' : 'English Fast (1.5× Hybrid)',
                active: language === 'eng' && mode === 'hybrid' && scale === 1.5,
                onSelect: () => {
                  hasManualLanguageSelectionRef.current = true;
                  setLanguage('eng');
                  setMode('hybrid');
                  setScale(1.5);
                },
              },
              {
                id: 'ocr-ar-high',
                label: isAr ? 'عربي عالي الدقة (2.0×)' : 'Arabic High Accuracy (2.0×)',
                active: language === 'ara' && scale === 2.0,
                onSelect: () => {
                  hasManualLanguageSelectionRef.current = true;
                  setLanguage('ara');
                  setMode('hybrid');
                  setScale(2.0);
                },
              },
              {
                id: 'ocr-bi-ara-eng',
                label: isAr ? 'عربي + إنجليزي ثنائي (2.0×)' : 'Arabic + English (2.0×)',
                active: language === 'eng+ara' && scale === 2.0,
                onSelect: () => {
                  hasManualLanguageSelectionRef.current = true;
                  setLanguage('eng+ara');
                  setMode('hybrid');
                  setScale(2.0);
                },
              },
              {
                id: 'ocr-force-all',
                label: isAr ? 'فرض مسح كامل الصفحات (2.0×)' : 'Force Full OCR Scan (2.0×)',
                active: mode === 'force-ocr' && scale === 2.0,
                onSelect: () => {
                  setMode('force-ocr');
                  setScale(2.0);
                },
              },
            ]}
          />

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label htmlFor="ocrLanguageSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'لغة المستند' : 'Document Language'}
              </label>
              <select
                id="ocrLanguageSelect"
                value={language}
                onChange={(e) => {
                  hasManualLanguageSelectionRef.current = true;
                  setLanguage(e.target.value as OcrLanguageCode);
                }}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                {OCR_LANGUAGE_OPTIONS.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ocrModeSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'استراتيجية التعرف' : 'Recognition Strategy'}
              </label>
              <select
                id="ocrModeSelect"
                value={mode}
                onChange={(e) => setMode(e.target.value as OcrMode)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                <option value="hybrid">
                  {isAr ? 'هجين ذكي (OCR للصفحات الممسوحة فقط)' : 'Smart Hybrid (OCR scans only)'}
                </option>
                <option value="force-ocr">
                  {isAr ? 'فرض OCR على جميع الصفحات' : 'Force OCR on all pages'}
                </option>
              </select>
            </div>

            <div>
              <label htmlFor="ocrScaleSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'دقة المسح' : 'Scan Resolution'}
              </label>
              <select
                id="ocrScaleSelect"
                value={scale}
                onChange={(e) => setScale(parseFloat(e.target.value))}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                <option value={1.5}>{isAr ? 'سريع وخفيف (1.5× / ~110 DPI)' : 'Fast & Light (1.5× / ~110 DPI)'}</option>
                <option value={2.0}>{isAr ? 'دقة عالية (2.0× / ~150 DPI)' : 'High Accuracy (2.0× / ~150 DPI)'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="ocrPagesSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'الصفحات المطلوب معالجتها' : 'Pages to Process'}
              </label>
              <select
                id="ocrPagesSelect"
                value={pageSelection}
                onChange={(e) => setPageSelection(e.target.value as 'all' | 'range')}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                <option value="all">
                  {isAr ? `جميع الصفحات (1 إلى ${file.pageCount})` : `All Pages (1 to ${file.pageCount})`}
                </option>
                <option value="range">{isAr ? 'نطاق صفحات محدد' : 'Specific Page Range'}</option>
              </select>
            </div>
          </div>

          {pageSelection === 'range' && (
            <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4">
              <label htmlFor="ocrRangeInput" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'حدد الصفحات (مثال: 1-3, 5)' : 'Specify Pages (e.g. 1-3, 5)'}
              </label>
              <input
                id="ocrRangeInput"
                type="text"
                value={pageRange}
                onChange={(e) => setPageRange(e.target.value)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 font-mono outline-none"
                placeholder={isAr ? 'مثال: 1-5' : 'e.g. 1-5'}
              />
            </div>
          )}

          {/* Client-side Privacy & Model Download Transparency Note */}
          <div className="flex items-start gap-2.5 p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-xs text-[#64748B] leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <p>
              {isAr
                ? 'يعمل التعرف الضوئي على النصوص (OCR) بنسبة 100% محليًا داخل مشغّل WebAssembly في متصفحك. عند التشغيل الأول للغة جديدة، يحمّل Tesseract قاموسها المدمج من هذا الموقع مرة واحدة ويخزّنه محليًا في IndexedDB لإعادة الاستخدام دون اتصال—ولا يتم رفع صفحات PDF أو نصوصك مطلقًا.'
                : "OCR runs 100% locally in a WebAssembly worker inside your browser. On first run for a new language, Tesseract loads that language's compact dictionary locally from this site once and caches it in IndexedDB for offline reuse—your PDF pages and recognized text are never uploaded."}
            </p>
          </div>

          <ToolErrorBanner message={errorMessage} />

          {/* Primary Action */}
          <ToolActionBar>
            <button
              type="button"
              onClick={handleRunOcr}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <ScanText className="w-4 h-4" />
              <span>{t('tool.ocrPdf.button')}</span>
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
