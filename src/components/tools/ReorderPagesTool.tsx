import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  ArrowUpDown,
  Trash2,
} from 'lucide-react';
import { ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { LazyPdfPreview } from '../LazyPdfPreview';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { formatBytes } from '../../lib/fileHelpers';
import { validateSelectedFiles } from '../../lib/fileValidation';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';

export const ReorderPagesTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [pageOrder, setPageOrder] = useState<number[]>([]);
  const [previewTab, setPreviewTab] = useState<'new' | 'original'>('new');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const handleFileSelected = async (files: File[]) => {
    if (statusRef.current === 'processing' || statusRef.current === 'success') return;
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

    let pageCount = 1;
    try {
      const { getPdfPageCount } = await import('../../lib/pdfUtils');
      pageCount = await getPdfPageCount(selected);
    } catch (e: any) {
      errorParts.push(
        `${e?.message || (isAr ? 'تعذّرت قراءة ملف PDF.' : 'Failed to read PDF.')}`
      );
      setErrorMessage(errorParts.join(' '));
      return;
    }

    if (errorParts.length > 0) {
      setErrorMessage(errorParts.join(' '));
    }

    setStatus('idle');
    setResult(null);
    setFile({
      id,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
      pageCount,
    });
    setPageOrder(Array.from({ length: pageCount }, (_, i) => i + 1));
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFileSelected(dropped);
      },
      t('tool.reorderPages.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('reorder-pdf-pages');
    try {
      const { createSamplePdf } = await import('../../lib/sampleFiles');
      const sample = await createSamplePdf('Board Meeting Exhibits', 5);
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء ملف PDF التجريبي: ${err.message}`
          : `Could not create sample PDF: ${err.message}`
      );
    }
  };

  const reorderPageByIndex = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= pageOrder.length ||
      toIndex >= pageOrder.length
    ) {
      return;
    }
    setPageOrder((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const movePage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= pageOrder.length) return;
    reorderPageByIndex(index, target);
  };

  const handleReverseOrder = () => {
    setErrorMessage(null);
    setPageOrder((prev) => [...prev].reverse());
  };

  const handleResetOrder = () => {
    if (!file?.pageCount) return;
    setErrorMessage(null);
    setPageOrder(Array.from({ length: file.pageCount }, (_, i) => i + 1));
  };

  const handleRemovePage = (index: number) => {
    if (pageOrder.length <= 1) return;
    setPageOrder((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!file || pageOrder.length === 0) return;
    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 3, message: t('progress.processing') });
    trackToolStart('reorder-pdf-pages');
    const startTime = Date.now();

    try {
      const { reorderPdfPages } = await import('../../lib/reorderPagesPdf');
      const res = await reorderPdfPages(
        file,
        { pageOrder },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        }
      );
      setResult(res);
      setStatus('success');
      trackToolSuccess('reorder-pdf-pages', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || (isAr ? 'فشل إعادة ترتيب صفحات PDF.' : 'Failed to reorder PDF pages.'));
      trackToolError('reorder-pdf-pages', err.name || 'ReorderError');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setResult(null);
    setFile(null);
    setPageOrder([]);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        originalFile={file?.file}
        onReset={handleReset}
        title={t('tool.reorderPages.successTitle')}
        relatedToolPath="/add-page-numbers"
        relatedToolName={t('tool.pageNumbers.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.reorderPages.title')}
      />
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
            sampleLabel={isAr ? 'تحميل ملف PDF تجريبي من 5 صفحات لإعادة ترتيبه' : 'Load a 5-page sample PDF to rearrange'}
            helperText={
              isAr
                ? 'اختر ملف PDF واحدًا ضمن سعة ذاكرة المتصفح المتاحة لتبديل ترتيب الصفحات أو فرزها أو عكسها.'
                : 'Select 1 PDF file within your browser memory budget to swap, sort, or reverse page sequence.'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* File Overview */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {isAr
                    ? `${formatBytes(file.size)} · الإبقاء على ${pageOrder.length} من أصل ${file.pageCount} صفحة`
                    : `${formatBytes(file.size)} · Keeping ${pageOrder.length} of ${file.pageCount} page(s)`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 min-h-[44px] inline-flex items-center text-xs font-semibold text-[#64748B] hover:text-[#102A56] bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-lg shrink-0 cursor-pointer transition-colors"
            >
              {isAr ? 'اختر ملفًا آخر' : 'Choose different file'}
            </button>
          </div>

          {/* Bulk Order Controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#64748B]">
              {isAr
                ? 'اسحب وأفلت البطاقات لإعادة ترتيب الصفحات بصرياً أو استخدم أزرار التقديم والتأخير أسفل كل صورة مصغرة.'
                : 'Drag and drop page thumbnails to reorder visually, or use the controls below each thumbnail.'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReverseOrder}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[#17243A] bg-[#F4F7FB] border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-xl transition-colors cursor-pointer"
              >
                <ArrowUpDown className="w-3.5 h-3.5 text-[#2563EB]" />
                <span>{isAr ? 'عكس الترتيب' : 'Reverse Order'}</span>
              </button>
              <button
                type="button"
                onClick={handleResetOrder}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[#17243A] bg-[#F4F7FB] border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-[#64748B]" />
                <span>{isAr ? 'إعادة تعيين' : 'Reset'}</span>
              </button>
            </div>
          </div>

          <QuickPresetBar
            presets={[
              {
                id: 'reorder-reverse',
                label: isAr ? 'عكس كل الصفحات' : 'Reverse All Pages',
                disabled: pageOrder.length < 2,
                onSelect: handleReverseOrder,
              },
              {
                id: 'reorder-odd-first',
                label: isAr ? 'الصفحات الفردية أولاً' : 'Odd Pages First',
                disabled: (file.pageCount || 1) < 3,
                onSelect: () => {
                  const total = file.pageCount || 1;
                  const odds = Array.from({ length: total }, (_, i) => i + 1).filter((n) => n % 2 === 1);
                  const evens = Array.from({ length: total }, (_, i) => i + 1).filter((n) => n % 2 === 0);
                  setPageOrder([...odds, ...evens]);
                },
              },
              {
                id: 'reorder-last-first',
                label: isAr ? 'نقل الأخيرة إلى البداية' : 'Move Last Page First',
                disabled: pageOrder.length < 2,
                onSelect: () => {
                  setPageOrder((prev) =>
                    prev.length > 1 ? [prev[prev.length - 1], ...prev.slice(0, -1)] : prev
                  );
                },
              },
              {
                id: 'reorder-reset',
                label: isAr ? 'الترتيب الأصلي (1..N)' : 'Restore 1..N Order',
                disabled: pageOrder.length < 2,
                onSelect: handleResetOrder,
              },
            ]}
          />

          {/* Visual Reorder & Before/After Sequence Preview */}
          <LazyPdfPreview
            file={file.file}
            title={isAr ? 'الترتيب البصري للصفحات' : 'Visual Page Sequence'}
            subtitle={
              previewTab === 'new'
                ? isAr
                  ? `ترتيب الإخراج: ${pageOrder.length} من أصل ${file.pageCount} صفحة`
                  : `Output order: ${pageOrder.length} of ${file.pageCount} page(s)`
                : isAr
                  ? `الترتيب الأصلي: ${file.pageCount} صفحة`
                  : `Original order: ${file.pageCount} page(s)`
            }
            pageOrder={previewTab === 'new' ? pageOrder : undefined}
            onReorderSequence={previewTab === 'new' ? reorderPageByIndex : undefined}
            getPageLabel={(origPage) => (isAr ? `الأصلية ${origPage}` : `Orig p.${origPage}`)}
            headerActions={
              <div
                role="group"
                aria-label={isAr ? 'معاينة تسلسل الصفحات' : 'Page sequence preview'}
                className="inline-flex items-center p-0.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[11px] font-medium"
              >
                <button
                  type="button"
                  onClick={() => setPreviewTab('new')}
                  className={`px-3 min-h-[44px] inline-flex items-center rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    previewTab === 'new'
                      ? 'bg-white text-[#2563EB] shadow-xs font-semibold'
                      : 'text-[#64748B] hover:text-[#102A56]'
                  }`}
                >
                  {isAr ? `الترتيب الجديد (${pageOrder.length})` : `New Order (${pageOrder.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('original')}
                  className={`px-3 min-h-[44px] inline-flex items-center rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    previewTab === 'original'
                      ? 'bg-white text-[#102A56] shadow-xs font-semibold'
                      : 'text-[#64748B] hover:text-[#102A56]'
                  }`}
                >
                  {isAr ? `قبل (${file.pageCount})` : `Before (${file.pageCount})`}
                </button>
              </div>
            }
            renderPageActions={
              previewTab === 'new'
                ? (origPage, seqIdx, totalInSeq) => (
                    <div className="flex flex-wrap items-center justify-between gap-1 pt-1.5 border-t border-[#E2E8F0]">
                      <div className="flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={seqIdx === 0}
                          onClick={() => movePage(seqIdx, -1)}
                          aria-label={
                            isAr
                              ? `نقل الصفحة الأصلية ${origPage} إلى الترتيب السابق`
                              : `Move original page ${origPage} earlier`
                          }
                          title={isAr ? 'تقديم' : 'Move earlier'}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#F4F7FB] rounded-md disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                        </button>
                        <button
                          type="button"
                          disabled={seqIdx === totalInSeq - 1}
                          onClick={() => movePage(seqIdx, 1)}
                          aria-label={
                            isAr
                              ? `نقل الصفحة الأصلية ${origPage} إلى الترتيب التالي`
                              : `Move original page ${origPage} later`
                          }
                          title={isAr ? 'تأخير' : 'Move later'}
                          className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-[#2563EB] hover:bg-[#F4F7FB] rounded-md disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                        >
                          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                        </button>
                      </div>
                      <button
                        type="button"
                        disabled={totalInSeq <= 1}
                        onClick={() => handleRemovePage(seqIdx)}
                        aria-label={
                          isAr
                            ? `إزالة الصفحة الأصلية ${origPage} من التسلسل`
                            : `Remove original page ${origPage} from sequence`
                        }
                        title={isAr ? 'إزالة الصفحة' : 'Remove page'}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-red-600 hover:bg-red-50 rounded-md disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )
                : undefined
            }
          />

          <ToolErrorBanner message={errorMessage} />

          <ToolActionBar>
            <button
              type="button"
              onClick={handleSave}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('tool.reorderPages.button')}
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
