import React, { useState, useEffect, useRef } from 'react';
import { RotateCw, Layers } from 'lucide-react';
import { BatchProgressItem, ProcessingFile, ProcessingResult, RotateAngle } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { BatchFileQueue } from '../BatchFileQueue';
import { BatchSuccessDownload } from '../BatchSuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { LazyPdfPreview } from '../LazyPdfPreview';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { rotatePdfFile } from '../../lib/rotatePdf';
import { parsePageRange, togglePageInRangeString } from '../../lib/pdfUtils';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';
import {
  BatchItemOutcome,
  BatchPdfZipSummary,
  createBatchProgressItems,
  packageBatchPdfsToZip,
  runSequentialBatch,
  updateBatchProgressItems,
  validateAndInspectPdfQueue,
} from '../../lib/batchProcessing';

export const RotatePdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [files, setFiles] = useState<ProcessingFile[]>([]);
  const [angle, setAngle] = useState<RotateAngle>(90);
  const [pageSelection, setPageSelection] = useState<'all' | 'range'>('all');
  const [pageRange, setPageRange] = useState('1');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [batchProgressItems, setBatchProgressItems] = useState<BatchProgressItem[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(1);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [batchItems, setBatchItems] = useState<BatchItemOutcome<ProcessingResult>[] | null>(null);
  const [batchZip, setBatchZip] = useState<BatchPdfZipSummary | null>(null);
  const [previewRotated, setPreviewRotated] = useState(true);
  const [previewFileIdx, setPreviewFileIdx] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusRef = useRef(status);
  const filesRef = useRef(files);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  const handleFilesSelected = async (incomingFiles: File[]) => {
    if (statusRef.current === 'processing' || statusRef.current === 'success') return;
    if (incomingFiles.length === 0) return;
    setErrorMessage(null);

    const { validItems, errorMessage: validationError } = await validateAndInspectPdfQueue(
      incomingFiles,
      filesRef.current,
      language
    );

    if (validationError) {
      setErrorMessage(validationError);
    }
    if (validItems.length === 0) return;

    const wasEmpty = filesRef.current.length === 0;
    setStatus('idle');
    setResult(null);
    setBatchItems(null);
    setBatchZip(null);
    setFiles((prev) => [...prev, ...validItems]);

    if (wasEmpty) {
      const firstCount = validItems[0].pageCount ?? 1;
      setPageRange(firstCount > 1 ? `1-${Math.min(2, firstCount)}` : '1');
    }
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFilesSelected(dropped);
      },
      t('tool.rotate.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
    setErrorMessage(null);
  };

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('rotate-pdf');
    try {
      const [sample1, sample2] = await Promise.all([
        createSamplePdf('Scanned Compliance Packet', 3),
        createSamplePdf('Landscape Exhibit Stack', 2),
      ]);
      filesRef.current = [];
      setFiles([]);
      await handleFilesSelected([sample1, sample2]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء ملفات PDF التجريبية: ${err.message}`
          : `Could not create sample PDFs: ${err.message}`
      );
    }
  };

  const handleCancelBatch = () => {
    abortControllerRef.current?.abort();
  };

  const handleRotate = async () => {
    if (files.length === 0) return;
    setErrorMessage(null);
    setStatus('processing');
    setBatchProgressItems(createBatchProgressItems(files));
    setCurrentFileIndex(1);
    setProgress({ current: 0, total: Math.max(1, files.length * 100), message: t('progress.processing') });
    trackToolStart('rotate-pdf');
    const startTime = Date.now();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const summary = await runSequentialBatch(
        files,
        (fileItem, onItemProgress) =>
          rotatePdfFile(fileItem, { angle, pageSelection, pageRange }, onItemProgress, controller.signal),
        {
          onProgress: (curr, tot, msg) => {
            setProgress({ current: curr, total: tot, message: msg });
          },
          onItemStatus: (index, itemStatus, itemPercent, detail) => {
            setCurrentFileIndex(index + 1);
            setBatchProgressItems((prev) =>
              updateBatchProgressItems(prev, index, itemStatus, itemPercent, detail)
            );
          },
          signal: controller.signal,
          language,
        }
      );

      abortControllerRef.current = null;

      if (summary.cancelled) {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء المعالجة الدفعية. ملفاتك المضافة ما زالت جاهزة.'
            : 'Batch processing was cancelled. Your queued files remain ready.'
        );
        return;
      }

      if (summary.successCount === 0) {
        const firstError = summary.items.find((item) => item.error)?.error;
        setStatus('error');
        setErrorMessage(
          firstError || (isAr ? 'فشل تدوير ملفات PDF المحددة.' : 'Failed to rotate selected PDFs.')
        );
        trackToolError('rotate-pdf', 'BatchRotateFailed');
        return;
      }

      const totalPages = summary.items.reduce(
        (sum, item) => sum + (item.result?.pageCount ?? item.fileItem.pageCount ?? 0),
        0
      );

      if (files.length === 1 && summary.items[0]?.status === 'success' && summary.items[0].result) {
        setResult(summary.items[0].result);
        setBatchItems(null);
        setBatchZip(null);
        setStatus('success');
      } else {
        setProgress({
          current: files.length * 100,
          total: files.length * 100,
          message: isAr
            ? 'جارٍ تجميع ملفات PDF المدورة في أرشيف ZIP...'
            : 'Packaging rotated PDFs into ZIP archive...',
        });
        const zipSummary = await packageBatchPdfsToZip(summary.items, 'rotated-pdfs-batch.zip');
        setResult(null);
        setBatchItems(summary.items);
        setBatchZip(zipSummary);
        setStatus('success');
      }

      trackToolSuccess('rotate-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: totalPages,
      });
    } catch (err: any) {
      abortControllerRef.current = null;
      setStatus('error');
      setErrorMessage(err.message || (isAr ? 'فشل تدوير ملف PDF.' : 'Failed to rotate PDF.'));
      trackToolError('rotate-pdf', err.name || 'RotateError');
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStatus('idle');
    setResult(null);
    setBatchItems(null);
    setBatchZip(null);
    setFiles([]);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        originalFile={files[0]?.file}
        onReset={handleReset}
        title={t('tool.rotate.successTitle')}
        relatedToolPath="/reorder-pdf-pages"
        relatedToolName={t('tool.reorder.title')}
      />
    );
  }

  if (status === 'success' && batchItems) {
    return (
      <BatchSuccessDownload
        title={isAr ? 'اكتمل تدوير الدفعة' : 'Batch Rotation Complete'}
        items={batchItems}
        zipSummary={batchZip}
        onReset={handleReset}
        relatedToolPath="/reorder-pdf-pages"
        relatedToolName={t('tool.reorder.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.rotate.title')}
        batchItems={batchProgressItems}
        currentFileIndex={currentFileIndex}
        totalFiles={files.length}
        itemLabel="PDF"
        onCancel={handleCancelBatch}
      />
    );
  }

  const safePreviewFileIdx = files.length > 0 ? Math.min(previewFileIdx, files.length - 1) : 0;
  const previewTargetFile = files[safePreviewFileIdx];
  const previewMaxPages = previewTargetFile?.pageCount ?? 1;
  let targetedPreviewPages: number[] = [];
  if (previewTargetFile) {
    if (pageSelection === 'all') {
      targetedPreviewPages = Array.from({ length: previewMaxPages }, (_, i) => i + 1);
    } else if (pageRange.trim()) {
      try {
        targetedPreviewPages = parsePageRange(pageRange, previewMaxPages, language).map((i) => i + 1);
      } catch {
        targetedPreviewPages = [];
      }
    }
  }
  const targetedPreviewSet = new Set(targetedPreviewPages);

  const angleOptions: { value: RotateAngle; label: string; desc: string }[] = isAr
    ? [
        {
          value: 90,
          label: '90° باتجاه عقارب الساعة (يمين)',
          desc: 'يصحح الصفحات الممسوحة المائلة إلى اليسار',
        },
        {
          value: 180,
          label: '180° قلب رأسي كامل',
          desc: 'يعدل الصفحات المقلوبة رأساً على عقب',
        },
        {
          value: 270,
          label: '270° عكس عقارب الساعة (يسار)',
          desc: 'يصحح الصفحات الممسوحة المائلة إلى اليمين',
        },
      ]
    : [
        { value: 90, label: '90° Clockwise (Right)', desc: 'Fixes scans turned sideways to the left' },
        { value: 180, label: '180° Upside Down', desc: 'Flips upside-down pages upright' },
        { value: 270, label: '270° Counter-Clockwise (Left)', desc: 'Fixes scans turned sideways to the right' },
      ];

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)]">
      {files.length === 0 ? (
        <div className="space-y-3">
          <DropZone
            accept="application/pdf,.pdf"
            multiple={true}
            delegateValidation={true}
            onFilesSelected={handleFilesSelected}
            onSampleRequested={handleLoadSample}
            sampleLabel={isAr ? 'تحميل ملفي PDF تجريبيين للتدوير الدفعي' : 'Load 2 sample PDFs for batch rotation'}
            helperText={
              isAr
                ? 'اختر ملف PDF واحدًا أو أكثر ضمن سعة ذاكرة المتصفح المتاحة لتصحيح اتجاه الصفحات المائلة أو المقلوبة.'
                : 'Select 1 or more PDF files within your browser memory budget to fix sideways or upside-down page orientation.'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          <BatchFileQueue
            files={files}
            onAddFiles={handleFilesSelected}
            onRemoveFile={handleRemoveFile}
            onClearAll={handleReset}
          />

          <QuickPresetBar
            presets={[
              {
                id: 'rotate-all-90',
                label: isAr ? 'الكل +90° يميناً' : 'All Pages +90° Right',
                active: angle === 90 && pageSelection === 'all',
                onSelect: () => {
                  setAngle(90);
                  setPageSelection('all');
                },
              },
              {
                id: 'rotate-all-180',
                label: isAr ? 'قلب الكل 180°' : 'Flip All 180°',
                active: angle === 180 && pageSelection === 'all',
                onSelect: () => {
                  setAngle(180);
                  setPageSelection('all');
                },
              },
              {
                id: 'rotate-all-270',
                label: isAr ? 'الكل 270° يساراً' : 'All Pages 270° Left',
                active: angle === 270 && pageSelection === 'all',
                onSelect: () => {
                  setAngle(270);
                  setPageSelection('all');
                },
              },
              {
                id: 'rotate-cover-90',
                label: isAr ? 'صفحة الغلاف فقط +90°' : 'Cover Only +90°',
                active: angle === 90 && pageSelection === 'range' && pageRange === '1',
                onSelect: () => {
                  setAngle(90);
                  setPageSelection('range');
                  setPageRange('1');
                },
              },
            ]}
          />

          {/* Angle Selection */}
          <div>
            <label className="block text-xs font-semibold text-[#17243A] mb-2">
              {isAr
                ? `زاوية التدوير ${files.length > 1 ? '(تُطبّق على جميع الملفات في القائمة)' : ''}`
                : `Rotation Angle ${files.length > 1 ? '(applied to all queued PDFs)' : ''}`}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {angleOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setAngle(opt.value)}
                  className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                    angle === opt.value
                      ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                      : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <RotateCw className={`w-4 h-4 ${angle === opt.value ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                    <span className="text-xs font-bold text-[#17243A]">{opt.label}</span>
                  </div>
                  <p className="text-[11px] text-[#64748B] leading-relaxed">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Target Pages */}
          <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold text-[#17243A]">
                {isAr ? 'تطبيق التدوير على:' : 'Apply Rotation To:'}
              </span>
              <button
                type="button"
                onClick={() => setPageSelection('all')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  pageSelection === 'all'
                    ? 'bg-[#102A56] text-white border-[#102A56]'
                    : 'bg-white text-[#17243A] border-[#E2E8F0] hover:border-[#2563EB]/40'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>
                  {files.length === 1
                    ? isAr
                      ? `جميع الصفحات (${files[0].pageCount ?? 1})`
                      : `All ${files[0].pageCount ?? 1} Pages`
                    : isAr
                      ? 'جميع الصفحات في كل ملف'
                      : 'All Pages in Each PDF'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPageSelection('range')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 min-h-[36px] rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                  pageSelection === 'range'
                    ? 'bg-[#102A56] text-white border-[#102A56]'
                    : 'bg-white text-[#17243A] border-[#E2E8F0] hover:border-[#2563EB]/40'
                }`}
              >
                <span>{isAr ? 'نطاق صفحات محدد' : 'Specific Page Range'}</span>
              </button>
            </div>

            {pageSelection === 'range' && (
              <div>
                <label htmlFor="rotatePageRange" className="block text-xs font-medium text-[#17243A] mb-1.5">
                  {files.length === 1
                    ? isAr
                      ? `أدخل أرقام الصفحات لتدويرها (1–${files[0].pageCount ?? 1}) أو انقر على الصفحات أدناه`
                      : `Enter pages to rotate (1–${files[0].pageCount ?? 1}) or click pages below`
                    : isAr
                      ? 'أدخل الصفحات لتدويرها في كل ملف PDF (مثال: 1, 3-4)'
                      : 'Enter pages to rotate in each PDF (e.g. 1, 3-4)'}
                </label>
                <input
                  id="rotatePageRange"
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
                  placeholder={isAr ? 'مثال: 1, 3-4' : 'e.g. 1, 3-4'}
                />
              </div>
            )}
          </div>

          {previewTargetFile && (
            <LazyPdfPreview
              file={previewTargetFile.file}
              title={isAr ? 'معاينة الاتجاه' : 'Orientation Preview'}
              subtitle={
                previewRotated
                  ? isAr
                    ? `معاينة تدوير +${angle}° على ${targetedPreviewPages.length} من أصل ${previewMaxPages} صفحة`
                    : `Previewing +${angle}° clockwise rotation on ${targetedPreviewPages.length} of ${previewMaxPages} page(s)`
                  : isAr
                    ? `الاتجاه الأصلي (${previewTargetFile.name})`
                    : `Original orientation (${previewTargetFile.name})`
              }
              markedPageNumbers={pageSelection === 'range' ? targetedPreviewPages : []}
              markVariant="select"
              markBadgeText={previewRotated ? `+${angle}°` : isAr ? 'محدد' : 'Target'}
              getPageExtraRotation={(pageNum) =>
                previewRotated && targetedPreviewSet.has(pageNum) ? angle : 0
              }
              onPageClick={
                pageSelection === 'range'
                  ? (pageNum) =>
                      setPageRange((prev) =>
                        togglePageInRangeString(prev, pageNum, previewMaxPages)
                      )
                  : undefined
              }
              headerActions={
                <div className="flex flex-wrap items-center gap-2">
                  {files.length > 1 && (
                    <select
                      aria-label={isAr ? 'اختر ملف PDF من القائمة لمعاينته' : 'Select queued PDF to preview'}
                      value={safePreviewFileIdx}
                      onChange={(e) => setPreviewFileIdx(Number(e.target.value))}
                      className="text-[11px] px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg max-w-[160px] truncate text-[#17243A]"
                    >
                      {files.map((item, idx) => (
                        <option key={item.id} value={idx}>
                          {idx + 1}. {item.name}
                        </option>
                      ))}
                    </select>
                  )}
                  <div
                    role="group"
                    aria-label={isAr ? 'حالة معاينة التدوير' : 'Rotation preview state'}
                    className="inline-flex items-center p-0.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[11px] font-medium"
                  >
                    <button
                      type="button"
                      onClick={() => setPreviewRotated(false)}
                      className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        !previewRotated
                          ? 'bg-white text-[#102A56] shadow-xs font-semibold'
                          : 'text-[#64748B] hover:text-[#102A56]'
                      }`}
                    >
                      {isAr ? 'قبل (0°)' : 'Before (0°)'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setPreviewRotated(true)}
                      className={`px-2 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                        previewRotated
                          ? 'bg-white text-[#2563EB] shadow-xs font-semibold'
                          : 'text-[#64748B] hover:text-[#102A56]'
                      }`}
                    >
                      {isAr ? `بعد (+${angle}°)` : `After (+${angle}°)`}
                    </button>
                  </div>
                </div>
              }
            />
          )}

          <ToolErrorBanner message={errorMessage} />

          {/* Action Button */}
          <ToolActionBar>
            <button
              type="button"
              onClick={handleRotate}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              {files.length > 1
                ? isAr
                  ? `تدوير ${files.length} ملفات PDF بالتسلسل`
                  : `Rotate ${files.length} PDFs Sequentially`
                : t('tool.rotate.button')}
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};

