import React, { useState, useEffect, useRef } from 'react';
import { Minimize2, AlertTriangle, Info } from 'lucide-react';
import { BatchProgressItem, ProcessingFile, ProcessingResult, CompressLevel } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { BatchFileQueue } from '../BatchFileQueue';
import { BatchSuccessDownload } from '../BatchSuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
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
import { checkProcessingMemoryGuard } from '../../lib/fileValidation';

export const CompressPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [files, setFiles] = useState<ProcessingFile[]>([]);
  const [level, setLevel] = useState<CompressLevel>('recommended');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [batchProgressItems, setBatchProgressItems] = useState<BatchProgressItem[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(1);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [batchItems, setBatchItems] = useState<BatchItemOutcome<ProcessingResult>[] | null>(null);
  const [batchZip, setBatchZip] = useState<BatchPdfZipSummary | null>(null);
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

    setStatus('idle');
    setResult(null);
    setBatchItems(null);
    setBatchZip(null);
    setFiles((prev) => [...prev, ...validItems]);
  };

  // Register with window-wide drag & drop system (disabled during processing/success)
  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFilesSelected(dropped);
      },
      t('tool.compress.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleRemoveFile = (id: string) => {
    setFiles((prev) => prev.filter((item) => item.id !== id));
    setErrorMessage(null);
  };

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('compress-pdf');
    try {
      const { createSamplePdf } = await import('../../lib/sampleFiles');
      const [sample1, sample2] = await Promise.all([
        createSamplePdf('Scanned Receipt Packet', 3),
        createSamplePdf('Quarterly Field Report', 2),
      ]);
      filesRef.current = [];
      setFiles([]);
      await handleFilesSelected([sample1, sample2]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذّر إنشاء ملفات PDF التجريبية: ${err.message}`
          : `Could not create sample PDFs: ${err.message}`
      );
    }
  };

  const handleCancelBatch = () => {
    abortControllerRef.current?.abort();
  };

  const handleCompress = async () => {
    if (files.length === 0) return;
    const memoryGuard = checkProcessingMemoryGuard(files, language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('compress-pdf', 'MemoryGuardExceeded');
      return;
    }
    setErrorMessage(null);
    setStatus('processing');
    setBatchProgressItems(createBatchProgressItems(files));
    setCurrentFileIndex(1);
    setProgress({ current: 0, total: Math.max(1, files.length * 100), message: t('progress.processing') });
    trackToolStart('compress-pdf');
    const startTime = Date.now();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const { compressPdfFile } = await import('../../lib/compressPdf');
      const summary = await runSequentialBatch(
        files,
        (fileItem, onItemProgress) =>
          compressPdfFile(fileItem, { level, language }, onItemProgress, controller.signal),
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
            ? 'تم إلغاء معالجة الدفعة. لا تزال ملفاتك في القائمة جاهزة.'
            : 'Batch processing was cancelled. Your queued files remain ready.'
        );
        return;
      }

      if (summary.successCount === 0) {
        const firstError = summary.items.find((item) => item.error)?.error;
        setStatus('error');
        setErrorMessage(
          firstError ||
            (isAr ? 'تعذّر ضغط مستندات PDF المحددة.' : 'Failed to compress selected PDF documents.')
        );
        trackToolError('compress-pdf', 'BatchCompressFailed');
        return;
      }

      const totalPagesProcessed = summary.items.reduce(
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
            ? 'جارٍ تجميع ملفات PDF المضغوطة في أرشيف ZIP...'
            : 'Packaging compressed PDFs into ZIP archive...',
        });
        const zipSummary = await packageBatchPdfsToZip(summary.items, 'compressed-pdfs-batch.zip');
        setResult(null);
        setBatchItems(summary.items);
        setBatchZip(zipSummary);
        setStatus('success');
      }

      trackToolSuccess('compress-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: totalPagesProcessed,
      });
    } catch (err: any) {
      abortControllerRef.current = null;
      setStatus('error');
      setErrorMessage(err.message || (isAr ? 'تعذّر ضغط المستند.' : 'Failed to compress document.'));
      trackToolError('compress-pdf', err.name || 'CompressError');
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
    const isSmaller = typeof result.originalSize === 'number' && result.fileSize < result.originalSize;
    const titleText = result.alreadyCompressed
      ? isAr
        ? 'الملف مضغوط أصلاً'
        : 'File is already compressed'
      : isSmaller
        ? t('tool.compress.successTitle')
        : t('tool.compress.reportTitle');
    return (
      <SuccessDownload
        result={result}
        originalFile={files[0]?.file}
        onReset={handleReset}
        title={titleText}
        relatedToolPath="/split-pdf"
        relatedToolName={t('tool.split.title')}
      />
    );
  }

  if (status === 'success' && batchItems) {
    return (
      <BatchSuccessDownload
        title={isAr ? 'اكتمل ضغط الدفعة' : 'Batch Compression Complete'}
        items={batchItems}
        zipSummary={batchZip}
        onReset={handleReset}
        showSizeComparison={true}
        relatedToolPath="/split-pdf"
        relatedToolName={t('tool.split.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.compress.title')}
        batchItems={batchProgressItems}
        currentFileIndex={currentFileIndex}
        totalFiles={files.length}
        itemLabel={isAr ? 'ملف PDF' : 'PDF'}
        onCancel={handleCancelBatch}
      />
    );
  }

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
            sampleLabel={
              isAr
                ? 'تحميل ملفي PDF تجريبيين لاختبار الضغط الدفعي'
                : 'Load 2 sample PDFs for batch compression'
            }
            helperText={
              isAr
                ? 'اختر ملف PDF واحداً أو أكثر لضغطها تباعاً داخل المتصفح دون رفع أي ملفات.'
                : 'Select 1 or more PDF files to compress sequentially inside your browser.'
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

          {/* Honest Notice */}
          <div className="p-4 bg-[#EFF6FF] border border-[#BFDBFE] rounded-xl flex items-start gap-2.5 text-xs text-[#17243A]">
            <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <strong className="text-[#102A56]">
                {isAr ? 'كيف يعمل الضغط داخل المتصفح: ' : 'How browser compression works: '}
              </strong>
              {isAr
                ? 'وضعا «متوازن» و«أقصى تقليل للحجم» يعيدان ضغط الصور المضمّنة فقط مع إبقاء النصوص والروابط والخطوط سليمة وقابلة للتحديد. وإذا لم يصغر الحجم، يُعاد ملفك الأصلي تلقائياً دون زيادة. اما التحويل إلى صور مسطّحة فأصبح وضعاً مستقلاً أدناه.'
                : 'Balanced and Maximum Reduction recompress embedded images only, leaving all selectable text, links, and fonts untouched. If a document cannot be shrunk further, your original file is returned unchanged. Full-page rasterization is kept separate in Flatten mode below.'}
            </div>
          </div>

          {/* Quick Presets */}
          <QuickPresetBar
            presets={[
              {
                id: 'compress-recommended',
                label: isAr ? 'توازن ذكي (نصوص قابلة للتحديد)' : 'Balanced · Text Safe',
                active: level === 'recommended',
                onSelect: () => setLevel('recommended'),
              },
              {
                id: 'compress-extreme',
                label: isAr ? 'أقصى تقليل مع إبقاء النص' : 'Max Reduction · Text Safe',
                active: level === 'extreme',
                onSelect: () => setLevel('extreme'),
              },
              {
                id: 'compress-lossless',
                label: isAr ? 'بدون فقدان جودة 100%' : 'Lossless Structure Only',
                active: level === 'lossless',
                onSelect: () => setLevel('lossless'),
              },
              {
                id: 'compress-flatten',
                label: isAr ? 'تسطيح مسح ضوئي كصور' : 'Flatten Scans to JPEG',
                active: level === 'flatten',
                onSelect: () => setLevel('flatten'),
              },
            ]}
          />

          {/* Optimization Options */}
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[#17243A]">
              {isAr ? 'مستوى الضغط' : 'Compression Level'}{' '}
              {files.length > 1
                ? isAr
                  ? '(يُطبّق على جميع ملفات PDF في القائمة)'
                  : '(applied to all queued PDFs)'
                : ''}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setLevel('recommended')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  level === 'recommended'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#17243A]">
                    {isAr ? 'متوازن (موصى به)' : 'Balanced (Recommended)'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {isAr
                    ? 'يعيد ضغط الصور المضمّنة فقط بجودة متوازنة مع الحفاظ التام على النصوص والروابط والخطوط كما هي.'
                    : 'Recompresses embedded images only with balanced quality while preserving selectable text, links, and fonts intact.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setLevel('extreme')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  level === 'extreme'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#17243A]">
                    {isAr ? 'أقصى تقليل للحجم' : 'Maximum Reduction'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {isAr
                    ? 'ضغط قوي وتقليص أبعاد للصور المضمّنة فقط؛ تبقى النصوص والروابط والخطوط قابلة للتحديد دون تحويل الصفحات إلى صور.'
                    : 'Stronger JPEG compression and downscaling on embedded images only; text, links, and fonts remain selectable.'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setLevel('lossless')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  level === 'lossless'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-[#17243A]">
                    {isAr ? 'إعادة ترميز دون فقدان' : 'Lossless Re-encode'}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {isAr
                    ? 'يحافظ على الصور والمتجهات بنسبة 100% مع ضغط تدفقات العناصر وإزالة البيانات الزائدة.'
                    : 'Preserves images and vectors 100%. Re-encodes object streams and strips obsolete catalog objects.'}
                </p>
              </button>
            </div>

            {/* Separate Rasterization Mode with Clear Warning */}
            <button
              type="button"
              onClick={() => setLevel('flatten')}
              className={`w-full p-4 text-start border rounded-xl transition-all cursor-pointer ${
                level === 'flatten'
                  ? 'border-amber-500 bg-amber-50 ring-1 ring-amber-500'
                  : 'border-[#E2E8F0] hover:border-amber-400 bg-[#FFFBEB]/40'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    level === 'flatten' ? 'text-amber-700' : 'text-amber-600'
                  }`}
                />
                <div className="space-y-1">
                  <span className="block text-xs font-bold text-[#17243A]">
                    {isAr
                      ? 'Flatten (Max compression, text not selectable) — تسطيح الصفحات كصور'
                      : 'Flatten (Max compression, text not selectable)'}
                  </span>
                  <p className="text-[11px] text-amber-900 leading-relaxed">
                    {isAr
                      ? 'تحذير: يحوّل هذا الوضع كل صفحة بالكامل إلى صورة JPEG؛ لن يكون النص قابلاً للتحديد أو النسخ وستفقد الروابط القابلة للنقر. استخدمه فقط للملفات الممسوحة ضوئياً التي لم يتقلص حجمها بالأوضاع الأخرى.'
                      : 'Warning: Renders every full page into a JPEG image. Text will NOT be selectable or searchable and clickable links will be removed. Use only when embedded-image compression cannot reduce heavy scans.'}
                  </p>
                </div>
              </div>
            </button>
          </div>

          <ToolErrorBanner message={errorMessage} />

          {/* Action Button */}
          <ToolActionBar>
            <button
              type="button"
              onClick={handleCompress}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Minimize2 className="w-4 h-4" />
              <span>
                {files.length > 1
                  ? isAr
                    ? `ضغط ${files.length} ملفات PDF تباعاً`
                    : `Compress ${files.length} PDFs Sequentially`
                  : isAr
                    ? 'ضغط ملف PDF الآن'
                    : 'Compress PDF Now'}
              </span>
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};

