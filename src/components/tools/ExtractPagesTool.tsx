import React, { useEffect, useRef, useState } from 'react';
import { FileText, FileOutput, Archive } from 'lucide-react';
import { ExtractOutputMode, ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { LazyPdfPreview } from '../LazyPdfPreview';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { extractPagesFromPdf } from '../../lib/extractPagesPdf';
import {
  formatBytes,
  getPdfPageCount,
  parsePageRange,
  togglePageInRangeString,
} from '../../lib/pdfUtils';
import { checkProcessingMemoryGuard, validateSelectedFiles } from '../../lib/fileValidation';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';

export const ExtractPagesTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [pageRange, setPageRange] = useState('1');
  const [outputMode, setOutputMode] = useState<ExtractOutputMode>('single-pdf');
  const [previewTab, setPreviewTab] = useState<'all' | 'extracted'>('all');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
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
    if (validation.errorMessage) errorParts.push(validation.errorMessage);
    if (validation.validFiles.length === 0) {
      if (errorParts.length > 0) setErrorMessage(errorParts.join(' '));
      return;
    }

    const selected = validation.validFiles[0];
    let pageCount = 1;
    try {
      pageCount = await getPdfPageCount(selected);
    } catch (err: any) {
      errorParts.push(err?.message || (isAr ? 'تعذّرت قراءة ملف PDF.' : 'Failed to read PDF.'));
      setErrorMessage(errorParts.join(' '));
      return;
    }

    if (errorParts.length > 0) setErrorMessage(errorParts.join(' '));

    setStatus('idle');
    setResult(null);
    setPreviewTab('all');
    setFile({
      id: `${selected.name}-${Date.now()}`,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
      pageCount,
    });
    setPageRange(pageCount >= 2 ? '1-2' : '1');
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        void handleFileSelected(dropped);
      },
      t('tool.extractPages.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('extract-pdf-pages');
    try {
      const sample = await createSamplePdf('Quarterly Packet Extract', 5);
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذّر إنشاء ملف PDF التجريبي: ${err.message}`
          : `Could not create sample PDF: ${err.message}`
      );
    }
  };

  const totalPages = file?.pageCount || 1;
  let selectedPages: number[] = [];
  let rangeError = '';
  if (file?.pageCount) {
    if (!pageRange.trim()) {
      rangeError = isAr
        ? 'اختر صفحة واحدة على الأقل للاستخراج.'
        : 'Select at least 1 page to extract.';
    } else {
      try {
        selectedPages = parsePageRange(pageRange, file.pageCount, language).map((i) => i + 1);
      } catch (err: any) {
        rangeError = err.message;
      }
    }
  }

  const handleCancel = () => {
    abortControllerRef.current?.abort();
  };

  const handleExtract = async () => {
    if (!file) return;
    if (rangeError || selectedPages.length === 0) {
      setErrorMessage(
        rangeError ||
          (isAr ? 'يرجى تحديد صفحة واحدة على الأقل للاستخراج.' : 'Please select at least 1 page to extract.')
      );
      return;
    }
    const memoryGuard = checkProcessingMemoryGuard([file], language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('extract-pdf-pages', 'MemoryGuardExceeded');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 3, message: t('progress.processing') });
    trackToolStart('extract-pdf-pages');
    const startTime = Date.now();

    try {
      const res = await extractPagesFromPdf(
        file,
        { pageRange, outputMode },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
        controller.signal
      );
      setResult(res);
      setStatus('success');
      trackToolSuccess('extract-pdf-pages', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء الاستخراج. لا يزال الملف وتحديدك للصفحات جاهزَين.'
            : 'Extraction was cancelled. Your PDF and page selection remain ready.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(
        err.message || (isAr ? 'تعذّر استخراج الصفحات من الملف.' : 'Failed to extract pages.')
      );
      trackToolError('extract-pdf-pages', err.name || 'ExtractPagesError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStatus('idle');
    setResult(null);
    setFile(null);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        originalFile={file?.file}
        onReset={handleReset}
        title={t('tool.extractPages.successTitle')}
        relatedToolPath="/merge-pdf"
        relatedToolName={t('tool.merge.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.extractPages.title')}
        onCancel={handleCancel}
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
            sampleLabel={
              isAr
                ? 'تحميل ملف PDF تجريبي من 5 صفحات لاستخراج صفحات منه'
                : 'Load a 5-page sample PDF to extract pages'
            }
            helperText={
              isAr
                ? 'اختر ملف PDF واحداً لتحديد صفحاته بصرياً واستخراجها كملف PDF واحد أو ملفات مستقلة مضغوطة (ZIP).'
                : 'Choose 1 PDF file to visually pick pages and extract them as one PDF or separate PDFs in a ZIP archive.'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* File Overview */}
          <div className="flex items-center justify-between p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {isAr
                    ? `${formatBytes(file.size)} · إجمالي ${totalPages} ${totalPages === 1 ? 'صفحة' : 'صفحات'}`
                    : `${formatBytes(file.size)} · ${totalPages} ${totalPages === 1 ? 'page' : 'pages'} total`}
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

          {/* Selection & Output Mode Panel */}
          <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="extractRangeInput"
                  className="block text-xs font-semibold text-[#17243A] mb-1.5"
                >
                  {isAr
                    ? `الصفحات المطلوب استخراجها (1–${totalPages})`
                    : `Pages or Ranges to Extract (1–${totalPages})`}
                </label>
                <input
                  id="extractRangeInput"
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
                  placeholder={isAr ? 'مثال: 1, 3-5' : 'e.g. 1, 3-5'}
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#17243A] mb-1.5">
                  {isAr ? 'تنسيق الملف الناتج' : 'Output Format'}
                </span>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={isAr ? 'تنسيق الملف الناتج' : 'Output Format'}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={outputMode === 'single-pdf'}
                    onClick={() => setOutputMode('single-pdf')}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      outputMode === 'single-pdf'
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56] shadow-xs'
                        : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#2563EB]/40'
                    }`}
                  >
                    <FileOutput className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    <span>{isAr ? 'ملف PDF واحد' : 'Single PDF'}</span>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={outputMode === 'separate-zip'}
                    onClick={() => setOutputMode('separate-zip')}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                      outputMode === 'separate-zip'
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56] shadow-xs'
                        : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#2563EB]/40'
                    }`}
                  >
                    <Archive className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
                    <span>{isAr ? 'ملفات مستقلة (ZIP)' : 'Separate PDFs (ZIP)'}</span>
                  </button>
                </div>
              </div>
            </div>

            <QuickPresetBar
              className="!p-3 !bg-white"
              title={isAr ? 'تحديد سريع بنقرة:' : '1-Click Quick Select:'}
              presets={[
                {
                  id: 'extract-cover',
                  label: isAr ? 'صفحة الغلاف (1)' : 'Cover Page (1)',
                  active: pageRange.trim() === '1',
                  onSelect: () => setPageRange('1'),
                },
                {
                  id: 'extract-odd',
                  label: isAr ? 'الصفحات الفردية' : 'Odd Pages',
                  onSelect: () =>
                    setPageRange(
                      Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter((n) => n % 2 === 1)
                        .join(', ')
                    ),
                },
                {
                  id: 'extract-even',
                  label: isAr ? 'الصفحات الزوجية' : 'Even Pages',
                  disabled: totalPages < 2,
                  onSelect: () =>
                    setPageRange(
                      Array.from({ length: totalPages }, (_, i) => i + 1)
                        .filter((n) => n % 2 === 0)
                        .join(', ')
                    ),
                },
                {
                  id: 'extract-all',
                  label: isAr ? `كل الصفحات (1–${totalPages})` : `All Pages (1–${totalPages})`,
                  active: pageRange.trim() === `1-${totalPages}`,
                  onSelect: () => setPageRange(totalPages === 1 ? '1' : `1-${totalPages}`),
                },
              ]}
            />

            <p
              data-extract-summary="true"
              className={`text-xs font-medium ${rangeError ? 'text-red-700 font-semibold' : 'text-[#475569]'}`}
            >
              {rangeError
                ? rangeError
                : isAr
                  ? `سيتم استخراج ${selectedPages.length} من أصل ${totalPages} صفحات (${selectedPages.slice(0, 8).join('، ')}${selectedPages.length > 8 ? '…' : ''}) إلى ${
                      outputMode === 'single-pdf' ? 'ملف PDF واحد' : 'أرشيف ZIP مستقل'
                    }.`
                  : `Extracting ${selectedPages.length} of ${totalPages} page(s) (${selectedPages.slice(0, 8).join(', ')}${selectedPages.length > 8 ? '…' : ''}) into ${
                      outputMode === 'single-pdf' ? '1 combined PDF' : `${selectedPages.length} individual PDFs in ZIP`
                    }.`}
            </p>
          </div>

          {/* Interactive Thumbnail Grid Multi-Select */}
          <LazyPdfPreview
            file={file.file}
            title={isAr ? 'تحديد الصفحات بصرياً للاستخراج' : 'Click Pages to Select for Extraction'}
            subtitle={
              isAr
                ? 'انقر على أي مصغر صفحة لإضافتها أو إزالتها من قائمة الاستخراج'
                : 'Click any page thumbnail to include or exclude it from the extracted output'
            }
            pageOrder={
              previewTab === 'extracted' && selectedPages.length > 0 ? selectedPages : undefined
            }
            markedPageNumbers={previewTab === 'all' ? selectedPages : []}
            markVariant="select"
            markBadgeText={isAr ? 'استخراج' : 'Extract'}
            onPageClick={
              previewTab === 'all'
                ? (pageNum) =>
                    setPageRange((prev) =>
                      togglePageInRangeString(prev, pageNum, totalPages, {
                        minRemaining: 0,
                      })
                    )
                : undefined
            }
            headerActions={
              totalPages > 1 ? (
                <div
                  role="group"
                  aria-label={isAr ? 'تصفية معاينة الاستخراج' : 'Extraction preview filter'}
                  className="inline-flex items-center p-0.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[11px] font-medium"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewTab('all')}
                    className={`px-3 min-h-[44px] inline-flex items-center rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      previewTab === 'all'
                        ? 'bg-white text-[#102A56] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#102A56]'
                    }`}
                  >
                    {isAr ? `كل الصفحات (${totalPages})` : `All (${totalPages})`}
                  </button>
                  <button
                    type="button"
                    disabled={selectedPages.length === 0}
                    onClick={() => setPreviewTab('extracted')}
                    className={`px-3 min-h-[44px] inline-flex items-center rounded-md transition-colors whitespace-nowrap disabled:opacity-40 cursor-pointer ${
                      previewTab === 'extracted'
                        ? 'bg-white text-[#2563EB] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#102A56]'
                    }`}
                  >
                    {isAr ? `المستخرج (${selectedPages.length})` : `Extracted (${selectedPages.length})`}
                  </button>
                </div>
              ) : undefined
            }
          />

          <ToolErrorBanner message={errorMessage} />

          <ToolActionBar
            statusNote={
              !rangeError && selectedPages.length > 0
                ? isAr
                  ? `${selectedPages.length} صفحات محددة (${outputMode === 'single-pdf' ? 'PDF واحد' : 'ZIP'})`
                  : `${selectedPages.length} page(s) selected (${outputMode === 'single-pdf' ? 'Single PDF' : 'Separate ZIP'})`
                : undefined
            }
          >
            <button
              type="button"
              disabled={Boolean(rangeError) || selectedPages.length === 0}
              onClick={handleExtract}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileOutput className="w-4 h-4" />
              <span>{t('tool.extractPages.button')}</span>
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
