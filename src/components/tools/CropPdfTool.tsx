import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Crop, FileText, RotateCcw } from 'lucide-react';
import { CropUnit, ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { cropPdfPages } from '../../lib/cropPdf';
import { formatBytes, readFileAsArrayBuffer } from '../../lib/fileHelpers';
import { checkProcessingMemoryGuard, validateSelectedFiles } from '../../lib/fileValidation';
import {
  openUnencryptedPdfJsDocument,
  parsePageRange,
  releaseCanvasMemory,
  renderPdfPageToCanvas,
} from '../../lib/pdfUtils';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

type DragHandle =
  | 'top'
  | 'right'
  | 'bottom'
  | 'left'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right'
  | 'move';

interface ActiveCropDrag {
  handle: DragHandle;
  startNx: number;
  startNy: number;
  startTopRatio: number;
  startRightRatio: number;
  startBottomRatio: number;
  startLeftRatio: number;
}

const MIN_REMAINING_PT = 24;

function roundValue(val: number, decimals: number = 1): number {
  const factor = Math.pow(10, decimals);
  return Math.max(0, Math.round(val * factor) / factor);
}

export const CropPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageDimensions, setPageDimensions] = useState<{ widthPt: number; heightPt: number }>({
    widthPt: 612,
    heightPt: 792,
  });
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);

  const [unit, setUnit] = useState<CropUnit>('pt');
  const [top, setTop] = useState<number>(0);
  const [right, setRight] = useState<number>(0);
  const [bottom, setBottom] = useState<number>(0);
  const [left, setLeft] = useState<number>(0);

  const [pageSelection, setPageSelection] = useState<'all' | 'range'>('all');
  const [pageRange, setPageRange] = useState<string>('1');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 4, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const pdfDocRef = useRef<any>(null);
  const pdfCleanupRef = useRef<(() => Promise<void>) | null>(null);
  const pageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<ActiveCropDrag | null>(null);
  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const cleanupPdfResources = useCallback(async () => {
    const cleanup = pdfCleanupRef.current;
    pdfCleanupRef.current = null;
    pdfDocRef.current = null;
    if (cleanup) {
      await cleanup().catch(() => {});
    }
    releaseCanvasMemory(pageCanvasRef.current);
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
      void cleanupPdfResources();
    };
  }, [cleanupPdfResources]);

  const cropRatios = useMemo(() => {
    const vw = Math.max(MIN_REMAINING_PT, pageDimensions.widthPt);
    const vh = Math.max(MIN_REMAINING_PT, pageDimensions.heightPt);
    const topRatio = Math.max(0, Math.min(0.9, unit === 'percent' ? top / 100 : top / vh));
    const bottomRatio = Math.max(0, Math.min(0.9, unit === 'percent' ? bottom / 100 : bottom / vh));
    const leftRatio = Math.max(0, Math.min(0.9, unit === 'percent' ? left / 100 : left / vw));
    const rightRatio = Math.max(0, Math.min(0.9, unit === 'percent' ? right / 100 : right / vw));
    return { topRatio, rightRatio, bottomRatio, leftRatio };
  }, [unit, top, right, bottom, left, pageDimensions]);

  const previewCroppedDims = useMemo(() => {
    const vw = pageDimensions.widthPt;
    const vh = pageDimensions.heightPt;
    const cropW = Math.round(vw * (1 - cropRatios.leftRatio - cropRatios.rightRatio));
    const cropH = Math.round(vh * (1 - cropRatios.topRatio - cropRatios.bottomRatio));
    return {
      widthPt: Math.max(0, cropW),
      heightPt: Math.max(0, cropH),
    };
  }, [pageDimensions, cropRatios]);

  const redrawOverlay = useCallback(() => {
    const overlay = overlayCanvasRef.current;
    if (!overlay || overlay.width === 0 || overlay.height === 0) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;

    const cw = overlay.width;
    const ch = overlay.height;
    ctx.clearRect(0, 0, cw, ch);

    const x0 = Math.round(cropRatios.leftRatio * cw);
    const y0 = Math.round(cropRatios.topRatio * ch);
    const x1 = Math.max(x0 + 8, Math.round((1 - cropRatios.rightRatio) * cw));
    const y1 = Math.max(y0 + 8, Math.round((1 - cropRatios.bottomRatio) * ch));
    const boxW = x1 - x0;
    const boxH = y1 - y0;

    // Translucent dark mask outside keep rectangle
    ctx.fillStyle = 'rgba(15, 23, 42, 0.52)';
    if (y0 > 0) ctx.fillRect(0, 0, cw, y0);
    if (y1 < ch) ctx.fillRect(0, y1, cw, ch - y1);
    if (x0 > 0) ctx.fillRect(0, y0, x0, boxH);
    if (x1 < cw) ctx.fillRect(x1, y0, cw - x1, boxH);

    // Subtle rule-of-thirds guides when any crop inset is active
    if (
      cropRatios.topRatio > 0 ||
      cropRatios.rightRatio > 0 ||
      cropRatios.bottomRatio > 0 ||
      cropRatios.leftRatio > 0
    ) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x0 + boxW / 3, y0);
      ctx.lineTo(x0 + boxW / 3, y1);
      ctx.moveTo(x0 + (boxW * 2) / 3, y0);
      ctx.lineTo(x0 + (boxW * 2) / 3, y1);
      ctx.moveTo(x0, y0 + boxH / 3);
      ctx.lineTo(x1, y0 + boxH / 3);
      ctx.moveTo(x0, y0 + (boxH * 2) / 3);
      ctx.lineTo(x1, y0 + (boxH * 2) / 3);
      ctx.stroke();
      ctx.restore();
    }

    // Main crop border
    ctx.save();
    ctx.strokeStyle = '#2563EB';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x0, y0, boxW, boxH);

    // 8 interactive drag handles
    const handleSize = Math.max(10, Math.min(14, Math.round(cw * 0.018)));
    const half = handleSize / 2;
    const points: [number, number][] = [
      [x0, y0],
      [x0 + boxW / 2, y0],
      [x1, y0],
      [x1, y0 + boxH / 2],
      [x1, y1],
      [x0 + boxW / 2, y1],
      [x0, y1],
      [x0, y0 + boxH / 2],
    ];
    for (const [px, py] of points) {
      const clampedX = Math.max(1, Math.min(cw - handleSize - 1, px - half));
      const clampedY = Math.max(1, Math.min(ch - handleSize - 1, py - half));
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(clampedX, clampedY, handleSize, handleSize);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(clampedX, clampedY, handleSize, handleSize);
    }
    ctx.restore();
  }, [cropRatios]);

  const redrawOverlayRef = useRef(redrawOverlay);
  useEffect(() => {
    redrawOverlayRef.current = redrawOverlay;
  }, [redrawOverlay]);

  useEffect(() => {
    redrawOverlay();
  }, [redrawOverlay]);

  useEffect(() => {
    if (!file || !pdfDocRef.current || numPages < 1) return;
    let cancelled = false;
    setIsRenderingPage(true);

    (async () => {
      try {
        const pdfPage = await pdfDocRef.current.getPage(currentPage);
        const vp1 = pdfPage.getViewport({ scale: 1 });
        if (!cancelled) {
          const nextW = Math.round(vp1.width);
          const nextH = Math.round(vp1.height);
          setPageDimensions((prev) =>
            prev.widthPt === nextW && prev.heightPt === nextH
              ? prev
              : { widthPt: nextW, heightPt: nextH }
          );
        }
        const rendered = await renderPdfPageToCanvas(pdfDocRef.current, currentPage, 1.5, {
          allowScaleClamp: true,
        });
        if (cancelled) {
          releaseCanvasMemory(rendered);
          return;
        }
        const target = pageCanvasRef.current;
        const overlay = overlayCanvasRef.current;
        if (target && overlay) {
          target.width = rendered.width;
          target.height = rendered.height;
          overlay.width = rendered.width;
          overlay.height = rendered.height;
          const ctx = target.getContext('2d');
          ctx?.drawImage(rendered, 0, 0);
        }
        releaseCanvasMemory(rendered);
        redrawOverlayRef.current();
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : isAr
                ? 'تعذر عرض معاينة الصفحة.'
                : 'Could not render PDF page preview.'
          );
        }
      } finally {
        if (!cancelled) {
          setIsRenderingPage(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [file, currentPage, numPages, isAr]);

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
    await cleanupPdfResources();

    try {
      const buffer = await readFileAsArrayBuffer(selected);
      const { doc, cleanup } = await openUnencryptedPdfJsDocument(buffer);
      pdfDocRef.current = doc;
      pdfCleanupRef.current = cleanup;
      setNumPages(doc.numPages);
      setCurrentPage(1);
      setTop(0);
      setRight(0);
      setBottom(0);
      setLeft(0);
      setPageSelection('all');
      setPageRange(doc.numPages > 1 ? `1-${doc.numPages}` : '1');
      setStatus('idle');
      setResult(null);
      setFile({
        id: `${selected.name}-${Date.now()}`,
        file: selected,
        name: selected.name,
        size: selected.size,
        type: selected.type,
        pageCount: doc.numPages,
      });
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر فتح ملف PDF. تأكد أنه غير مشفر.'
            : 'Unable to open PDF. Please ensure it is valid and unlocked.'
      );
    }
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        void handleFileSelected(dropped);
      },
      t('tool.crop.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, status, t]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('crop-pdf');
    try {
      const sample = await createSamplePdf('Annual Financial Statement', 3);
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء الملف التجريبي: ${err?.message || ''}`
          : `Could not create sample PDF: ${err?.message || ''}`
      );
    }
  };

  const applyRatiosToMargins = (
    topRatio: number,
    rightRatio: number,
    bottomRatio: number,
    leftRatio: number,
    targetUnit: CropUnit = unit
  ) => {
    const vw = Math.max(MIN_REMAINING_PT, pageDimensions.widthPt);
    const vh = Math.max(MIN_REMAINING_PT, pageDimensions.heightPt);
    const minWRatio = Math.min(0.8, MIN_REMAINING_PT / vw);
    const minHRatio = Math.min(0.8, MIN_REMAINING_PT / vh);

    let l = Math.max(0, Math.min(1 - minWRatio, leftRatio));
    let r = Math.max(0, Math.min(1 - minWRatio, rightRatio));
    if (l + r > 1 - minWRatio) {
      const excess = l + r - (1 - minWRatio);
      l = Math.max(0, l - excess / 2);
      r = Math.max(0, r - excess / 2);
    }

    let tp = Math.max(0, Math.min(1 - minHRatio, topRatio));
    let b = Math.max(0, Math.min(1 - minHRatio, bottomRatio));
    if (tp + b > 1 - minHRatio) {
      const excess = tp + b - (1 - minHRatio);
      tp = Math.max(0, tp - excess / 2);
      b = Math.max(0, b - excess / 2);
    }

    if (targetUnit === 'percent') {
      setTop(roundValue(tp * 100, 1));
      setRight(roundValue(r * 100, 1));
      setBottom(roundValue(b * 100, 1));
      setLeft(roundValue(l * 100, 1));
    } else {
      setTop(Math.round(tp * vh));
      setRight(Math.round(r * vw));
      setBottom(Math.round(b * vh));
      setLeft(Math.round(l * vw));
    }
  };

  const handleUnitChange = (nextUnit: CropUnit) => {
    if (nextUnit === unit) return;
    const { topRatio, rightRatio, bottomRatio, leftRatio } = cropRatios;
    setUnit(nextUnit);
    applyRatiosToMargins(topRatio, rightRatio, bottomRatio, leftRatio, nextUnit);
  };

  // Interactive pointer drag handlers on crop overlay canvas
  const getNormalizedPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return { nx: 0.5, ny: 0.5 };
    const rect = overlay.getBoundingClientRect();
    return {
      nx: Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width))),
      ny: Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height))),
    };
  };

  const handleOverlayPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { nx, ny } = getNormalizedPoint(e);
    const l = cropRatios.leftRatio;
    const rEdge = 1 - cropRatios.rightRatio;
    const tp = cropRatios.topRatio;
    const bEdge = 1 - cropRatios.bottomRatio;

    const thresh = e.pointerType === 'touch' ? 0.065 : 0.035;
    const nearL = Math.abs(nx - l) <= thresh;
    const nearR = Math.abs(nx - rEdge) <= thresh;
    const nearT = Math.abs(ny - tp) <= thresh;
    const nearB = Math.abs(ny - bEdge) <= thresh;

    let handle: DragHandle | null = null;
    if (nearT && nearL) handle = 'top-left';
    else if (nearT && nearR) handle = 'top-right';
    else if (nearB && nearL) handle = 'bottom-left';
    else if (nearB && nearR) handle = 'bottom-right';
    else if (nearT && nx >= l - thresh && nx <= rEdge + thresh) handle = 'top';
    else if (nearB && nx >= l - thresh && nx <= rEdge + thresh) handle = 'bottom';
    else if (nearL && ny >= tp - thresh && ny <= bEdge + thresh) handle = 'left';
    else if (nearR && ny >= tp - thresh && ny <= bEdge + thresh) handle = 'right';
    else if (nx > l && nx < rEdge && ny > tp && ny < bEdge) handle = 'move';

    if (!handle) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      handle,
      startNx: nx,
      startNy: ny,
      startTopRatio: cropRatios.topRatio,
      startRightRatio: cropRatios.rightRatio,
      startBottomRatio: cropRatios.bottomRatio,
      startLeftRatio: cropRatios.leftRatio,
    };
  };

  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { nx, ny } = getNormalizedPoint(e);
    const dx = nx - drag.startNx;
    const dy = ny - drag.startNy;

    const minWRatio = Math.min(0.8, MIN_REMAINING_PT / Math.max(MIN_REMAINING_PT, pageDimensions.widthPt));
    const minHRatio = Math.min(0.8, MIN_REMAINING_PT / Math.max(MIN_REMAINING_PT, pageDimensions.heightPt));

    let nextTop = drag.startTopRatio;
    let nextRight = drag.startRightRatio;
    let nextBottom = drag.startBottomRatio;
    let nextLeft = drag.startLeftRatio;

    if (drag.handle === 'move') {
      const curW = 1 - drag.startLeftRatio - drag.startRightRatio;
      const curH = 1 - drag.startTopRatio - drag.startBottomRatio;
      nextLeft = Math.max(0, Math.min(1 - curW, drag.startLeftRatio + dx));
      nextRight = Math.max(0, 1 - nextLeft - curW);
      nextTop = Math.max(0, Math.min(1 - curH, drag.startTopRatio + dy));
      nextBottom = Math.max(0, 1 - nextTop - curH);
    } else {
      if (drag.handle.includes('top')) {
        nextTop = Math.max(0, Math.min(1 - drag.startBottomRatio - minHRatio, drag.startTopRatio + dy));
      }
      if (drag.handle.includes('bottom')) {
        nextBottom = Math.max(0, Math.min(1 - drag.startTopRatio - minHRatio, drag.startBottomRatio - dy));
      }
      if (drag.handle.includes('left')) {
        nextLeft = Math.max(0, Math.min(1 - drag.startRightRatio - minWRatio, drag.startLeftRatio + dx));
      }
      if (drag.handle.includes('right')) {
        nextRight = Math.max(0, Math.min(1 - drag.startLeftRatio - minWRatio, drag.startRightRatio - dx));
      }
    }

    applyRatiosToMargins(nextTop, nextRight, nextBottom, nextLeft, unit);
  };

  const handleOverlayPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current) return;
    dragRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const hasAnyCrop = top > 0 || right > 0 || bottom > 0 || left > 0;

  let rangeValidationError = '';
  if (file && pageSelection === 'range') {
    if (!pageRange.trim()) {
      rangeValidationError = isAr ? 'أدخل نطاق الصفحات المطلوب قصها.' : 'Enter page range to crop.';
    } else {
      try {
        parsePageRange(pageRange, file.pageCount || numPages || 1, language);
      } catch (err: any) {
        rangeValidationError = err.message;
      }
    }
  }

  const handleCancel = () => {
    abortControllerRef.current?.abort();
  };

  const handleCropSubmit = async () => {
    if (!file) return;
    if (!hasAnyCrop) {
      setErrorMessage(
        isAr
          ? 'حدد هوامش قص أكبر من الصفر أو اسحب حدود منطقة القص في المعاينة.'
          : 'Set at least one crop margin greater than 0 or drag the crop box in the preview.'
      );
      return;
    }
    if (rangeValidationError) {
      setErrorMessage(rangeValidationError);
      return;
    }

    const memoryGuard = checkProcessingMemoryGuard([file], language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('crop-pdf', 'MemoryGuardExceeded');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 4, message: t('progress.processing') });
    trackToolStart('crop-pdf');
    const startTime = Date.now();

    try {
      const res = await cropPdfPages(
        file,
        {
          unit,
          top,
          right,
          bottom,
          left,
          pageSelection,
          pageRange,
          language: langCode,
        },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
        controller.signal
      );
      setResult(res);
      setStatus('success');
      trackToolSuccess('crop-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء قص المستند. ملفك وإعدادات القص ما زالت جاهزة.'
            : 'PDF cropping was cancelled. Your file and crop margins remain ready.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(err?.message || (isAr ? 'تعذر قص صفحات PDF.' : 'Failed to crop PDF pages.'));
      trackToolError('crop-pdf', err?.name || 'CropPdfError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    void cleanupPdfResources();
    setStatus('idle');
    setResult(null);
    setFile(null);
    setNumPages(0);
    setCurrentPage(1);
    setTop(0);
    setRight(0);
    setBottom(0);
    setLeft(0);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        originalFile={file?.file}
        onReset={handleReset}
        title={t('tool.crop.successTitle')}
        relatedToolPath="/compress-pdf"
        relatedToolName={t('tool.compress.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.crop.title')}
        onCancel={handleCancel}
      />
    );
  }

  const parseNumericInput = (raw: string): number => {
    const val = Number.parseFloat(raw);
    if (!Number.isFinite(val) || val < 0) return 0;
    return val;
  };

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
                ? 'تحميل مستند PDF تجريبي من 3 صفحات لاختبار قص الهوامش'
                : 'Load a 3-page sample PDF to test margin cropping'
            }
            helperText={
              isAr
                ? 'اختر ملف PDF واحداً لتحديد منطقة القص على الصفحة بالماوس أو القيم الدقيقة بالنقاط أو النسبة المئوية.'
                : 'Choose 1 PDF file to drag crop handles visually or enter exact margins in points (pt) or percent (%).'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* File header */}
          <div className="flex items-center justify-between p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {isAr
                    ? `${formatBytes(file.size)} · ${numPages} ${numPages === 1 ? 'صفحة' : 'صفحات'} · مقاس الصفحة ${pageDimensions.widthPt}×${pageDimensions.heightPt} pt`
                    : `${formatBytes(file.size)} · ${numPages} ${numPages === 1 ? 'page' : 'pages'} · Page ${pageDimensions.widthPt}×${pageDimensions.heightPt} pt`}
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

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Interactive Visual Crop Canvas */}
            <div className="lg:col-span-7 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A]">
                    {isAr ? 'معاينة القص التفاعلية' : 'Interactive Visual Crop Preview'}
                  </h3>
                  <p className="text-[11px] text-[#475569]">
                    {isAr
                      ? 'اسحب الحواف أو الزوايا الزرقاء لتحديد المنطقة المحفوظة'
                      : 'Drag any blue edge or corner handle to frame the kept area'}
                  </p>
                </div>

                {numPages > 1 && (
                  <div className="inline-flex items-center gap-1.5 bg-white border border-[#CBD5E1] rounded-lg px-2 py-1">
                    <button
                      type="button"
                      disabled={currentPage <= 1 || isRenderingPage}
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      aria-label={isAr ? 'الصفحة السابقة' : 'Previous page'}
                      className="p-1.5 rounded text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronLeft className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                    </button>
                    <span className="text-xs font-mono font-semibold text-[#0F172A] tabular-nums px-1">
                      {isAr ? `${currentPage} / ${numPages}` : `${currentPage} / ${numPages}`}
                    </span>
                    <button
                      type="button"
                      disabled={currentPage >= numPages || isRenderingPage}
                      onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
                      aria-label={isAr ? 'الصفحة التالية' : 'Next page'}
                      className="p-1.5 rounded text-[#0F172A] hover:bg-[#F1F5F9] disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
                    </button>
                  </div>
                )}
              </div>

              <div
                data-paper-surface="true"
                className="relative mx-auto max-w-full bg-white border border-[#CBD5E1] rounded-lg overflow-hidden shadow-xs"
              >
                <canvas ref={pageCanvasRef} className="w-full h-auto block" />
                <canvas
                  ref={overlayCanvasRef}
                  data-crop-overlay="true"
                  onPointerDown={handleOverlayPointerDown}
                  onPointerMove={handleOverlayPointerMove}
                  onPointerUp={handleOverlayPointerUp}
                  onPointerCancel={handleOverlayPointerUp}
                  className="absolute inset-0 w-full h-full block touch-none select-none cursor-crosshair"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-[#475569] font-mono tabular-nums pt-1">
                <span data-crop-dimensions="true">
                  {isAr
                    ? `المقاس الناتج المتوقع: ${previewCroppedDims.widthPt} × ${previewCroppedDims.heightPt} pt`
                    : `Target cropped size: ${previewCroppedDims.widthPt} × ${previewCroppedDims.heightPt} pt`}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setTop(0);
                    setRight(0);
                    setBottom(0);
                    setLeft(0);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-sans font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إعادة ضبط' : 'Reset'}</span>
                </button>
              </div>
            </div>

            {/* Numeric Margins, Unit & Page Range Controls */}
            <div className="lg:col-span-5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-5">
              <div>
                <span className="block text-xs font-semibold text-[#17243A] mb-1.5">
                  {isAr ? 'وحدة القياس' : 'Measurement Unit'}
                </span>
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label={isAr ? 'وحدة القياس' : 'Measurement Unit'}>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={unit === 'pt'}
                    onClick={() => handleUnitChange('pt')}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      unit === 'pt'
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56] shadow-xs'
                        : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#2563EB]/40'
                    }`}
                  >
                    {isAr ? 'نقاط PDF (pt)' : 'PDF Points (pt)'}
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={unit === 'percent'}
                    onClick={() => handleUnitChange('percent')}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer transition-all ${
                      unit === 'percent'
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56] shadow-xs'
                        : 'bg-white border-[#E2E8F0] text-[#475569] hover:border-[#2563EB]/40'
                    }`}
                  >
                    {isAr ? 'نسبة مئوية (%)' : 'Percentage (%)'}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="cropTopInput" className="block text-xs font-semibold text-[#17243A] mb-1">
                    {isAr ? `الهامش العلوي (${unit === 'pt' ? 'pt' : '%'})` : `Top (${unit === 'pt' ? 'pt' : '%'})`}
                  </label>
                  <input
                    id="cropTopInput"
                    type="number"
                    min={0}
                    step={unit === 'pt' ? 1 : 0.5}
                    value={top}
                    onChange={(e) => setTop(parseNumericInput(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cropBottomInput" className="block text-xs font-semibold text-[#17243A] mb-1">
                    {isAr ? `الهامش السفلي (${unit === 'pt' ? 'pt' : '%'})` : `Bottom (${unit === 'pt' ? 'pt' : '%'})`}
                  </label>
                  <input
                    id="cropBottomInput"
                    type="number"
                    min={0}
                    step={unit === 'pt' ? 1 : 0.5}
                    value={bottom}
                    onChange={(e) => setBottom(parseNumericInput(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cropLeftInput" className="block text-xs font-semibold text-[#17243A] mb-1">
                    {isAr ? `الهامش الأيسر (${unit === 'pt' ? 'pt' : '%'})` : `Left (${unit === 'pt' ? 'pt' : '%'})`}
                  </label>
                  <input
                    id="cropLeftInput"
                    type="number"
                    min={0}
                    step={unit === 'pt' ? 1 : 0.5}
                    value={left}
                    onChange={(e) => setLeft(parseNumericInput(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="cropRightInput" className="block text-xs font-semibold text-[#17243A] mb-1">
                    {isAr ? `الهامش الأيمن (${unit === 'pt' ? 'pt' : '%'})` : `Right (${unit === 'pt' ? 'pt' : '%'})`}
                  </label>
                  <input
                    id="cropRightInput"
                    type="number"
                    min={0}
                    step={unit === 'pt' ? 1 : 0.5}
                    value={right}
                    onChange={(e) => setRight(parseNumericInput(e.target.value))}
                    className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                  />
                </div>
              </div>

              <QuickPresetBar
                className="!p-3 !bg-white"
                title={isAr ? 'إعدادات قص سريعة:' : '1-Click Crop Presets:'}
                presets={[
                  {
                    id: 'crop-trim-24',
                    label: isAr ? 'قص هوامش 24pt' : 'Trim Margins 24pt',
                    active: unit === 'pt' && top === 24 && right === 24 && bottom === 24 && left === 24,
                    onSelect: () => {
                      setUnit('pt');
                      setTop(24);
                      setRight(24);
                      setBottom(24);
                      setLeft(24);
                    },
                  },
                  {
                    id: 'crop-header-footer',
                    label: isAr ? 'إزالة الرأس والتذييل (48pt)' : 'Cut Header/Footer 48pt',
                    active: unit === 'pt' && top === 48 && right === 0 && bottom === 48 && left === 0,
                    onSelect: () => {
                      setUnit('pt');
                      setTop(48);
                      setRight(0);
                      setBottom(48);
                      setLeft(0);
                    },
                  },
                  {
                    id: 'crop-inset-10',
                    label: isAr ? 'تقليص 10%' : '10% Inset',
                    active: unit === 'percent' && top === 10 && right === 10 && bottom === 10 && left === 10,
                    onSelect: () => {
                      setUnit('percent');
                      setTop(10);
                      setRight(10);
                      setBottom(10);
                      setLeft(10);
                    },
                  },
                ]}
              />

              {/* Page Scope */}
              <div className="space-y-2.5">
                <span className="block text-xs font-semibold text-[#17243A]">
                  {isAr ? 'نطاق الصفحات المطلوب قصها' : 'Apply Crop To'}
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPageSelection('all')}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      pageSelection === 'all'
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56] shadow-xs'
                        : 'bg-white border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {isAr ? `كل الصفحات (${numPages})` : `All Pages (${numPages})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPageSelection('range')}
                    className={`min-h-[42px] px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
                      pageSelection === 'range'
                        ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56] shadow-xs'
                        : 'bg-white border-[#E2E8F0] text-[#475569]'
                    }`}
                  >
                    {isAr ? 'نطاق محدد' : 'Specific Pages'}
                  </button>
                </div>

                {pageSelection === 'range' && (
                  <div>
                    <label htmlFor="cropPageRangeInput" className="sr-only">
                      {isAr ? 'أرقام الصفحات' : 'Page range'}
                    </label>
                    <input
                      id="cropPageRangeInput"
                      type="text"
                      value={pageRange}
                      onChange={(e) => setPageRange(e.target.value)}
                      placeholder={isAr ? 'مثال: 1, 3-5' : 'e.g. 1, 3-5'}
                      className="w-full min-h-[42px] px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-sm font-mono text-[#0F172A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                    />
                    {rangeValidationError && (
                      <p className="text-xs text-red-700 font-semibold mt-1">{rangeValidationError}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <ToolErrorBanner message={errorMessage} />

          <ToolActionBar
            statusNote={
              hasAnyCrop
                ? isAr
                  ? `قص (${top}, ${right}, ${bottom}, ${left}) ${unit === 'pt' ? 'نقطة' : '%'} · ${
                      pageSelection === 'all' ? 'جميع الصفحات' : pageRange
                    }`
                  : `Crop T:${top} R:${right} B:${bottom} L:${left} ${unit} · ${
                      pageSelection === 'all' ? 'All pages' : pageRange
                    }`
                : isAr
                  ? 'اسحب حدود المعاينة أو أدخل القيم أعلاه'
                  : 'Drag preview handles or enter margins above'
            }
          >
            <button
              type="button"
              disabled={!hasAnyCrop || Boolean(rangeValidationError)}
              onClick={handleCropSubmit}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <Crop className="w-4 h-4" />
              <span>{t('tool.crop.button')}</span>
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
