import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eraser,
  FileSignature,
  FileText,
  Hand,
  PenTool,
  Plus,
  Trash2,
  Type as TypeIcon,
  Upload as UploadIcon,
} from 'lucide-react';
import { ProcessingFile, ProcessingResult, SignaturePlacement } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { AutoDownloadToggle } from '../AutoDownloadToggle';
import { signPdfDocument } from '../../lib/signPdf';
import { formatBytes, readFileAsArrayBuffer } from '../../lib/fileHelpers';
import { validateSelectedFiles } from '../../lib/fileValidation';
import {
  openUnencryptedPdfJsDocument,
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

type SignatureMode = 'draw' | 'type' | 'upload';
type TypedFontStyle = 'serif' | 'script' | 'sans';

interface ActiveDragState {
  id: string;
  mode: 'move' | 'resize';
  offsetX: number;
  offsetY: number;
}

const INK_COLORS = [
  { id: 'slate', hex: '#0F172A', labelEn: 'Ink Black', labelAr: 'أسود داكن', dotClass: 'bg-[#0F172A]' },
  { id: 'blue', hex: '#1D4ED8', labelEn: 'Royal Blue', labelAr: 'أزرق رسمي', dotClass: 'bg-[#1D4ED8]' },
  { id: 'emerald', hex: '#047857', labelEn: 'Deep Green', labelAr: 'أخضر داكن', dotClass: 'bg-[#047857]' },
];

export const SignPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);

  // Signature creation state
  const [mode, setMode] = useState<SignatureMode>('draw');
  const [inkColor, setInkColor] = useState<string>('#0F172A');
  const [typedText, setTypedText] = useState<string>('');
  const [typedFont, setTypedFont] = useState<TypedFontStyle>('serif');
  const [signatureDataUrl, setSignatureDataUrl] = useState<string | null>(null);
  const [signatureAspect, setSignatureAspect] = useState<number>(2.8);

  // Placements across all pages & touch interaction mode
  const [placements, setPlacements] = useState<SignaturePlacement[]>([]);
  const [selectedPlacementId, setSelectedPlacementId] = useState<string | null>(null);
  const [overlayInteractionMode, setOverlayInteractionMode] = useState<'place' | 'scroll'>('place');

  // Processing state
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 100, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Refs
  const pdfDocRef = useRef<any>(null);
  const pdfCleanupRef = useRef<(() => Promise<void>) | null>(null);
  const pageCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawPadRef = useRef<HTMLCanvasElement | null>(null);
  const signatureImgRef = useRef<HTMLImageElement | null>(null);
  const isDrawingPadRef = useRef<boolean>(false);
  const hasDrawnStrokeRef = useRef<boolean>(false);
  const dragStateRef = useRef<ActiveDragState | null>(null);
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

  // Keep a decoded HTMLImageElement synced with signatureDataUrl for crisp overlay drawing
  useEffect(() => {
    if (!signatureDataUrl) {
      signatureImgRef.current = null;
      return;
    }
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      signatureImgRef.current = img;
      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
        setSignatureAspect(img.naturalWidth / img.naturalHeight);
      }
      redrawOverlay();
    };
    img.src = signatureDataUrl;
    return () => {
      cancelled = true;
    };
  }, [signatureDataUrl]);

  // Generate typed signature PNG cleanly in offscreen canvas (supports Arabic RTL & Noto Sans Arabic)
  useEffect(() => {
    if (mode !== 'type') return;
    const trimmed = typedText.trim();
    if (!trimmed) {
      setSignatureDataUrl(null);
      return;
    }

    let cancelled = false;
    const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(
      trimmed
    );

    const drawTypedSignature = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      canvas.width = 560;
      canvas.height = 170;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let fontPrefix = '';
      let fontFamily = '';
      if (hasArabic) {
        // Never apply italic oblique synthesis to Arabic script; use Noto Sans Arabic + crisp weights
        fontPrefix = typedFont === 'sans' ? '700 ' : typedFont === 'script' ? '500 ' : '600 ';
        fontFamily =
          typedFont === 'serif'
            ? '"Noto Sans Arabic", "Amiri", "Traditional Arabic", Georgia, serif'
            : typedFont === 'script'
              ? '"Noto Sans Arabic", "Segoe UI", Tahoma, sans-serif'
              : '"Noto Sans Arabic", system-ui, -apple-system, sans-serif';
      } else {
        fontFamily =
          typedFont === 'script'
            ? '"Brush Script MT", "Segoe Script", Georgia, serif'
            : typedFont === 'serif'
              ? 'italic Georgia, "Times New Roman", serif'
              : 'bold system-ui, -apple-system, sans-serif';
      }

      ctx.fillStyle = inkColor;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      if ('direction' in ctx) {
        ctx.direction = hasArabic ? 'rtl' : 'ltr';
      }

      let fontSize = hasArabic ? 50 : 54;
      ctx.font = `${fontPrefix}${fontSize}px ${fontFamily}`;
      while (ctx.measureText(trimmed).width > 490 && fontSize > 22) {
        fontSize -= 4;
        ctx.font = `${fontPrefix}${fontSize}px ${fontFamily}`;
      }

      ctx.fillText(trimmed, canvas.width / 2, canvas.height / 2);
      const pngUrl = canvas.toDataURL('image/png');
      if (!cancelled) {
        setSignatureDataUrl(pngUrl);
      }
    };

    drawTypedSignature();

    if (hasArabic && typeof document !== 'undefined' && document.fonts?.load) {
      void Promise.allSettled([
        document.fonts.load('500 48px "Noto Sans Arabic"', trimmed),
        document.fonts.load('700 48px "Noto Sans Arabic"', trimmed),
      ]).then(() => {
        drawTypedSignature();
      });
    }

    return () => {
      cancelled = true;
    };
  }, [mode, typedText, typedFont, inkColor]);

  // Draw overlay placements on top of active page canvas
  const redrawOverlay = useCallback(() => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, overlay.width, overlay.height);
    const activePlacements = placements.filter((p) => p.pageNumber === currentPage);
    if (activePlacements.length === 0) return;

    const sigImg = signatureImgRef.current;

    for (const p of activePlacements) {
      const x = p.xRatio * overlay.width;
      const y = p.yRatio * overlay.height;
      const w = p.widthRatio * overlay.width;
      const h = p.heightRatio * overlay.height;
      const isSelected = p.id === selectedPlacementId;

      ctx.save();
      ctx.fillStyle = isSelected ? 'rgba(37, 99, 235, 0.08)' : 'rgba(37, 99, 235, 0.04)';
      ctx.fillRect(x, y, w, h);

      if (sigImg && sigImg.complete && sigImg.naturalWidth > 0) {
        ctx.drawImage(sigImg, x, y, w, h);
      }

      ctx.strokeStyle = isSelected ? '#1D4ED8' : '#2563EB';
      ctx.lineWidth = isSelected ? 2 : 1.5;
      ctx.setLineDash([5, 3]);
      ctx.strokeRect(x, y, w, h);
      ctx.setLineDash([]);

      // Resize handle on bottom-right corner (large enough for mobile touch visibility)
      const handleSize = Math.max(14, Math.min(20, Math.round(overlay.width * 0.024)));
      ctx.fillStyle = '#2563EB';
      ctx.fillRect(x + w - handleSize / 2, y + h - handleSize / 2, handleSize, handleSize);
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.75;
      ctx.strokeRect(x + w - handleSize / 2, y + h - handleSize / 2, handleSize, handleSize);
      ctx.restore();
    }
  }, [placements, currentPage, selectedPlacementId]);

  useEffect(() => {
    redrawOverlay();
  }, [redrawOverlay]);

  // Render active PDF page to pageCanvasRef
  useEffect(() => {
    if (!file || !pdfDocRef.current || numPages < 1) return;
    let cancelled = false;
    setIsRenderingPage(true);

    (async () => {
      try {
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
        redrawOverlay();
      } catch (err) {
        if (!cancelled) {
          setErrorMessage(
            err instanceof Error
              ? err.message
              : isAr
                ? 'تعذر عرض صفحة PDF.'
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
  }, [file, currentPage, numPages, isAr, redrawOverlay]);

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
      setPlacements([]);
      setSelectedPlacementId(null);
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
            ? 'تعذر فتح مستند PDF. تأكد أنه غير محمي بكلمة مرور.'
            : 'Unable to open PDF. Please ensure the file is valid and not password-protected.'
      );
    }
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        void handleFileSelected(dropped);
      },
      isAr ? 'توقيع PDF' : 'Sign PDF',
      canAcceptDrop
    );
  }, [registerDropHandler, status, isAr]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('sign-pdf');
    try {
      const sample = await createSamplePdf('Service Agreement', 2);
      await handleFileSelected([sample]);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر إنشاء مستند العينة.'
            : 'Failed to create sample PDF.'
      );
    }
  };

  // --- Draw Canvas Handlers ---
  const exportCroppedPadToPng = useCallback(() => {
    const pad = drawPadRef.current;
    if (!pad) return;
    const ctx = pad.getContext('2d');
    if (!ctx) return;

    const { width, height } = pad;
    const imgData = ctx.getImageData(0, 0, width, height);
    const data = imgData.data;

    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        const alpha = data[(y * width + x) * 4 + 3];
        if (alpha > 8) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
        }
      }
    }

    if (maxX < minX || maxY < minY) {
      setSignatureDataUrl(null);
      return;
    }

    const padPx = 8;
    const cropX = Math.max(0, minX - padPx);
    const cropY = Math.max(0, minY - padPx);
    const cropW = Math.min(width - cropX, maxX - minX + 1 + padPx * 2);
    const cropH = Math.min(height - cropY, maxY - minY + 1 + padPx * 2);

    const outCanvas = document.createElement('canvas');
    outCanvas.width = Math.max(1, cropW);
    outCanvas.height = Math.max(1, cropH);
    const outCtx = outCanvas.getContext('2d');
    if (!outCtx) return;

    outCtx.drawImage(pad, cropX, cropY, cropW, cropH, 0, 0, cropW, cropH);
    setSignatureDataUrl(outCanvas.toDataURL('image/png'));
  }, []);

  const getPadCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pad = drawPadRef.current;
    if (!pad) return { x: 0, y: 0 };
    const rect = pad.getBoundingClientRect();
    const scaleX = pad.width / Math.max(1, rect.width);
    const scaleY = pad.height / Math.max(1, rect.height);
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  };

  const handlePadPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pad = drawPadRef.current;
    if (!pad) return;
    const ctx = pad.getContext('2d');
    if (!ctx) return;

    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingPadRef.current = true;
    hasDrawnStrokeRef.current = true;
    const { x, y } = getPadCoords(e);

    ctx.strokeStyle = inkColor;
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const handlePadPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingPadRef.current) return;
    const pad = drawPadRef.current;
    if (!pad) return;
    const ctx = pad.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPadCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const handlePadPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingPadRef.current) return;
    isDrawingPadRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (hasDrawnStrokeRef.current) {
      exportCroppedPadToPng();
    }
  };

  const handleClearDrawPad = () => {
    const pad = drawPadRef.current;
    if (pad) {
      const ctx = pad.getContext('2d');
      ctx?.clearRect(0, 0, pad.width, pad.height);
    }
    hasDrawnStrokeRef.current = false;
    if (mode === 'draw') {
      setSignatureDataUrl(null);
    }
  };

  // --- Upload Signature Image Handler ---
  const handleSignatureImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setErrorMessage(null);

    const validation = await validateSelectedFiles(files, {
      accept: 'image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp',
      multiple: false,
      language,
    });
    if (validation.validFiles.length === 0) {
      if (validation.errorMessage) setErrorMessage(validation.errorMessage);
      return;
    }

    const imgFile = validation.validFiles[0];
    const objUrl = URL.createObjectURL(imgFile);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not decode signature image.'));
        el.src = objUrl;
      });
      const maxEdge = 700;
      const scale = Math.min(1, maxEdge / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.max(1, Math.round(img.naturalWidth * scale));
      const h = Math.max(1, Math.round(img.naturalHeight * scale));
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, w, h);
      setSignatureDataUrl(c.toDataURL('image/png'));
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر قراءة صورة التوقيع.'
            : 'Unable to process uploaded signature image.'
      );
    } finally {
      URL.revokeObjectURL(objUrl);
      e.target.value = '';
    }
  };

  // --- Interactive PDF Overlay Drag & Place Handlers ---
  const createCenteredPlacement = (centerXRatio: number, centerYRatio: number): SignaturePlacement => {
    const overlay = overlayCanvasRef.current;
    const canvasAspect =
      overlay && overlay.height > 0 ? overlay.width / overlay.height : 0.77;
    const widthRatio = 0.28;
    const heightRatio = Math.min(
      0.28,
      Math.max(0.055, (widthRatio * canvasAspect) / Math.max(0.5, signatureAspect))
    );
    const clampedX = Math.max(0.01, Math.min(1 - widthRatio - 0.01, centerXRatio - widthRatio / 2));
    const clampedY = Math.max(0.01, Math.min(1 - heightRatio - 0.01, centerYRatio - heightRatio / 2));

    return {
      id: `sig-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      pageNumber: currentPage,
      xRatio: clampedX,
      yRatio: clampedY,
      widthRatio,
      heightRatio,
    };
  };

  const getNormalizedOverlayPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return { nx: 0.5, ny: 0.5 };
    const rect = overlay.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    return { nx, ny };
  };

  const handleOverlayPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (overlayInteractionMode === 'scroll') return;
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);

    const { nx, ny } = getNormalizedOverlayPoint(e);
    const pagePlacements = placements.filter((p) => p.pageNumber === currentPage);

    // 1) Check bottom-right resize handle first (wider target on touch screens)
    const isTouchPointer = e.pointerType === 'touch' || e.pointerType === 'pen';
    const handleThresholdX = isTouchPointer ? 0.08 : 0.04;
    const handleThresholdY = isTouchPointer ? 0.08 : 0.04;
    for (let i = pagePlacements.length - 1; i >= 0; i -= 1) {
      const p = pagePlacements[i];
      const hx = p.xRatio + p.widthRatio;
      const hy = p.yRatio + p.heightRatio;
      if (Math.abs(nx - hx) <= handleThresholdX && Math.abs(ny - hy) <= handleThresholdY) {
        setSelectedPlacementId(p.id);
        dragStateRef.current = {
          id: p.id,
          mode: 'resize',
          offsetX: 0,
          offsetY: 0,
        };
        return;
      }
    }

    // 2) Check body hit for moving existing box
    for (let i = pagePlacements.length - 1; i >= 0; i -= 1) {
      const p = pagePlacements[i];
      if (
        nx >= p.xRatio &&
        nx <= p.xRatio + p.widthRatio &&
        ny >= p.yRatio &&
        ny <= p.yRatio + p.heightRatio
      ) {
        setSelectedPlacementId(p.id);
        dragStateRef.current = {
          id: p.id,
          mode: 'move',
          offsetX: nx - p.xRatio,
          offsetY: ny - p.yRatio,
        };
        return;
      }
    }

    // 3) Empty area click -> place new signature at cursor and allow immediate drag positioning
    if (!signatureDataUrl) {
      setErrorMessage(
        isAr
          ? 'يرجى رسم أو كتابة أو رفع توقيعك أولاً قبل وضعه على الصفحة.'
          : 'Please draw, type, or upload a signature first before placing it on a page.'
      );
      return;
    }

    setErrorMessage(null);
    const next = createCenteredPlacement(nx, ny);
    setPlacements((prev) => [...prev, next]);
    setSelectedPlacementId(next.id);
    dragStateRef.current = {
      id: next.id,
      mode: 'move',
      offsetX: next.widthRatio / 2,
      offsetY: next.heightRatio / 2,
    };
  };

  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const { nx, ny } = getNormalizedOverlayPoint(e);

    setPlacements((prev) =>
      prev.map((item) => {
        if (item.id !== drag.id) return item;
        if (drag.mode === 'move') {
          const newX = Math.max(0.01, Math.min(1 - item.widthRatio - 0.01, nx - drag.offsetX));
          const newY = Math.max(0.01, Math.min(1 - item.heightRatio - 0.01, ny - drag.offsetY));
          return { ...item, xRatio: newX, yRatio: newY };
        }
        const newW = Math.max(0.08, Math.min(1 - item.xRatio - 0.01, nx - item.xRatio));
        const newH = Math.max(0.04, Math.min(1 - item.yRatio - 0.01, ny - item.yRatio));
        return { ...item, widthRatio: newW, heightRatio: newH };
      })
    );
  };

  const handleOverlayPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const handlePlaceCenteredOnCurrentPage = () => {
    if (!signatureDataUrl) {
      setErrorMessage(
        isAr
          ? 'يرجى إنشاء التوقيع أولاً بالرسم أو الكتابة أو رفع صورة.'
          : 'Create a signature via Draw, Type, or Upload before placing it on this page.'
      );
      return;
    }
    setErrorMessage(null);
    const next = createCenteredPlacement(0.55, 0.72);
    setPlacements((prev) => [...prev, next]);
    setSelectedPlacementId(next.id);
  };

  const placementsByPage = useMemo(() => {
    const map = new Map<number, number>();
    for (const p of placements) {
      map.set(p.pageNumber, (map.get(p.pageNumber) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [placements]);

  const handleCancelProcessing = () => {
    abortControllerRef.current?.abort();
    setStatus('idle');
    setErrorMessage(
      isAr ? 'تم إلغاء التوقيع وإيقاف العامل فوراً.' : 'Signing cancelled cleanly.'
    );
  };

  const handleSavePdf = async () => {
    if (!file || !signatureDataUrl || placements.length === 0) return;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 5, total: 100, message: t('progress.processing') });
    trackToolStart('sign-pdf');
    const startTime = Date.now();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await signPdfDocument(
        file,
        {
          signatureDataUrl,
          placements,
          language: langCode,
        },
        {
          signal: controller.signal,
          onProgress: (curr, tot, msg) => {
            setProgress({ current: curr, total: tot, message: msg });
          },
        }
      );

      setResult(res);
      setStatus('success');
      trackToolSuccess('sign-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err) {
      if (controller.signal.aborted || (err instanceof Error && err.name === 'AbortError')) {
        setStatus('idle');
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : isAr
            ? 'فشل حفظ مستند PDF الموقّع.'
            : 'Failed to save signed PDF.';
      setStatus('error');
      setErrorMessage(message);
      trackToolError('sign-pdf', err instanceof Error ? err.name : 'SignPdfError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    void cleanupPdfResources();
    setStatus('idle');
    setResult(null);
    setFile(null);
    setNumPages(0);
    setCurrentPage(1);
    setPlacements([]);
    setSelectedPlacementId(null);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        onReset={handleReset}
        title={isAr ? 'تم توقيع ملف PDF بنجاح!' : 'Signed PDF Ready for Download!'}
        relatedToolPath="/protect-pdf"
        relatedToolName={isAr ? 'حماية PDF بكلمة مرور' : 'Protect PDF'}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={isAr ? 'توقيع PDF داخل المتصفح' : 'Signing PDF Locally'}
        onCancel={handleCancelProcessing}
      />
    );
  }

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-6">
      {/* Explicit Visual Signature Legal/Technical Notice */}
      <div
        data-visual-signature-notice="true"
        className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-xs sm:text-sm text-amber-950"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <div className="font-bold">
            {isAr
              ? 'ملاحظة: هذا توقيع صورة وليس توقيعاً رقمياً معتمداً (PKI)'
              : 'Notice: Visual Image Signature Only — Not a Certified Digital Signature (PKI)'}
          </div>
          <p className="leading-relaxed text-xs">
            {isAr
              ? 'تُدرِج هذه الأداة صورة توقيعك بصرّياً فوق صفحات ملف PDF محلياً في متصفحك دون شهادة تشفير أو ختم مصادقة إلكترونية معتمد (CA / X.509).'
              : 'This tool embeds your drawn, typed, or uploaded signature visually as a graphic layer onto PDF pages inside your browser without an X.509 certificate authority signature.'}
          </p>
        </div>
      </div>

      {!file ? (
        <div className="space-y-4">
          <DropZone
            accept=".pdf,application/pdf"
            multiple={false}
            onFilesSelected={(files) => {
              void handleFileSelected(files);
            }}
            onSampleRequested={handleLoadSample}
            sampleLabel={
              isAr
                ? 'تحميل عقد عينة من صفحتين لتجربة التوقيع'
                : 'Load 2-page sample agreement PDF to test signing'
            }
          />
          {errorMessage && <ToolErrorBanner message={errorMessage} />}
        </div>
      ) : (
        <div className="space-y-6">
          {/* File Header */}
          <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-purple-100 text-[#7C3AED] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#0F172A] truncate">{file.name}</div>
                <div className="text-xs text-[#64748B] font-mono tabular-nums">
                  {formatBytes(file.size)} · {numPages} {isAr ? 'صفحات' : 'pages'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 min-h-[36px] rounded-lg border border-[#CBD5E1] text-xs font-semibold text-[#475569] hover:text-[#0F172A] hover:bg-white cursor-pointer"
            >
              {isAr ? 'تغيير الملف' : 'Change File'}
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Signature Builder */}
            <div className="lg:col-span-5 space-y-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <FileSignature className="w-4 h-4 text-[#7C3AED]" />
                  <span>{isAr ? '1. أنشئ توقيعك' : '1. Create Signature'}</span>
                </h2>
                <div className="flex items-center gap-1.5">
                  {INK_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setInkColor(c.hex)}
                      aria-label={isAr ? c.labelAr : c.labelEn}
                      className={`w-6 h-6 rounded-full ${c.dotClass} border-2 cursor-pointer transition-transform ${
                        inkColor === c.hex
                          ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30 scale-110'
                          : 'border-white'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Tabs: Draw / Type / Upload */}
              <div
                role="tablist"
                aria-label={isAr ? 'طريقة إنشاء التوقيع' : 'Signature input mode'}
                className="grid grid-cols-3 gap-1.5 p-1 bg-white rounded-xl border border-[#E2E8F0]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'draw'}
                  onClick={() => setMode('draw')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'draw'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>{isAr ? 'رسم' : 'Draw'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'type'}
                  onClick={() => setMode('type')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'type'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <TypeIcon className="w-3.5 h-3.5" />
                  <span>{isAr ? 'كتابة' : 'Type'}</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'upload'}
                  onClick={() => setMode('upload')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                    mode === 'upload'
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <UploadIcon className="w-3.5 h-3.5" />
                  <span>{isAr ? 'رفع صورة' : 'Upload'}</span>
                </button>
              </div>

              {/* Tab Panel: Draw */}
              {mode === 'draw' && (
                <div className="space-y-2.5">
                  <canvas
                    ref={drawPadRef}
                    data-sign-pad="true"
                    width={460}
                    height={150}
                    onPointerDown={handlePadPointerDown}
                    onPointerMove={handlePadPointerMove}
                    onPointerUp={handlePadPointerUp}
                    onPointerCancel={handlePadPointerUp}
                    className="w-full h-36 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-white cursor-crosshair touch-none select-none"
                  />
                  <div className="flex items-center justify-between text-[11px] text-[#64748B]">
                    <span>
                      {isAr ? 'ارسم توقيعك بالماوس أو الإصبع أعلاه' : 'Draw your signature smoothly above'}
                    </span>
                    <button
                      type="button"
                      onClick={handleClearDrawPad}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#475569] hover:text-red-600 cursor-pointer"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      <span>{isAr ? 'مسح اللوحة' : 'Clear'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Tab Panel: Type */}
              {mode === 'type' && (
                <div className="space-y-3">
                  <div>
                    <label
                      htmlFor="signTypedText"
                      className="block text-xs font-semibold text-[#0F172A] mb-1"
                    >
                      {isAr ? 'اكتب اسمك للتوقيع' : 'Type Full Name or Initials'}
                    </label>
                    <input
                      id="signTypedText"
                      type="text"
                      dir="auto"
                      value={typedText}
                      onChange={(e) => setTypedText(e.target.value)}
                      placeholder={isAr ? 'مثال: سارة المنصور' : 'e.g. Jordan Taylor'}
                      className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { id: 'serif', labelEn: 'Serif', labelAr: 'كلاسيكي' },
                        { id: 'script', labelEn: 'Script', labelAr: 'يدوي' },
                        { id: 'sans', labelEn: 'Clean', labelAr: 'بسيط' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setTypedFont(f.id)}
                        className={`py-1.5 px-2 rounded-lg border text-xs font-semibold cursor-pointer ${
                          typedFont === f.id
                            ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
                            : 'border-[#E2E8F0] bg-white text-[#475569]'
                        }`}
                      >
                        {isAr ? f.labelAr : f.labelEn}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab Panel: Upload */}
              {mode === 'upload' && (
                <div className="space-y-2.5">
                  <label
                    htmlFor="signImageUploadInput"
                    className="block p-4 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-white text-center cursor-pointer hover:border-[#2563EB] transition-colors"
                  >
                    <UploadIcon className="w-5 h-5 text-[#2563EB] mx-auto mb-1.5" />
                    <span className="block text-xs font-bold text-[#0F172A]">
                      {isAr
                        ? 'اختر صورة توقيع PNG أو JPG أو WebP'
                        : 'Choose Signature Image (PNG, JPG, WebP)'}
                    </span>
                    <span className="block text-[11px] text-[#64748B] mt-0.5">
                      {isAr ? 'تُعالج الصورة محلياً فقط' : 'Processed strictly in browser RAM'}
                    </span>
                  </label>
                  <input
                    id="signImageUploadInput"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                    onChange={handleSignatureImageUpload}
                    className="sr-only"
                  />
                </div>
              )}

              {/* Active Signature Preview */}
              {signatureDataUrl && (
                <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-semibold text-[#475569]">
                    <span>{isAr ? 'معاينة التوقيع النشط' : 'Active Signature Preview'}</span>
                    <button
                      type="button"
                      onClick={handlePlaceCenteredOnCurrentPage}
                      className="inline-flex items-center gap-1 text-[#2563EB] hover:underline font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isAr ? 'إدراج في الصفحة' : 'Place on Page'}
                      </span>
                    </button>
                  </div>
                  <div
                    data-paper-surface="true"
                    className="p-2 rounded-lg bg-[#F8FAFC] border border-dashed border-[#CBD5E1] flex items-center justify-center min-h-[64px]"
                  >
                    <img
                      src={signatureDataUrl}
                      alt={isAr ? 'معاينة التوقيع' : 'Signature preview'}
                      className="max-h-14 max-w-full object-contain"
                    />
                  </div>
                </div>
              )}

              {/* Placed Badges Summary */}
              {placementsByPage.length > 0 && (
                <div className="p-3 rounded-xl bg-white border border-[#E2E8F0] space-y-2">
                  <div className="text-xs font-bold text-[#0F172A]">
                    {isAr
                      ? `التوقيعات الموضوعة (${placements.length})`
                      : `Placed Signatures (${placements.length})`}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {placementsByPage.map(([pg, count]) => (
                      <div
                        key={pg}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                          pg === currentPage
                            ? 'bg-[#EFF6FF] border-[#2563EB]/40 text-[#1D4ED8]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setCurrentPage(pg)}
                          className="cursor-pointer font-mono tabular-nums"
                        >
                          {isAr ? `ص.${pg} (${count})` : `P.${pg} (${count})`}
                        </button>
                        <button
                          type="button"
                          aria-label={
                            isAr ? `إزالة التوقيع من صفحة ${pg}` : `Remove placements on page ${pg}`
                          }
                          onClick={() =>
                            setPlacements((prev) => prev.filter((item) => item.pageNumber !== pg))
                          }
                          className="text-[#64748B] hover:text-red-600 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <QuickPresetBar
                className="!p-3 !bg-white"
                presets={[
                  {
                    id: 'sign-blue-serif',
                    label: isAr ? 'حبر أزرق · نص كلاسيكي' : 'Royal Blue · Formal Serif',
                    active: mode === 'type' && inkColor === '#1D4ED8' && typedFont === 'serif',
                    onSelect: () => {
                      setInkColor('#1D4ED8');
                      setMode('type');
                      setTypedFont('serif');
                      if (!typedText.trim()) {
                        setTypedText(isAr ? 'سارة المنصور' : 'Jordan Taylor');
                      }
                    },
                  },
                  {
                    id: 'sign-place-bottom-right',
                    label: isAr ? 'وضع أسفل اليمين' : 'Place Bottom Right',
                    onSelect: () => {
                      if (!signatureDataUrl) {
                        setInkColor('#0F172A');
                        setMode('type');
                        setTypedFont('script');
                        if (!typedText.trim()) {
                          setTypedText(isAr ? 'توقيع معتمد' : 'Signed');
                        }
                        return;
                      }
                      const next = createCenteredPlacement(0.76, 0.84);
                      setPlacements((prev) => [...prev, next]);
                      setSelectedPlacementId(next.id);
                    },
                  },
                  {
                    id: 'sign-clear-placements',
                    label: isAr ? 'مسح مواضع التوقيع' : 'Clear Placed Stamps',
                    disabled: placements.length === 0,
                    onSelect: () => {
                      setPlacements([]);
                      setSelectedPlacementId(null);
                    },
                  },
                ]}
              />

              {errorMessage && <ToolErrorBanner message={errorMessage} />}

              <AutoDownloadToggle className="w-full justify-center" />

              <div
                data-tool-action-bar="true"
                className="max-md:sticky max-md:bottom-0 max-md:z-30 max-md:bg-white/95 max-md:backdrop-blur-md max-md:border-t max-md:border-[#E2E8F0] max-md:-mx-2 max-md:px-2 max-md:py-1.5 max-md:rounded-b-xl max-md:shadow-[0_-6px_18px_rgba(15,23,42,0.08)]"
              >
                <button
                  id="signSavePdfBtn"
                  type="button"
                  disabled={!signatureDataUrl || placements.length === 0}
                  onClick={handleSavePdf}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <FileSignature className="w-4 h-4" />
                  <span>
                    {isAr ? 'حفظ وتحميل PDF الموقّع' : 'Save & Download Signed PDF'}
                  </span>
                </button>
              </div>
            </div>

            {/* Right Column: Interactive Page Canvas Viewer */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-2.5">
                <div className="text-xs font-semibold text-[#0F172A]">
                  {isAr
                    ? '2. انقر واسحب على الصفحة لوضع التوقيع وتحريكه'
                    : '2. Click or drag on the page below to place & move your signature'}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={isAr ? 'الصفحة السابقة' : 'Previous page'}
                    disabled={currentPage <= 1 || isRenderingPage}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                  </button>
                  <span className="text-xs font-mono font-semibold text-[#0F172A] tabular-nums min-w-[90px] text-center">
                    {isAr
                      ? `صفحة ${currentPage} من ${numPages}`
                      : `Page ${currentPage} of ${numPages}`}
                  </span>
                  <button
                    type="button"
                    aria-label={isAr ? 'الصفحة التالية' : 'Next page'}
                    disabled={currentPage >= numPages || isRenderingPage}
                    onClick={() => setCurrentPage((p) => Math.min(numPages, p + 1))}
                    className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#CBD5E1] bg-white text-[#0F172A] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>

              {/* Mobile / Touch Interaction Mode Switcher: Place Signature vs Scroll Page */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2">
                <span className="text-[#475569] flex items-center gap-1.5">
                  <Hand className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>
                    {overlayInteractionMode === 'place'
                      ? isAr
                        ? 'وضع السحب وتثبيت التوقيع (لمس الصفحة لا يمرّر الشاشة)'
                        : 'Place/Drag mode active (touch moves signature cleanly)'
                      : isAr
                        ? 'وضع تمرير الصفحة (مرّر المستند بإصبعك بحرية)'
                        : 'Scroll mode active (swipe freely across page)'}
                  </span>
                </span>
                <div
                  role="group"
                  aria-label={isAr ? 'وضع اللمس فوق الصفحة' : 'Touch interaction mode'}
                  className="inline-flex items-center p-0.5 bg-white border border-[#E2E8F0] rounded-lg"
                >
                  <button
                    type="button"
                    data-sign-touch-mode="place"
                    onClick={() => setOverlayInteractionMode('place')}
                    aria-pressed={overlayInteractionMode === 'place'}
                    className={`px-3 min-h-[38px] inline-flex items-center rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      overlayInteractionMode === 'place'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isAr ? 'وضع وتحريك' : 'Place / Drag'}
                  </button>
                  <button
                    type="button"
                    data-sign-touch-mode="scroll"
                    onClick={() => setOverlayInteractionMode('scroll')}
                    aria-pressed={overlayInteractionMode === 'scroll'}
                    className={`px-3 min-h-[38px] inline-flex items-center rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      overlayInteractionMode === 'scroll'
                        ? 'bg-[#0F172A] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isAr ? 'تمرير الصفحة' : 'Scroll Page'}
                  </button>
                </div>
              </div>

              <div className="p-3 sm:p-4 rounded-2xl bg-[#F1F5F9] border border-[#E2E8F0] flex justify-center overflow-auto">
                <div
                  data-paper-surface="true"
                  className="relative inline-block max-w-full rounded-lg overflow-hidden shadow-sm border border-[#CBD5E1] bg-white"
                >
                  <canvas
                    ref={pageCanvasRef}
                    data-sign-page-canvas="true"
                    className="block max-w-full h-auto"
                  />
                  <canvas
                    ref={overlayCanvasRef}
                    data-sign-overlay="true"
                    onPointerDown={handleOverlayPointerDown}
                    onPointerMove={handleOverlayPointerMove}
                    onPointerUp={handleOverlayPointerUp}
                    onPointerCancel={handleOverlayPointerUp}
                    className={`absolute inset-0 w-full h-full select-none ${
                      overlayInteractionMode === 'place'
                        ? 'cursor-crosshair touch-none'
                        : 'cursor-grab touch-pan-x touch-pan-y'
                    }`}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
