import React, { useState, useEffect, useRef } from 'react';
import { Image as ImageIcon, ArrowLeft, ArrowRight, Trash2, Plus } from 'lucide-react';
import {
  BatchProgressItem,
  ProcessingFile,
  ProcessingResult,
  PageSizeOption,
  PageOrientationOption,
  MarginOption,
} from '../../types';
import { DropZone } from '../DropZone';
import { InlineDropTarget } from '../InlineDropTarget';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { convertImagesToPdf } from '../../lib/imagesToPdf';
import {
  createBatchProgressItems,
  updateBatchProgressItems,
} from '../../lib/batchProcessing';
import { formatBytes } from '../../lib/fileHelpers';
import { checkProcessingMemoryGuard, validateSelectedFiles } from '../../lib/fileValidation';
import { createSampleImage } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';

export const ImagesToPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [images, setImages] = useState<ProcessingFile[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [orientation, setOrientation] = useState<PageOrientationOption>('auto');
  const [margin, setMargin] = useState<MarginOption>('small');
  const [outputName, setOutputName] = useState('pdfquick-converted.pdf');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [batchProgressItems, setBatchProgressItems] = useState<BatchProgressItem[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(1);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const imagesRef = useRef<ProcessingFile[]>([]);
  const createdUrlsRef = useRef<Set<string>>(new Set());
  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    imagesRef.current = images;
  }, [images]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const revokeTrackedUrl = (url?: string) => {
    if (!url) return;
    URL.revokeObjectURL(url);
    createdUrlsRef.current.delete(url);
  };

  // Clean up all tracked thumbnail object URLs when component unmounts
  useEffect(() => {
    return () => {
      createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
      createdUrlsRef.current.clear();
    };
  }, []);

  const handleFilesSelected = async (newFiles: File[]) => {
    if (statusRef.current === 'processing' || statusRef.current === 'success') return;
    setErrorMessage(null);
    const currentTotalBytes = imagesRef.current.reduce((acc, img) => acc + img.size, 0);
    const validation = await validateSelectedFiles(newFiles, {
      accept: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
      multiple: true,
      existingTotalBytes: currentTotalBytes,
      language,
    });

    if (validation.errorMessage) {
      setErrorMessage(validation.errorMessage);
    }

    if (validation.validFiles.length === 0) return;

    if (statusRef.current === 'error') {
      setStatus('idle');
    }

    const mapped: ProcessingFile[] = validation.validFiles.map((file) => {
      const previewUrl = URL.createObjectURL(file);
      createdUrlsRef.current.add(previewUrl);
      return {
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        previewUrl,
      };
    });

    setImages((prev) => {
      const updated = [...prev, ...mapped];
      imagesRef.current = updated;
      return updated;
    });
  };

  // Register with window-wide drag & drop system (disabled during processing/success)
  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFilesSelected(dropped);
      },
      t('tool.imagesToPdf.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSamples = async () => {
    setErrorMessage(null);
    trackSampleUse('images-to-pdf');
    try {
      const sample1 = await createSampleImage('Architecture Diagram', 800, 600, 'image/jpeg');
      const sample2 = await createSampleImage('Mobile UI Screenshot', 600, 800, 'image/png');
      await handleFilesSelected([sample1, sample2]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `فشل إنشاء الصور التجريبية: ${err.message}`
          : `Failed to create sample images: ${err.message}`
      );
    }
  };

  const moveImage = (index: number, direction: 'prev' | 'next') => {
    const target = direction === 'prev' ? index - 1 : index + 1;
    if (target < 0 || target >= images.length) return;

    setImages((prev) => {
      const copy = [...prev];
      const item = copy[index];
      copy[index] = copy[target];
      copy[target] = item;
      return copy;
    });
  };

  const removeImage = (id: string) => {
    setImages((prev) => {
      const item = prev.find((i) => i.id === id);
      revokeTrackedUrl(item?.previewUrl);
      const updated = prev.filter((i) => i.id !== id);
      imagesRef.current = updated;
      return updated;
    });
  };

  const clearAll = () => {
    imagesRef.current.forEach((img) => revokeTrackedUrl(img.previewUrl));
    createdUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    createdUrlsRef.current.clear();
    imagesRef.current = [];
    setImages([]);
    setErrorMessage(null);
  };

  const handleCancelBatch = () => {
    abortControllerRef.current?.abort();
  };

  const handleConvert = async () => {
    if (images.length === 0) {
      setErrorMessage(isAr ? 'يرجى إضافة صورة واحدة على الأقل.' : 'Please add at least 1 image.');
      return;
    }

    const memoryGuard = checkProcessingMemoryGuard(images, language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('images-to-pdf', 'MemoryGuardExceeded');
      return;
    }

    setErrorMessage(null);
    setStatus('processing');
    setBatchProgressItems(createBatchProgressItems(images));
    setCurrentFileIndex(1);
    setProgress({
      current: 0,
      total: images.length * 100 + 20,
      message: t('progress.processing'),
    });
    trackToolStart('images-to-pdf');
    const startTime = Date.now();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const convertRes = await convertImagesToPdf(
        images,
        {
          pageSize,
          orientation,
          margin,
        },
        outputName,
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
        {
          signal: controller.signal,
          onItemStatus: (index, itemStatus, itemPercent, detail) => {
            setCurrentFileIndex(index + 1);
            setBatchProgressItems((prev) =>
              updateBatchProgressItems(prev, index, itemStatus, itemPercent, detail)
            );
          },
        }
      );
      abortControllerRef.current = null;
      setResult(convertRes);
      setStatus('success');
      trackToolSuccess('images-to-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: images.length,
      });
    } catch (err: any) {
      abortControllerRef.current = null;
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setBatchProgressItems([]);
        setErrorMessage(
          isAr
            ? 'تم إلغاء تحويل دفعة الصور. الصور المضافة ما زالت جاهزة في القائمة.'
            : 'Image batch conversion was cancelled. Your queued images remain ready.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(
        err.message || (isAr ? 'تعذر تحويل الصور إلى ملف PDF.' : 'Failed to convert images to PDF.')
      );
      trackToolError('images-to-pdf', err.name || 'ConvertError');
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    clearAll();
    setBatchProgressItems([]);
    setStatus('idle');
    setResult(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        onReset={handleReset}
        title={t('tool.imagesToPdf.successTitle')}
        relatedToolPath="/pdf-to-images"
        relatedToolName={t('tool.pdfToImages.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.imagesToPdf.title')}
        batchItems={batchProgressItems}
        currentFileIndex={currentFileIndex}
        totalFiles={images.length}
        itemLabel={isAr ? 'صورة' : 'Image'}
        onCancel={handleCancelBatch}
      />
    );
  }

  const totalBytes = images.reduce((acc, img) => acc + img.size, 0);

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)]">
      {images.length === 0 ? (
        <div className="space-y-3">
          <DropZone
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            multiple={true}
            existingTotalBytes={totalBytes}
            delegateValidation={true}
            onFilesSelected={handleFilesSelected}
            onSampleRequested={handleLoadSamples}
            sampleLabel={isAr ? 'تحميل صورتين تجريبيتين للاختبار' : 'Load 2 sample test images'}
            helperText={
              isAr
                ? 'ارفع صور JPG أو PNG أو WebP ضمن سعة ذاكرة المتصفح المتاحة. استخدم أزرار الأسهم لترتيب الصفحات، واختر حجم الصفحة، ثم حوّلها.'
                : 'Upload JPG, PNG, or WebP pictures within your browser memory budget. Use the arrow buttons to arrange pages, choose page sizes, and convert.'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#102A56]">
                {isAr ? `الصور المحددة (${images.length})` : `Selected Images (${images.length})`}
              </h3>
              <p className="text-xs text-[#64748B] font-mono tabular-nums">
                {isAr ? `الحجم الإجمالي: ${formatBytes(totalBytes)}` : `Total size: ${formatBytes(totalBytes)}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-xl transition-colors focus-within:ring-2 focus-within:ring-[#2563EB] focus-within:ring-offset-2">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isAr ? 'إضافة المزيد من الصور' : 'Add more images'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  multiple
                  aria-label={isAr ? 'إضافة المزيد من الصور' : 'Add more images'}
                  className="sr-only"
                  onChange={(e) => {
                    if (e.target.files) handleFilesSelected(Array.from(e.target.files));
                    e.target.value = '';
                  }}
                />
              </label>

              <button
                type="button"
                onClick={clearAll}
                className="px-3.5 py-2 min-h-[44px] inline-flex items-center text-xs font-semibold text-[#64748B] hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              >
                {isAr ? 'مسح الكل' : 'Clear all'}
              </button>
            </div>
          </div>

          {/* Image Thumbnail Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {images.map((img, idx) => (
              <div
                key={img.id}
                className="relative group bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-2 flex flex-col justify-between"
              >
                <div className="relative aspect-[4/3] bg-white border border-[#E2E8F0] rounded-lg overflow-hidden flex items-center justify-center">
                  <img
                    src={img.previewUrl}
                    alt={img.name}
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                  <span className="absolute top-1.5 start-1.5 bg-[#102A56]/90 text-white text-[10px] font-mono px-1.5 py-0.5 rounded-md">
                    {isAr ? `صفحة ${idx + 1}` : `Page ${idx + 1}`}
                  </span>
                </div>

                <div className="mt-2 flex flex-col gap-1 text-xs">
                  <span className="text-[11px] font-medium text-[#17243A] truncate block w-full" title={img.name}>
                    {img.name}
                  </span>
                  <div className="flex items-center justify-between gap-0.5">
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 'prev')}
                      disabled={idx === 0}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#102A56] hover:bg-white disabled:opacity-20 cursor-pointer"
                      title={isAr ? 'تحريك للسابق' : 'Move left'}
                      aria-label={isAr ? 'تحريك الصورة للترتيب السابق' : 'Move image earlier'}
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 'next')}
                      disabled={idx === images.length - 1}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#102A56] hover:bg-white disabled:opacity-20 cursor-pointer"
                      title={isAr ? 'تحريك للتالي' : 'Move right'}
                      aria-label={isAr ? 'تحريك الصورة للترتيب التالي' : 'Move image later'}
                    >
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title={isAr ? 'إزالة الصورة' : 'Remove image'}
                      aria-label={isAr ? 'إزالة الصورة' : 'Remove image'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <InlineDropTarget
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            multiple={true}
            label={
              isAr
                ? 'اسحب وأفلت المزيد من صور JPG أو PNG أو WebP هنا أو انقر للإضافة'
                : 'Drag and drop more JPG, PNG, or WebP images here or click to add'
            }
            dragActiveLabel={
              isAr ? 'أفلت لإضافة الصور إلى شبكة التحويل' : 'Release to add images to conversion grid'
            }
            onFilesSelected={handleFilesSelected}
          />

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E2E8F0]">
            <div>
              <label htmlFor="pageSizeSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'حجم الصفحة' : 'Page Size'}
              </label>
              <select
                id="pageSizeSelect"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                <option value="a4">{isAr ? 'A4 (القياسي 210 × 297 مم)' : 'A4 (Standard 210 × 297 mm)'}</option>
                <option value="letter">{isAr ? 'US Letter (8.5 × 11 بوصة)' : 'US Letter (8.5 × 11 in)'}</option>
                <option value="fit">{isAr ? 'ملائمة للصورة (الأبعاد الأصلية)' : 'Fit to Image (Native Dimensions)'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="orientationSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'اتجاه الصفحة' : 'Page Orientation'}
              </label>
              <select
                id="orientationSelect"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as PageOrientationOption)}
                disabled={pageSize === 'fit'}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none disabled:opacity-50"
              >
                <option value="auto">{isAr ? 'تلقائي (يطابق اتجاه الصورة)' : 'Auto (Match Image Orientation)'}</option>
                <option value="portrait">{isAr ? 'عمودي (Portrait)' : 'Portrait'}</option>
                <option value="landscape">{isAr ? 'أفقي (Landscape)' : 'Landscape'}</option>
              </select>
            </div>

            <div>
              <label htmlFor="marginSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'هوامش الصفحة' : 'Page Margins'}
              </label>
              <select
                id="marginSelect"
                value={margin}
                onChange={(e) => setMargin(e.target.value as MarginOption)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                <option value="none">{isAr ? 'بدون هوامش (ملء الصفحة)' : 'No Margin (Full Bleed)'}</option>
                <option value="small">{isAr ? 'هامش صغير (0.25 بوصة)' : 'Small Margin (0.25 inch)'}</option>
                <option value="large">{isAr ? 'هامش كبير (0.50 بوصة)' : 'Large Margin (0.50 inch)'}</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <div className="max-w-md">
              <label htmlFor="imageOutputName" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'اسم الملف الناتج' : 'Output File Name'}
              </label>
              <input
                id="imageOutputName"
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
              />
            </div>
          </div>

          <ToolErrorBanner message={errorMessage} />

          {/* Action Row */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <span className="text-xs text-[#64748B]">
              {isAr
                ? `ستصبح ${images.length} ${images.length === 1 ? 'صورة' : 'صور'} ملف PDF من ${images.length} ${images.length === 1 ? 'صفحة' : 'صفحات'}.`
                : `${images.length} ${images.length === 1 ? 'image' : 'images'} will become a ${images.length}-page PDF.`}
            </span>

            <button
              type="button"
              onClick={handleConvert}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{t('tool.imagesToPdf.button')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
