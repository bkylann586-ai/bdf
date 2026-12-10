import React, { useState, useEffect, useRef } from 'react';
import { FileText, Scissors, Layers, FileCheck } from 'lucide-react';
import { ProcessingFile, ProcessingResult, SplitMode } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { LazyPdfPreview } from '../LazyPdfPreview';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { splitPdfFile } from '../../lib/splitPdf';
import { normalizeNumericInput } from '../../lib/fileHelpers';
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

export const SplitPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [mode, setMode] = useState<SplitMode>('range');
  const [pageRange, setPageRange] = useState('1');
  const [chunkSizeInput, setChunkSizeInput] = useState('2');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);

  const parsedChunk = parseInt(normalizeNumericInput(chunkSizeInput), 10);
  const maxChunk = Math.max(1, file?.pageCount || 9999);
  const chunkSize = Number.isFinite(parsedChunk) ? Math.min(maxChunk, Math.max(1, parsedChunk)) : 2;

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
      pageCount = await getPdfPageCount(selected);
    } catch (e: any) {
      errorParts.push(`${e?.message || (isAr ? 'تعذّرت قراءة ملف PDF.' : 'Failed to read PDF.')}`);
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

    // Provide initial smart range based on document page count
    if (pageCount > 1) {
      setPageRange(`1-${Math.min(2, pageCount)}`);
    } else {
      setPageRange('1');
    }
  };

  // Register with window-wide drag & drop system (disabled during processing/success)
  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFileSelected(dropped);
      },
      t('tool.split.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('split-pdf');
    try {
      const sample = await createSamplePdf('Quarterly Report', 5);
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذّر إنشاء ملف PDF التجريبي: ${err.message}`
          : `Could not create sample PDF: ${err.message}`
      );
    }
  };

  const handleCancelSplit = () => {
    abortControllerRef.current?.abort();
  };

  const handleSplit = async () => {
    if (!file) return;
    const memoryGuard = checkProcessingMemoryGuard([file], language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('split-pdf', 'MemoryGuardExceeded');
      return;
    }
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 10, message: t('progress.processing') });
    trackToolStart('split-pdf');
    const startTime = Date.now();

    try {
      const splitRes = await splitPdfFile(
        file,
        {
          mode,
          pageRange,
          chunkSize,
        },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
        controller.signal
      );
      setResult(splitRes);
      setStatus('success');
      trackToolSuccess('split-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: file.pageCount,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء تقسيم المستند. لا يزال ملفك المحدد جاهزاً.'
            : 'Document split was cancelled. Your selected PDF remains ready.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(err.message || (isAr ? 'تعذّر تقسيم المستند.' : 'Failed to split document.'));
      trackToolError('split-pdf', err.name || 'SplitError');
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
        title={t('tool.split.successTitle')}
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
        operationTitle={t('tool.split.title')}
        onCancel={handleCancelSplit}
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
                ? 'تحميل ملف PDF تجريبي من 5 صفحات للاختبار'
                : 'Load a 5-page sample PDF for testing'
            }
            helperText={
              isAr
                ? 'اختر ملف PDF واحداً لاستخراج صفحات محددة أو تقسيمه إلى ملفات منفصلة محلياً في المتصفح.'
                : 'Select 1 PDF file to extract pages or divide into separate files locally in your browser.'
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
                  {formatBytes(file.size)} ·{' '}
                  {isAr
                    ? `${file.pageCount} ${file.pageCount === 1 ? 'صفحة' : 'صفحات'} إجمالاً`
                    : `${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'} total`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 min-h-[36px] text-xs font-semibold text-[#64748B] hover:text-[#102A56] bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-lg shrink-0 cursor-pointer transition-colors"
            >
              {isAr ? 'اختر ملفاً آخر' : 'Choose different file'}
            </button>
          </div>

          <QuickPresetBar
            presets={[
              {
                id: 'split-cover',
                label: isAr ? 'صفحة الغلاف فقط (1)' : 'Cover Only (p.1)',
                active: mode === 'range' && pageRange === '1',
                onSelect: () => {
                  setMode('range');
                  setPageRange('1');
                },
              },
              {
                id: 'split-first-half',
                label: isAr ? 'النصف الأول' : 'First Half',
                disabled: (file.pageCount || 1) < 2,
                active:
                  mode === 'range' &&
                  pageRange === `1-${Math.max(1, Math.ceil((file.pageCount || 1) / 2))}`,
                onSelect: () => {
                  const mid = Math.max(1, Math.ceil((file.pageCount || 1) / 2));
                  setMode('range');
                  setPageRange(`1-${mid}`);
                },
              },
              {
                id: 'split-last',
                label: isAr
                  ? `الصفحة الأخيرة (${file.pageCount || 1})`
                  : `Last Page (${file.pageCount || 1})`,
                active: mode === 'range' && pageRange === String(file.pageCount || 1),
                onSelect: () => {
                  setMode('range');
                  setPageRange(String(file.pageCount || 1));
                },
              },
              {
                id: 'split-all',
                label: isAr ? 'كل صفحة منفردة (ZIP)' : 'Every Page (ZIP)',
                active: mode === 'all',
                onSelect: () => setMode('all'),
              },
              {
                id: 'split-every-2',
                label: isAr ? 'كل صفحتين في ملف (ZIP)' : 'Every 2 Pages (ZIP)',
                active: mode === 'chunk' && chunkSize === 2,
                onSelect: () => {
                  setMode('chunk');
                  setChunkSizeInput('2');
                },
              },
            ]}
          />

          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#17243A] mb-2">
              {isAr ? 'وضع التقسيم' : 'Split Mode'}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  mode === 'range'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Scissors className={`w-4 h-4 ${mode === 'range' ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span className="text-xs font-bold text-[#17243A]">
                    {isAr ? 'نطاق صفحات مخصص' : 'Custom Page Range'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {isAr
                    ? 'استخرج صفحات محددة (مثل 1-3، 5) في ملف PDF واحد.'
                    : 'Extract specific pages (e.g. 1-3, 5) into 1 PDF.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('all')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  mode === 'all'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Layers className={`w-4 h-4 ${mode === 'all' ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span className="text-xs font-bold text-[#17243A]">
                    {isAr ? 'فصل كل صفحة' : 'Separate Every Page'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {isAr
                    ? 'قسّم المستند إلى ملفات PDF فردية داخل أرشيف ZIP.'
                    : 'Split into individual 1-page PDFs packaged in a ZIP.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('chunk')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  mode === 'chunk'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <FileCheck className={`w-4 h-4 ${mode === 'chunk' ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span className="text-xs font-bold text-[#17243A]">
                    {isAr ? 'تقسيم حسب مجموعات الصفحات' : 'Split by Page Groups'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {isAr
                    ? 'قسّم كل N صفحات إلى أجزاء متساوية داخل ملف ZIP.'
                    : 'Split every N pages into equal sized parts in a ZIP.'}
                </p>
              </button>
            </div>
          </div>

          {/* Mode Configuration Input */}
          <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4">
            {mode === 'range' && (() => {
              const totalDocPages = file.pageCount || 1;
              let previewPages: number[] = [];
              let previewError: string | null = null;
              if (!pageRange.trim()) {
                previewError = isAr ? 'أدخل رقم صفحة واحد على الأقل.' : 'Enter at least one page number.';
              } else {
                try {
                  previewPages = parsePageRange(pageRange, totalDocPages, language).map((i) => i + 1);
                } catch (e: any) {
                  previewError = e?.message || (isAr ? 'نطاق غير صالح.' : 'Invalid range.');
                }
              }
              const oddList = Array.from({ length: totalDocPages }, (_, i) => i + 1)
                .filter((p) => p % 2 === 1)
                .join(', ');
              const evenList = Array.from({ length: totalDocPages }, (_, i) => i + 1)
                .filter((p) => p % 2 === 0)
                .join(', ');

              return (
                <div>
                  <label htmlFor="pageRangeInput" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                    {isAr
                      ? `أدخل أرقام الصفحات أو النطاقات للاستخراج (الإجمالي: ${file.pageCount})`
                      : `Enter Pages or Ranges to Extract (Total Pages: ${file.pageCount})`}
                  </label>
                  <input
                    id="pageRangeInput"
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
                    placeholder={isAr ? 'مثال: 1-2, 4 أو 2, 5' : 'e.g. 1-2, 4 or 2, 5'}
                  />
                  <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px] text-[#64748B]">
                    <span>{isAr ? 'تحديد سريع:' : 'Quick fill:'}</span>
                    <button
                      type="button"
                      onClick={() => setPageRange('1')}
                      className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                    >
                      {isAr ? 'الصفحة 1' : 'Page 1'}
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setPageRange(`1-${Math.min(2, totalDocPages)}`)}
                      className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                    >
                      1-{Math.min(2, totalDocPages)}
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setPageRange(`1-${totalDocPages}`)}
                      className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                    >
                      {isAr ? `كل الصفحات (1-${totalDocPages})` : `All pages (1-${totalDocPages})`}
                    </button>
                    {totalDocPages >= 2 && (
                      <>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => setPageRange(oddList)}
                          className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                        >
                          {isAr ? 'الصفحات الفردية' : 'Odd Pages'}
                        </button>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => setPageRange(evenList)}
                          className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                        >
                          {isAr ? 'الصفحات الزوجية' : 'Even Pages'}
                        </button>
                      </>
                    )}
                  </div>
                  <p
                    data-split-range-summary="true"
                    className={`mt-2.5 text-xs font-medium ${
                      previewError ? 'text-red-700' : 'text-[#047857]'
                    }`}
                  >
                    {previewError
                      ? previewError
                      : isAr
                        ? `سيتم استخراج ${previewPages.length} ${previewPages.length === 1 ? 'صفحة' : 'صفحات'} في ملف PDF واحد (${previewPages.slice(0, 8).join('، ')}${previewPages.length > 8 ? '…' : ''}).`
                        : `Will extract ${previewPages.length} ${previewPages.length === 1 ? 'page' : 'pages'} into 1 PDF (${previewPages.slice(0, 8).join(', ')}${previewPages.length > 8 ? '…' : ''}).`}
                  </p>
                </div>
              );
            })()}

            {mode === 'all' && (
              <div className="text-xs text-[#64748B]">
                <p className="font-bold text-[#17243A] mb-1">
                  {isAr ? 'استخراج كل صفحة في ملف مستقل' : 'Single page extraction'}
                </p>
                <p>
                  {isAr ? (
                    <>
                      سيتم إنشاء <strong className="font-mono tabular-nums text-[#102A56]">{file.pageCount}</strong> ملف PDF منفرد (صفحة واحدة لكل ملف) وتجميعها داخل أرشيف ZIP قابل للتنزيل.
                    </>
                  ) : (
                    <>
                      This will generate <strong className="font-mono tabular-nums text-[#102A56]">{file.pageCount}</strong> individual PDF documents (one per page) and package them neatly into a downloadable ZIP archive.
                    </>
                  )}
                </p>
              </div>
            )}

            {mode === 'chunk' && (
              <div>
                <label htmlFor="chunkSizeInput" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                  {isAr ? 'عدد الصفحات في كل مستند' : 'Number of Pages per Document'}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="chunkSizeInput"
                    type="number"
                    min="1"
                    max={file.pageCount || 100}
                    value={chunkSizeInput}
                    onChange={(e) => setChunkSizeInput(e.target.value)}
                    onBlur={() => setChunkSizeInput(String(chunkSize))}
                    className="w-32 min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
                  />
                  <span className="text-xs text-[#64748B] font-mono tabular-nums">
                    {isAr
                      ? `ينتج تقريباً ${Math.ceil((file.pageCount || 1) / Math.max(1, chunkSize))} ملفاً منفصلاً`
                      : `Yields approx. ${Math.ceil((file.pageCount || 1) / Math.max(1, chunkSize))} separate files`}
                  </span>
                </div>
              </div>
            )}
          </div>

          <LazyPdfPreview
            file={file.file}
            title={isAr ? 'فحص صفحات PDF' : 'Inspect PDF Pages'}
            subtitle={
              mode === 'range'
                ? isAr
                  ? 'انقر على الصفحات لإضافتها أو استبعادها من نطاق الاستخراج'
                  : 'Click pages to include/exclude them in your extract range'
                : isAr
                  ? `${file.pageCount} صفحة في ${file.name}`
                  : `${file.pageCount} page(s) in ${file.name}`
            }
            markedPageNumbers={(() => {
              if (mode !== 'range' || !pageRange.trim() || !file.pageCount) return [];
              try {
                return parsePageRange(pageRange, file.pageCount, language).map((i) => i + 1);
              } catch {
                return [];
              }
            })()}
            markVariant="select"
            markBadgeText={isAr ? 'استخراج' : 'Extract'}
            onPageClick={
              mode === 'range' && file.pageCount
                ? (pageNum) =>
                    setPageRange((prev) =>
                      togglePageInRangeString(prev, pageNum, file.pageCount || 1)
                    )
                : undefined
            }
            collapsible={true}
            defaultOpen={false}
          />

          <ToolErrorBanner message={errorMessage} />

          {/* Action Button */}
          <ToolActionBar
            statusNote={
              mode === 'all'
                ? isAr
                  ? `الناتج: ${file.pageCount || 1} ملفات PDF منفردة في أرشيف ZIP.`
                  : `Output: ${file.pageCount || 1} single-page PDFs inside 1 ZIP archive.`
                : mode === 'chunk'
                  ? isAr
                    ? `الناتج: ${Math.ceil((file.pageCount || 1) / Math.max(1, chunkSize))} أجزاء في أرشيف ZIP.`
                    : `Output: ${Math.ceil((file.pageCount || 1) / Math.max(1, chunkSize))} split PDFs inside 1 ZIP.`
                  : undefined
            }
          >
            <button
              type="button"
              onClick={handleSplit}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              {mode === 'range'
                ? isAr
                  ? 'استخراج الصفحات المحددة'
                  : 'Extract Selected Pages'
                : isAr
                  ? 'تقسيم المستند والتنزيل'
                  : 'Split Document & Download'}
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
