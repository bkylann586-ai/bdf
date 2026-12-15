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
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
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

export interface ImagesToPdfToolProps {
  acceptedFormats?: string;
  defaultOutputName?: string;
  helperText?: string;
  helperTextEn?: string;
  helperTextAr?: string;
  sampleLabel?: string;
  sampleLabelEn?: string;
  sampleLabelAr?: string;
  defaultSampleFormats?: Array<'image/jpeg' | 'image/png'>;
  toolAnalyticsId?: string;
}

export const ImagesToPdfTool: React.FC<ImagesToPdfToolProps> = ({
  acceptedFormats = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
  defaultOutputName = 'pdfquick-converted.pdf',
  helperText,
  helperTextEn,
  helperTextAr,
  sampleLabel,
  sampleLabelEn,
  sampleLabelAr,
  defaultSampleFormats = ['image/jpeg', 'image/png'],
  toolAnalyticsId = 'images-to-pdf',
}) => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const resolvedSampleLabel =
    sampleLabel ||
    (isAr ? sampleLabelAr : language === 'en' ? sampleLabelEn : undefined) ||
    t('tool.imagesToPdf.sampleLabel');
  const resolvedHelperText =
    helperText ||
    (isAr ? helperTextAr : language === 'en' ? helperTextEn : undefined) ||
    t('tool.imagesToPdf.helperText');
  const { registerDropHandler } = useGlobalDrop();
  const [images, setImages] = useState<ProcessingFile[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [orientation, setOrientation] = useState<PageOrientationOption>('auto');
  const [margin, setMargin] = useState<MarginOption>('small');
  const [outputName, setOutputName] = useState(defaultOutputName);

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
      accept: acceptedFormats,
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
    trackSampleUse(toolAnalyticsId);
    try {
      const sample1 = await createSampleImage(
        defaultSampleFormats[0] === 'image/png' ? 'UI Screen Capture' : 'Camera Receipt Scan',
        800,
        600,
        defaultSampleFormats[0] || 'image/jpeg'
      );
      const secondFormat = defaultSampleFormats[1] || defaultSampleFormats[0] || 'image/png';
      const sample2 = await createSampleImage(
        secondFormat === 'image/jpeg' ? 'Photo Page Two' : 'Mobile UI Screenshot',
        600,
        800,
        secondFormat
      );
      await handleFilesSelected([sample1, sample2]);
    } catch (err: any) {
      setErrorMessage(t('tool.imagesToPdf.sampleError', { error: err.message }));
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
      setErrorMessage(t('tool.imagesToPdf.errNoImages'));
      return;
    }

    const memoryGuard = checkProcessingMemoryGuard(images, language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError(toolAnalyticsId, 'MemoryGuardExceeded');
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
    trackToolStart(toolAnalyticsId);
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
      trackToolSuccess(toolAnalyticsId, {
        durationMs: Date.now() - startTime,
        pageCount: images.length,
      });
    } catch (err: any) {
      abortControllerRef.current = null;
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setBatchProgressItems([]);
        setErrorMessage(t('tool.imagesToPdf.cancelled'));
        return;
      }
      setStatus('error');
      setErrorMessage(err.message || t('tool.imagesToPdf.errFailed'));
      trackToolError(toolAnalyticsId, err.name || 'ConvertError');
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
        itemLabel={t('tool.imagesToPdf.itemLabel')}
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
            accept={acceptedFormats}
            multiple={true}
            existingTotalBytes={totalBytes}
            delegateValidation={true}
            onFilesSelected={handleFilesSelected}
            onSampleRequested={handleLoadSamples}
            sampleLabel={resolvedSampleLabel}
            helperText={resolvedHelperText}
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#102A56]">
                {t('tool.imagesToPdf.selectedCount', { count: images.length })}
              </h3>
              <p className="text-xs text-[#64748B] font-mono tabular-nums">
                {t('tool.imagesToPdf.totalSize', { size: formatBytes(totalBytes) })}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-xl transition-colors focus-within:ring-2 focus-within:ring-[#2563EB] focus-within:ring-offset-2">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('tool.imagesToPdf.addMore')}</span>
                <input
                  type="file"
                  accept={acceptedFormats}
                  multiple
                  aria-label={t('tool.imagesToPdf.addMore')}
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
                {t('tool.imagesToPdf.clearAll')}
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
                    {t('tool.imagesToPdf.pageLabel', { num: idx + 1 })}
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
                      title={t('tool.imagesToPdf.movePrevTitle')}
                      aria-label={t('tool.imagesToPdf.movePrevAria')}
                    >
                      <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 'next')}
                      disabled={idx === images.length - 1}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-[#102A56] hover:bg-white disabled:opacity-20 cursor-pointer"
                      title={t('tool.imagesToPdf.moveNextTitle')}
                      aria-label={t('tool.imagesToPdf.moveNextAria')}
                    >
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(img.id)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-lg text-[#64748B] hover:text-red-600 hover:bg-red-50 cursor-pointer"
                      title={t('tool.imagesToPdf.removeAria')}
                      aria-label={t('tool.imagesToPdf.removeAria')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <InlineDropTarget
            accept={acceptedFormats}
            multiple={true}
            label={t('tool.imagesToPdf.inlineLabel')}
            dragActiveLabel={t('tool.imagesToPdf.inlineActive')}
            onFilesSelected={handleFilesSelected}
          />

          <QuickPresetBar
            presets={[
              {
                id: 'imgpdf-a4-auto',
                label: t('tool.imagesToPdf.presetA4Auto'),
                active: pageSize === 'a4' && orientation === 'auto' && margin === 'small',
                onSelect: () => {
                  setPageSize('a4');
                  setOrientation('auto');
                  setMargin('small');
                },
              },
              {
                id: 'imgpdf-letter-portrait',
                label: t('tool.imagesToPdf.presetLetterPortrait'),
                active: pageSize === 'letter' && orientation === 'portrait' && margin === 'small',
                onSelect: () => {
                  setPageSize('letter');
                  setOrientation('portrait');
                  setMargin('small');
                },
              },
              {
                id: 'imgpdf-full-bleed',
                label: t('tool.imagesToPdf.presetFullBleed'),
                active: pageSize === 'a4' && orientation === 'auto' && margin === 'none',
                onSelect: () => {
                  setPageSize('a4');
                  setOrientation('auto');
                  setMargin('none');
                },
              },
              {
                id: 'imgpdf-native-fit',
                label: t('tool.imagesToPdf.presetNativeFit'),
                active: pageSize === 'fit' && margin === 'none',
                onSelect: () => {
                  setPageSize('fit');
                  setMargin('none');
                },
              },
            ]}
          />

          {/* Options Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-[#E2E8F0]">
            <div>
              <label htmlFor="pageSizeSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {t('tool.imagesToPdf.pageSize')}
              </label>
              <select
                id="pageSizeSelect"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                <option value="a4">{t('tool.imagesToPdf.optA4')}</option>
                <option value="letter">{t('tool.imagesToPdf.optLetter')}</option>
                <option value="fit">{t('tool.imagesToPdf.optFit')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="orientationSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {t('tool.imagesToPdf.orientation')}
              </label>
              <select
                id="orientationSelect"
                value={orientation}
                onChange={(e) => setOrientation(e.target.value as PageOrientationOption)}
                disabled={pageSize === 'fit'}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none disabled:opacity-50"
              >
                <option value="auto">{t('tool.imagesToPdf.optAuto')}</option>
                <option value="portrait">{t('tool.imagesToPdf.optPortrait')}</option>
                <option value="landscape">{t('tool.imagesToPdf.optLandscape')}</option>
              </select>
            </div>

            <div>
              <label htmlFor="marginSelect" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {t('tool.imagesToPdf.margins')}
              </label>
              <select
                id="marginSelect"
                value={margin}
                onChange={(e) => setMargin(e.target.value as MarginOption)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
              >
                <option value="none">{t('tool.imagesToPdf.optNoMargin')}</option>
                <option value="small">{t('tool.imagesToPdf.optSmallMargin')}</option>
                <option value="large">{t('tool.imagesToPdf.optLargeMargin')}</option>
              </select>
            </div>
          </div>

          <div className="pt-2">
            <div className="max-w-md">
              <label htmlFor="imageOutputName" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {t('tool.imagesToPdf.outputName')}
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
          <ToolActionBar
            statusNote={t('tool.imagesToPdf.statusNote', {
              count: images.length,
              imgUnit:
                images.length === 1
                  ? t('tool.imagesToPdf.imgSingular')
                  : t('tool.imagesToPdf.imgPlural'),
            })}
          >
            <button
              type="button"
              onClick={handleConvert}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <ImageIcon className="w-4 h-4" />
              <span>{t('tool.imagesToPdf.button')}</span>
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
