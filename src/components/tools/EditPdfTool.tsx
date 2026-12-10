import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Circle,
  Eraser,
  FileText,
  Hand,
  Highlighter,
  Image as ImageIcon,
  Layers,
  Minus,
  MousePointer2,
  PenTool,
  Plus,
  Square,
  Trash2,
  Type as TypeIcon,
  Upload as UploadIcon,
} from 'lucide-react';
import {
  EditPdfLayerKind,
  EditPdfOverlayLayer,
  EditPdfPointRatio,
  ProcessingFile,
  ProcessingResult,
} from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { editPdfDocument } from '../../lib/editPdf';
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
import { Link } from '../Link';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

type ActiveEditTool = 'select' | EditPdfLayerKind;

interface DragOrDrawState {
  layerId: string;
  mode: 'move' | 'resize' | 'draw-box' | 'draw-line' | 'draw-freehand';
  offsetX: number;
  offsetY: number;
  originX: number;
  originY: number;
}

const STROKE_COLORS = [
  { id: 'slate', hex: '#0F172A', labelEn: 'Ink Black', labelAr: 'أسود داكن', dotClass: 'bg-[#0F172A]' },
  { id: 'blue', hex: '#1D4ED8', labelEn: 'Royal Blue', labelAr: 'أزرق ملكي', dotClass: 'bg-[#1D4ED8]' },
  { id: 'red', hex: '#DC2626', labelEn: 'Alert Red', labelAr: 'أحمر تنبيهي', dotClass: 'bg-[#DC2626]' },
  { id: 'emerald', hex: '#047857', labelEn: 'Deep Green', labelAr: 'أخضر داكن', dotClass: 'bg-[#047857]' },
];

const HIGHLIGHT_COLORS = [
  { id: 'yellow', hex: '#FACC15', labelEn: 'Yellow Highlight', labelAr: 'تظليل أصفر', dotClass: 'bg-[#FACC15]' },
  { id: 'green', hex: '#4ADE80', labelEn: 'Green Highlight', labelAr: 'تظليل أخضر', dotClass: 'bg-[#4ADE80]' },
  { id: 'blue', hex: '#60A5FA', labelEn: 'Blue Highlight', labelAr: 'تظليل أزرق', dotClass: 'bg-[#60A5FA]' },
  { id: 'pink', hex: '#F472B6', labelEn: 'Pink Highlight', labelAr: 'تظليل وردي', dotClass: 'bg-[#F472B6]' },
];

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(15, 23, 42, ${alpha})`;
}

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

function hasArabicChars(text: string): boolean {
  return /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);
}

function makeLayerId(kind: EditPdfLayerKind): string {
  return `layer-${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export const EditPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';
  const { registerDropHandler } = useGlobalDrop();

  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(true);
  }, []);

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isRenderingPage, setIsRenderingPage] = useState<boolean>(false);

  // Editing tool & attribute state
  const [activeTool, setActiveTool] = useState<ActiveEditTool>('text');
  const [strokeColor, setStrokeColor] = useState<string>('#0F172A');
  const [highlightColor, setHighlightColor] = useState<string>('#FACC15');
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [shapeFilled, setShapeFilled] = useState<boolean>(false);
  const [textInput, setTextInput] = useState<string>('');
  const [textFontSize, setTextFontSize] = useState<number>(16);
  const [uploadedImageDataUrl, setUploadedImageDataUrl] = useState<string | null>(null);
  const [uploadedImageAspect, setUploadedImageAspect] = useState<number>(1.8);

  // Layers & Canvas state
  const [layers, setLayers] = useState<EditPdfOverlayLayer[]>([]);
  const [selectedLayerId, setSelectedLayerId] = useState<string | null>(null);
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
  const imageCacheRef = useRef<Map<string, HTMLImageElement>>(new Map());
  const dragStateRef = useRef<DragOrDrawState | null>(null);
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

  const redrawOverlay = useCallback(() => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return;
    const ctx = overlay.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, overlay.width, overlay.height);
    const activeLayers = layers.filter((l) => l.pageNumber === currentPage);
    if (activeLayers.length === 0) return;

    const canvasW = overlay.width;
    const canvasH = overlay.height;
    const scaleFactor = canvasW / 612; // Approx PDF points -> canvas pixel scale for accurate preview

    for (const layer of activeLayers) {
      const x = layer.xRatio * canvasW;
      const y = layer.yRatio * canvasH;
      const w = layer.widthRatio * canvasW;
      const h = layer.heightRatio * canvasH;
      const isSelected = layer.id === selectedLayerId;
      const lineW = Math.max(1.5, (layer.strokeWidth || 2.5) * Math.max(0.8, scaleFactor * 0.85));

      ctx.save();

      if (layer.kind === 'highlight') {
        ctx.fillStyle = hexToRgba(layer.color, layer.opacity ?? 0.35);
        ctx.fillRect(x, y, w, h);
      } else if (layer.kind === 'rect') {
        if (layer.filled) {
          ctx.fillStyle = hexToRgba(layer.color, 0.2);
          ctx.fillRect(x, y, w, h);
        }
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = lineW;
        ctx.strokeRect(x, y, w, h);
      } else if (layer.kind === 'circle') {
        ctx.beginPath();
        ctx.ellipse(x + w / 2, y + h / 2, Math.max(2, w / 2), Math.max(2, h / 2), 0, 0, Math.PI * 2);
        if (layer.filled) {
          ctx.fillStyle = hexToRgba(layer.color, 0.2);
          ctx.fill();
        }
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = lineW;
        ctx.stroke();
      } else if (layer.kind === 'line') {
        const pts = layer.points;
        const p1x = pts && pts.length >= 2 ? pts[0].xRatio * canvasW : x;
        const p1y = pts && pts.length >= 2 ? pts[0].yRatio * canvasH : y + h / 2;
        const p2x = pts && pts.length >= 2 ? pts[1].xRatio * canvasW : x + w;
        const p2y = pts && pts.length >= 2 ? pts[1].yRatio * canvasH : y + h / 2;
        ctx.strokeStyle = layer.color;
        ctx.lineWidth = lineW;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(p1x, p1y);
        ctx.lineTo(p2x, p2y);
        ctx.stroke();
      } else if (layer.kind === 'draw') {
        const pts = layer.points || [];
        if (pts.length > 0) {
          ctx.strokeStyle = layer.color;
          ctx.fillStyle = layer.color;
          ctx.lineWidth = lineW;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          if (pts.length === 1) {
            ctx.beginPath();
            ctx.arc(pts[0].xRatio * canvasW, pts[0].yRatio * canvasH, lineW / 2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.beginPath();
            ctx.moveTo(pts[0].xRatio * canvasW, pts[0].yRatio * canvasH);
            for (let idx = 1; idx < pts.length; idx += 1) {
              ctx.lineTo(pts[idx].xRatio * canvasW, pts[idx].yRatio * canvasH);
            }
            ctx.stroke();
          }
        }
      } else if (layer.kind === 'text') {
        const val = (layer.text || '').trim();
        if (val) {
          const pxSize = Math.max(10, Math.round((layer.fontSize || 16) * Math.max(1, scaleFactor)));
          const isRtl = hasArabicChars(val);
          ctx.fillStyle = layer.color;
          ctx.font = `600 ${pxSize}px "Noto Sans Arabic", system-ui, -apple-system, sans-serif`;
          ctx.textBaseline = 'top';
          ctx.textAlign = isRtl ? 'right' : 'left';
          if ('direction' in ctx) {
            ctx.direction = isRtl ? 'rtl' : 'ltr';
          }
          const words = val.split(/\s+/);
          const lines: string[] = [];
          let line = '';
          const maxLineW = Math.max(30, w - 8);
          for (const word of words) {
            const candidate = line ? `${line} ${word}` : word;
            if (ctx.measureText(candidate).width <= maxLineW) {
              line = candidate;
            } else {
              if (line) lines.push(line);
              line = word;
            }
          }
          if (line) lines.push(line);

          const lineStep = pxSize * 1.28;
          let drawY = y + 4;
          for (const outLine of lines) {
            if (drawY + pxSize > y + h + lineStep * 0.4) break;
            ctx.fillText(outLine, isRtl ? x + w - 4 : x + 4, drawY);
            drawY += lineStep;
          }
        }
      } else if (layer.kind === 'image' && layer.imageDataUrl) {
        let img = imageCacheRef.current.get(layer.imageDataUrl);
        if (!img) {
          img = new Image();
          img.onload = () => redrawOverlay();
          img.src = layer.imageDataUrl;
          imageCacheRef.current.set(layer.imageDataUrl, img);
        }
        if (img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, x, y, w, h);
        }
      }

      if (isSelected) {
        ctx.strokeStyle = '#2563EB';
        ctx.lineWidth = 1.75;
        ctx.setLineDash([5, 3]);
        ctx.strokeRect(x, y, w, h);
        ctx.setLineDash([]);

        if (layer.kind !== 'draw') {
          const handleSize = Math.max(14, Math.min(20, Math.round(canvasW * 0.024)));
          ctx.fillStyle = '#2563EB';
          ctx.fillRect(x + w - handleSize / 2, y + h - handleSize / 2, handleSize, handleSize);
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.75;
          ctx.strokeRect(x + w - handleSize / 2, y + h - handleSize / 2, handleSize, handleSize);
        }
      }

      ctx.restore();
    }
  }, [layers, currentPage, selectedLayerId]);

  useEffect(() => {
    redrawOverlay();
  }, [redrawOverlay]);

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
      setLayers([]);
      setSelectedLayerId(null);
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
      isAr ? 'تعديل PDF (طبقات)' : 'Edit PDF',
      canAcceptDrop
    );
  }, [registerDropHandler, status, isAr]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('edit-pdf');
    try {
      const sample = await createSamplePdf('Editable Report Sample', 2);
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

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
        el.onerror = () => reject(new Error('Could not decode uploaded image.'));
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
      const dataUrl = c.toDataURL('image/png');
      setUploadedImageAspect(w / Math.max(1, h));
      setUploadedImageDataUrl(dataUrl);
      setActiveTool('image');
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر قراءة الصورة المختارة.'
            : 'Unable to load selected image.'
      );
    } finally {
      URL.revokeObjectURL(objUrl);
      e.target.value = '';
    }
  };

  const addTextLayerAt = useCallback(
    (centerX: number, centerY: number, customText?: string) => {
      const val = (customText ?? textInput).trim();
      if (!val) {
        setErrorMessage(
          isAr ? 'اكتب النص أولاً قبل إدراجه على الصفحة.' : 'Enter text first before placing a text layer.'
        );
        return;
      }
      setErrorMessage(null);
      const widthRatio = Math.min(0.64, Math.max(0.28, val.length * 0.016));
      const heightRatio = Math.min(0.24, Math.max(0.065, (textFontSize / 260) * (val.length > 35 ? 2 : 1.15)));
      const xRatio = clamp01(Math.min(1 - widthRatio - 0.02, Math.max(0.02, centerX - widthRatio / 2)));
      const yRatio = clamp01(Math.min(1 - heightRatio - 0.02, Math.max(0.02, centerY - heightRatio / 2)));
      const newLayer: EditPdfOverlayLayer = {
        id: makeLayerId('text'),
        kind: 'text',
        pageNumber: currentPage,
        xRatio,
        yRatio,
        widthRatio,
        heightRatio,
        color: strokeColor,
        text: val,
        fontSize: textFontSize,
        label: val.slice(0, 26),
      };
      setLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(newLayer.id);
    },
    [textInput, textFontSize, strokeColor, currentPage, isAr]
  );

  const addImageLayerAt = useCallback(
    (centerX: number, centerY: number) => {
      if (!uploadedImageDataUrl) {
        setErrorMessage(
          isAr ? 'اختر صورة PNG أو JPG أو WebP أولاً.' : 'Upload a PNG, JPG, or WebP image first.'
        );
        return;
      }
      setErrorMessage(null);
      const overlay = overlayCanvasRef.current;
      const canvasAspect = overlay && overlay.height > 0 ? overlay.width / overlay.height : 0.77;
      const widthRatio = 0.28;
      const heightRatio = Math.min(
        0.34,
        Math.max(0.06, (widthRatio * canvasAspect) / Math.max(0.4, uploadedImageAspect))
      );
      const xRatio = clamp01(Math.min(1 - widthRatio - 0.02, Math.max(0.02, centerX - widthRatio / 2)));
      const yRatio = clamp01(Math.min(1 - heightRatio - 0.02, Math.max(0.02, centerY - heightRatio / 2)));
      const newLayer: EditPdfOverlayLayer = {
        id: makeLayerId('image'),
        kind: 'image',
        pageNumber: currentPage,
        xRatio,
        yRatio,
        widthRatio,
        heightRatio,
        color: '#0F172A',
        imageDataUrl: uploadedImageDataUrl,
        label: isAr ? 'صورة مضافة' : 'Image Layer',
      };
      setLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(newLayer.id);
    },
    [uploadedImageDataUrl, uploadedImageAspect, currentPage, isAr]
  );

  const addQuickHighlight = useCallback(
    (x = 0.14, y = 0.28, w = 0.52, h = 0.045) => {
      const layer: EditPdfOverlayLayer = {
        id: makeLayerId('highlight'),
        kind: 'highlight',
        pageNumber: currentPage,
        xRatio: x,
        yRatio: y,
        widthRatio: w,
        heightRatio: h,
        color: highlightColor,
        opacity: 0.38,
        label: isAr ? 'تظليل لوني' : 'Highlight',
      };
      setLayers((prev) => [...prev, layer]);
      setSelectedLayerId(layer.id);
    },
    [currentPage, highlightColor, isAr]
  );

  const addQuickShape = useCallback(
    (kind: 'rect' | 'circle' | 'line') => {
      const layer: EditPdfOverlayLayer =
        kind === 'line'
          ? {
              id: makeLayerId('line'),
              kind: 'line',
              pageNumber: currentPage,
              xRatio: 0.18,
              yRatio: 0.42,
              widthRatio: 0.42,
              heightRatio: 0.03,
              color: strokeColor,
              strokeWidth,
              points: [
                { xRatio: 0.18, yRatio: 0.435 },
                { xRatio: 0.6, yRatio: 0.435 },
              ],
              label: isAr ? 'خط مستقيم' : 'Line',
            }
          : {
              id: makeLayerId(kind),
              kind,
              pageNumber: currentPage,
              xRatio: 0.24,
              yRatio: 0.36,
              widthRatio: 0.32,
              heightRatio: 0.14,
              color: strokeColor,
              strokeWidth,
              filled: shapeFilled,
              label: kind === 'circle' ? (isAr ? 'دائرة / بيضاوي' : 'Circle / Oval') : isAr ? 'مربع / مستطيل' : 'Rectangle',
            };
      setLayers((prev) => [...prev, layer]);
      setSelectedLayerId(layer.id);
    },
    [currentPage, strokeColor, strokeWidth, shapeFilled, isAr]
  );

  const getNormalizedOverlayPoint = (e: React.PointerEvent<HTMLCanvasElement>): { nx: number; ny: number } => {
    const overlay = overlayCanvasRef.current;
    if (!overlay) return { nx: 0.5, ny: 0.5 };
    const rect = overlay.getBoundingClientRect();
    return {
      nx: clamp01((e.clientX - rect.left) / Math.max(1, rect.width)),
      ny: clamp01((e.clientY - rect.top) / Math.max(1, rect.height)),
    };
  };

  const handleOverlayPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (overlayInteractionMode === 'scroll') return;
    if (!overlayCanvasRef.current) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);

    const { nx, ny } = getNormalizedOverlayPoint(e);
    const pageLayers = layers.filter((l) => l.pageNumber === currentPage);

    // Hit-test resize handle and existing layers when in select mode or clicking existing selected box
    const isTouchPointer = e.pointerType === 'touch' || e.pointerType === 'pen';
    const handleThresh = isTouchPointer ? 0.08 : 0.04;

    if (activeTool === 'select' || selectedLayerId) {
      for (let i = pageLayers.length - 1; i >= 0; i -= 1) {
        const l = pageLayers[i];
        if (l.kind === 'draw') continue;
        if (activeTool !== 'select' && l.id !== selectedLayerId) continue;
        const hx = l.xRatio + l.widthRatio;
        const hy = l.yRatio + l.heightRatio;
        if (Math.abs(nx - hx) <= handleThresh && Math.abs(ny - hy) <= handleThresh) {
          setSelectedLayerId(l.id);
          dragStateRef.current = {
            layerId: l.id,
            mode: 'resize',
            offsetX: 0,
            offsetY: 0,
            originX: nx,
            originY: ny,
          };
          return;
        }
      }
    }

    if (activeTool === 'select') {
      for (let i = pageLayers.length - 1; i >= 0; i -= 1) {
        const l = pageLayers[i];
        if (nx >= l.xRatio && nx <= l.xRatio + l.widthRatio && ny >= l.yRatio && ny <= l.yRatio + l.heightRatio) {
          setSelectedLayerId(l.id);
          dragStateRef.current = {
            layerId: l.id,
            mode: 'move',
            offsetX: nx - l.xRatio,
            offsetY: ny - l.yRatio,
            originX: nx,
            originY: ny,
          };
          return;
        }
      }
      setSelectedLayerId(null);
      return;
    }

    if (activeTool === 'text') {
      const valueToPlace = textInput.trim() || (isAr ? 'ملاحظة مضافة' : 'New Annotation');
      if (!textInput.trim()) setTextInput(valueToPlace);
      addTextLayerAt(nx, ny, valueToPlace);
      return;
    }

    if (activeTool === 'image') {
      addImageLayerAt(nx, ny);
      return;
    }

    if (activeTool === 'highlight' || activeTool === 'rect' || activeTool === 'circle') {
      const id = makeLayerId(activeTool);
      const isHighlight = activeTool === 'highlight';
      const defaultW = isHighlight ? 0.24 : 0.16;
      const defaultH = isHighlight ? 0.038 : 0.11;
      const newLayer: EditPdfOverlayLayer = {
        id,
        kind: activeTool,
        pageNumber: currentPage,
        xRatio: clamp01(Math.min(1 - defaultW - 0.01, nx)),
        yRatio: clamp01(Math.min(1 - defaultH - 0.01, ny)),
        widthRatio: defaultW,
        heightRatio: defaultH,
        color: isHighlight ? highlightColor : strokeColor,
        opacity: isHighlight ? 0.38 : 1,
        strokeWidth: isHighlight ? undefined : strokeWidth,
        filled: isHighlight ? false : shapeFilled,
        label:
          activeTool === 'highlight'
            ? isAr
              ? 'تظليل لوني'
              : 'Highlight'
            : activeTool === 'circle'
              ? isAr
                ? 'دائرة / بيضاوي'
                : 'Circle'
              : isAr
                ? 'مربع / مستطيل'
                : 'Rectangle',
      };
      setLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(id);
      dragStateRef.current = {
        layerId: id,
        mode: 'draw-box',
        offsetX: 0,
        offsetY: 0,
        originX: nx,
        originY: ny,
      };
      return;
    }

    if (activeTool === 'line') {
      const id = makeLayerId('line');
      const endX = clamp01(nx + 0.18);
      const newLayer: EditPdfOverlayLayer = {
        id,
        kind: 'line',
        pageNumber: currentPage,
        xRatio: Math.min(nx, endX),
        yRatio: Math.max(0.01, ny - 0.01),
        widthRatio: Math.max(0.04, Math.abs(endX - nx)),
        heightRatio: 0.02,
        color: strokeColor,
        strokeWidth,
        points: [
          { xRatio: nx, yRatio: ny },
          { xRatio: endX, yRatio: ny },
        ],
        label: isAr ? 'خط مستقيم' : 'Line',
      };
      setLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(id);
      dragStateRef.current = {
        layerId: id,
        mode: 'draw-line',
        offsetX: 0,
        offsetY: 0,
        originX: nx,
        originY: ny,
      };
      return;
    }

    if (activeTool === 'draw') {
      const id = makeLayerId('draw');
      const initialPt: EditPdfPointRatio = { xRatio: nx, yRatio: ny };
      const newLayer: EditPdfOverlayLayer = {
        id,
        kind: 'draw',
        pageNumber: currentPage,
        xRatio: nx,
        yRatio: ny,
        widthRatio: 0.02,
        heightRatio: 0.02,
        color: strokeColor,
        strokeWidth,
        points: [initialPt],
        label: isAr ? 'رسم حر' : 'Freehand Stroke',
      };
      setLayers((prev) => [...prev, newLayer]);
      setSelectedLayerId(id);
      dragStateRef.current = {
        layerId: id,
        mode: 'draw-freehand',
        offsetX: 0,
        offsetY: 0,
        originX: nx,
        originY: ny,
      };
    }
  };

  const handleOverlayPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragStateRef.current;
    if (!drag) return;
    const { nx, ny } = getNormalizedOverlayPoint(e);

    setLayers((prev) =>
      prev.map((item) => {
        if (item.id !== drag.layerId) return item;
        if (drag.mode === 'move') {
          const newX = clamp01(Math.min(1 - item.widthRatio - 0.01, nx - drag.offsetX));
          const newY = clamp01(Math.min(1 - item.heightRatio - 0.01, ny - drag.offsetY));
          if (item.kind === 'draw' || item.kind === 'line') {
            const dx = newX - item.xRatio;
            const dy = newY - item.yRatio;
            const movedPts = (item.points || []).map((pt) => ({
              xRatio: clamp01(pt.xRatio + dx),
              yRatio: clamp01(pt.yRatio + dy),
            }));
            return { ...item, xRatio: newX, yRatio: newY, points: movedPts };
          }
          return { ...item, xRatio: newX, yRatio: newY };
        }
        if (drag.mode === 'resize') {
          const newW = Math.max(0.04, Math.min(1 - item.xRatio - 0.01, nx - item.xRatio));
          const newH = Math.max(0.025, Math.min(1 - item.yRatio - 0.01, ny - item.yRatio));
          if (item.kind === 'line') {
            return {
              ...item,
              widthRatio: newW,
              heightRatio: newH,
              points: [
                { xRatio: item.xRatio, yRatio: item.yRatio },
                { xRatio: item.xRatio + newW, yRatio: item.yRatio + newH },
              ],
            };
          }
          return { ...item, widthRatio: newW, heightRatio: newH };
        }
        if (drag.mode === 'draw-box') {
          const dx = Math.abs(nx - drag.originX);
          const dy = Math.abs(ny - drag.originY);
          if (dx < 0.015 && dy < 0.015) return item;
          return {
            ...item,
            xRatio: Math.min(drag.originX, nx),
            yRatio: Math.min(drag.originY, ny),
            widthRatio: Math.max(0.03, dx),
            heightRatio: Math.max(0.02, dy),
          };
        }
        if (drag.mode === 'draw-line') {
          const xMin = Math.min(drag.originX, nx);
          const yMin = Math.min(drag.originY, ny);
          return {
            ...item,
            xRatio: xMin,
            yRatio: yMin,
            widthRatio: Math.max(0.025, Math.abs(nx - drag.originX)),
            heightRatio: Math.max(0.02, Math.abs(ny - drag.originY)),
            points: [
              { xRatio: drag.originX, yRatio: drag.originY },
              { xRatio: nx, yRatio: ny },
            ],
          };
        }
        if (drag.mode === 'draw-freehand') {
          const pts = item.points || [];
          const last = pts[pts.length - 1];
          if (last && Math.hypot(nx - last.xRatio, ny - last.yRatio) < 0.004) {
            return item;
          }
          const updatedPts = [...pts, { xRatio: nx, yRatio: ny }];
          let minX = 1;
          let maxX = 0;
          let minY = 1;
          let maxY = 0;
          for (const pt of updatedPts) {
            if (pt.xRatio < minX) minX = pt.xRatio;
            if (pt.xRatio > maxX) maxX = pt.xRatio;
            if (pt.yRatio < minY) minY = pt.yRatio;
            if (pt.yRatio > maxY) maxY = pt.yRatio;
          }
          return {
            ...item,
            xRatio: minX,
            yRatio: minY,
            widthRatio: Math.max(0.02, maxX - minX),
            heightRatio: Math.max(0.02, maxY - minY),
            points: updatedPts,
          };
        }
        return item;
      })
    );
  };

  const handleOverlayPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current) return;
    dragStateRef.current = null;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const activePageLayers = useMemo(
    () => layers.filter((l) => l.pageNumber === currentPage),
    [layers, currentPage]
  );

  const layersByPage = useMemo(() => {
    const map = new Map<number, number>();
    for (const l of layers) {
      map.set(l.pageNumber, (map.get(l.pageNumber) || 0) + 1);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [layers]);

  const handleCancelProcessing = () => {
    abortControllerRef.current?.abort();
    setStatus('idle');
    setErrorMessage(
      isAr ? 'تم إلغاء حفظ التعديلات وإيقاف العامل فوراً.' : 'Editing cancelled and worker stopped cleanly.'
    );
  };

  const handleSavePdf = async () => {
    if (!file || layers.length === 0) return;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 5, total: 100, message: t('progress.processing') });
    trackToolStart('edit-pdf');
    const startTime = Date.now();

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const res = await editPdfDocument(
        file,
        {
          layers,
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
      trackToolSuccess('edit-pdf', {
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
            ? 'فشل حفظ ملف PDF المعدّل.'
            : 'Failed to save edited PDF.';
      setStatus('error');
      setErrorMessage(message);
      trackToolError('edit-pdf', err instanceof Error ? err.name : 'EditPdfError');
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
    setLayers([]);
    setSelectedLayerId(null);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        onReset={handleReset}
        title={t('tool.editPdf.successTitle')}
        relatedToolPath="/protect-pdf"
        relatedToolName={t('tool.protectPdf.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={isAr ? 'دمج طبقات التعديل داخل Web Worker' : 'Embedding PDF Overlay Layers Locally'}
        onCancel={handleCancelProcessing}
      />
    );
  }

  const toolButtons: {
    id: ActiveEditTool;
    labelEn: string;
    labelAr: string;
    Icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'select', labelEn: 'Select / Move', labelAr: 'تحديد / نقل', Icon: MousePointer2 },
    { id: 'text', labelEn: 'Text Box', labelAr: 'مربع نص', Icon: TypeIcon },
    { id: 'highlight', labelEn: 'Highlight', labelAr: 'تظليل', Icon: Highlighter },
    { id: 'rect', labelEn: 'Rectangle', labelAr: 'مستطيل', Icon: Square },
    { id: 'circle', labelEn: 'Circle', labelAr: 'دائرة', Icon: Circle },
    { id: 'line', labelEn: 'Line', labelAr: 'خط', Icon: Minus },
    { id: 'draw', labelEn: 'Freehand Ink', labelAr: 'رسم حر', Icon: PenTool },
    { id: 'image', labelEn: 'Add Image', labelAr: 'إضافة صورة', Icon: ImageIcon },
  ];

  return (
    <div
      data-hydrated={hydrated ? 'true' : undefined}
      className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-6"
    >
      {/* Prominent Honest Capability Notice */}
      <div
        data-testid="edit-honest-notice"
        className="p-4 rounded-xl bg-amber-50 border border-amber-300 flex items-start gap-3 text-xs sm:text-sm text-amber-950"
      >
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-bold">
            {isAr
              ? 'ملاحظة مهمة: إضافات وطبقات فوق الصفحات (وليس تعديل النص الأصلي المدمج)'
              : 'Honest Capability Notice: Non-Destructive Overlay Layers Only (Not In-Place Text Reflow)'}
          </div>
          <p className="leading-relaxed text-xs">
            {isAr ? (
              <>
                تضيف أداة تعديل PDF نصوصاً وتظليلاً وأشكالاً ورسماً حراً وصوراً كطبقات فوق صفحات المستند عبر pdf-lib داخل متصفحك، ولا يمكنها تعديل أو إعادة تنسيق فقرات النص الأصلية المطبوعة مسبقاً داخل PDF. إذا أردت حذف أو طمس نصوص حساسة موجودة بالفعل، استخدم{' '}
                <Link to="/redact-pdf" className="font-bold underline">
                  أداة طمس وحجب PDF
                </Link>
                .
              </>
            ) : (
              <>
                Edit PDF stamps new text boxes, highlights, shapes, freehand ink, and images as overlay layers on top of PDF pages via pdf-lib—it cannot edit or reflow existing PDF text paragraphs in place. To permanently remove sensitive existing text, use{' '}
                <Link to="/redact-pdf" className="font-bold underline">
                  Redact PDF
                </Link>
                .
              </>
            )}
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
                ? 'تحميل مستند عينة من صفحتين لتجربة إضافة الطبقات'
                : 'Load 2-page sample PDF to test overlay editing'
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
                  {formatBytes(file.size)} · {numPages} {isAr ? 'صفحات' : 'pages'} ·{' '}
                  {layers.length} {isAr ? 'طبقة' : layers.length === 1 ? 'layer' : 'layers'}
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
            {/* Left Column: Overlay Tools & Layer Inspector */}
            <div className="lg:col-span-5 space-y-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#7C3AED]" />
                  <span>{isAr ? '1. اختر أداة الطبقة' : '1. Choose Overlay Tool'}</span>
                </h2>
              </div>

              {/* 8 Tool Buttons Grid */}
              <div
                role="toolbar"
                aria-label={isAr ? 'أدوات تعديل طبقات PDF' : 'PDF overlay editing tools'}
                className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5"
              >
                {toolButtons.map(({ id, labelEn, labelAr, Icon }) => {
                  const isActive = activeTool === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-edit-tool={id}
                      aria-pressed={isActive}
                      onClick={() => setActiveTool(id)}
                      className={`flex items-center gap-2 px-3 py-2 min-h-[40px] rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#2563EB] text-white border-[#2563EB]'
                          : 'bg-white text-[#475569] border-[#E2E8F0] hover:text-[#0F172A] hover:border-[#2563EB]/40'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{isAr ? labelAr : labelEn}</span>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Options Panel for Selected Tool */}
              <div className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] space-y-3">
                {activeTool === 'text' && (
                  <div className="space-y-3">
                    <div>
                      <label
                        htmlFor="editTextLayerInput"
                        className="block text-xs font-semibold text-[#0F172A] mb-1"
                      >
                        {isAr ? 'نص الطبقة الجديدة (عربي أو إنجليزي)' : 'Text Content (English or Arabic RTL)'}
                      </label>
                      <input
                        id="editTextLayerInput"
                        type="text"
                        dir="auto"
                        value={textInput}
                        onChange={(e) => setTextInput(e.target.value)}
                        placeholder={isAr ? 'اكتب تعليقاً أو تاريخاً أو ملاحظة...' : 'e.g. Approved for Filing'}
                        className="w-full px-3.5 py-2.5 min-h-[44px] rounded-xl border border-[#CBD5E1] bg-white text-sm text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 items-end">
                      <div>
                        <label
                          htmlFor="editTextFontSize"
                          className="block text-[11px] font-semibold text-[#475569] mb-1"
                        >
                          {isAr ? 'حجم الخط (pt)' : 'Font Size (pt)'}
                        </label>
                        <select
                          id="editTextFontSize"
                          value={textFontSize}
                          onChange={(e) => setTextFontSize(Number(e.target.value))}
                          className="w-full px-3 py-2 min-h-[40px] rounded-xl border border-[#CBD5E1] bg-white text-xs font-semibold text-[#0F172A]"
                        >
                          {[10, 12, 14, 16, 20, 24, 32].map((sz) => (
                            <option key={sz} value={sz}>
                              {sz} pt
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex items-center justify-end gap-1.5 pb-1">
                        {STROKE_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setStrokeColor(c.hex)}
                            aria-label={isAr ? c.labelAr : c.labelEn}
                            className={`w-6 h-6 rounded-full ${c.dotClass} border-2 cursor-pointer transition-transform ${
                              strokeColor === c.hex
                                ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30 scale-110'
                                : 'border-white'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      data-testid="edit-add-text-btn"
                      onClick={() => addTextLayerAt(0.45, 0.22)}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-xs font-bold text-[#1D4ED8] cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>
                        {isAr ? 'إدراج مربع النص في الصفحة الحالية' : 'Insert Text Box onto Page'}
                      </span>
                    </button>
                  </div>
                )}

                {activeTool === 'highlight' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {isAr ? 'لون التظليل الشفاف' : 'Highlight Ink Color'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {HIGHLIGHT_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setHighlightColor(c.hex)}
                            aria-label={isAr ? c.labelAr : c.labelEn}
                            className={`w-6 h-6 rounded-full ${c.dotClass} border-2 cursor-pointer transition-transform ${
                              highlightColor === c.hex
                                ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30 scale-110'
                                : 'border-white'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-[11px] text-[#64748B]">
                      {isAr
                        ? 'اسحب فوق أي سطر في معاينة الصفحة لتظليله، أو أضف شريط تظليل سريعاً.'
                        : 'Drag across any text row on the preview canvas, or insert a quick highlight bar below.'}
                    </p>
                    <button
                      type="button"
                      data-testid="edit-quick-highlight-btn"
                      onClick={() => addQuickHighlight()}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-[#FFFBEB] hover:bg-amber-100 border border-[#FDE68A] text-xs font-bold text-amber-950 cursor-pointer transition-colors"
                    >
                      <Highlighter className="w-3.5 h-3.5" />
                      <span>{isAr ? 'إضافة شريط تظليل سريع' : 'Add Highlight Strip on Page'}</span>
                    </button>
                  </div>
                )}

                {(activeTool === 'rect' ||
                  activeTool === 'circle' ||
                  activeTool === 'line' ||
                  activeTool === 'draw') && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#0F172A]">
                        {isAr ? 'لون الرسم / الحدود' : 'Stroke Ink Color'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {STROKE_COLORS.map((c) => (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => setStrokeColor(c.hex)}
                            aria-label={isAr ? c.labelAr : c.labelEn}
                            className={`w-6 h-6 rounded-full ${c.dotClass} border-2 cursor-pointer transition-transform ${
                              strokeColor === c.hex
                                ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30 scale-110'
                                : 'border-white'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#475569]">
                        {isAr ? 'سُمك الخط' : 'Stroke Width'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        {[2, 3, 5].map((w) => (
                          <button
                            key={w}
                            type="button"
                            onClick={() => setStrokeWidth(w)}
                            className={`px-2.5 py-1 rounded-lg border text-xs font-mono font-semibold cursor-pointer ${
                              strokeWidth === w
                                ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#475569]'
                            }`}
                          >
                            {w}pt
                          </button>
                        ))}
                      </div>
                    </div>

                    {(activeTool === 'rect' || activeTool === 'circle') && (
                      <label className="flex items-center gap-2 text-xs text-[#0F172A] font-medium cursor-pointer">
                        <input
                          type="checkbox"
                          checked={shapeFilled}
                          onChange={(e) => setShapeFilled(e.target.checked)}
                          className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                        />
                        <span>{isAr ? 'تعبئة الشكل بلون شفاف' : 'Fill shape with light tint'}</span>
                      </label>
                    )}

                    {activeTool !== 'draw' ? (
                      <button
                        type="button"
                        data-testid="edit-quick-shape-btn"
                        onClick={() => addQuickShape(activeTool)}
                        className="w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-xs font-bold text-[#1D4ED8] cursor-pointer transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {isAr
                            ? 'إدراج الشكل في الصفحة الحالية'
                            : `Insert ${activeTool === 'circle' ? 'Circle' : activeTool === 'line' ? 'Line' : 'Rectangle'} onto Page`}
                        </span>
                      </button>
                    ) : (
                      <p className="text-[11px] text-[#64748B]">
                        {isAr
                          ? 'اسحب مباشرة بالماوس أو الإصبع فوق معاينة الصفحة للرسم بحرية كخطوط متجهة.'
                          : 'Drag directly over the page preview with mouse, stylus, or finger to draw smooth freehand strokes.'}
                      </p>
                    )}
                  </div>
                )}

                {activeTool === 'image' && (
                  <div className="space-y-3">
                    <label
                      htmlFor="editImageUploadInput"
                      className="block p-3.5 rounded-xl border-2 border-dashed border-[#CBD5E1] bg-[#F8FAFC] text-center cursor-pointer hover:border-[#2563EB] transition-colors"
                    >
                      <UploadIcon className="w-4 h-4 text-[#2563EB] mx-auto mb-1" />
                      <span className="block text-xs font-bold text-[#0F172A]">
                        {isAr
                          ? 'اختر صورة PNG أو JPG أو WebP لإدراجها'
                          : 'Choose PNG, JPG, or WebP Image'}
                      </span>
                      <span className="block text-[11px] text-[#64748B] mt-0.5">
                        {isAr ? 'تُدمج محلياً بدون أي رفع للخوادم' : 'Embedded locally inside browser RAM'}
                      </span>
                    </label>
                    <input
                      id="editImageUploadInput"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp"
                      onChange={handleImageUpload}
                      className="sr-only"
                    />
                    {uploadedImageDataUrl && (
                      <div className="space-y-2">
                        <div
                          data-paper-surface="true"
                          className="p-2 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center min-h-[56px]"
                        >
                          <img
                            src={uploadedImageDataUrl}
                            alt={isAr ? 'معاينة الصورة المحددة' : 'Uploaded overlay preview'}
                            className="max-h-14 max-w-full object-contain"
                          />
                        </div>
                        <button
                          type="button"
                          data-testid="edit-place-image-btn"
                          onClick={() => addImageLayerAt(0.5, 0.55)}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 min-h-[40px] rounded-xl bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] text-xs font-bold text-[#1D4ED8] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{isAr ? 'وضع الصورة في الصفحة' : 'Place Image on Current Page'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {activeTool === 'select' && (
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {isAr
                      ? 'انقر على أي طبقة في الصفحة لتحريكها أو اسحب الزاوية السفلية لتكبيرها وتصغيرها.'
                      : 'Click any existing overlay layer on the canvas to drag its position or resize from its corner handle.'}
                  </p>
                )}
              </div>

              {/* Layer List & Page Jumps */}
              <div
                data-testid="edit-layers-list"
                className="p-3.5 rounded-xl bg-white border border-[#E2E8F0] space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#0F172A]">
                    {isAr
                      ? `طبقات الصفحة ${currentPage} (${activePageLayers.length})`
                      : `Layers on Page ${currentPage} (${activePageLayers.length})`}
                  </span>
                  {layers.length > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setLayers([]);
                        setSelectedLayerId(null);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#64748B] hover:text-red-600 cursor-pointer"
                    >
                      <Eraser className="w-3 h-3" />
                      <span>{isAr ? 'مسح الكل' : 'Clear All'}</span>
                    </button>
                  )}
                </div>

                {layersByPage.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {layersByPage.map(([pg, count]) => (
                      <button
                        key={pg}
                        type="button"
                        onClick={() => setCurrentPage(pg)}
                        className={`px-2 py-0.5 rounded-md border text-[11px] font-mono font-semibold cursor-pointer ${
                          pg === currentPage
                            ? 'bg-[#EFF6FF] border-[#2563EB]/40 text-[#1D4ED8]'
                            : 'bg-[#F8FAFC] border-[#CBD5E1] text-[#0F172A]'
                        }`}
                      >
                        {isAr ? `ص.${pg} (${count})` : `P.${pg} (${count})`}
                      </button>
                    ))}
                  </div>
                )}

                {activePageLayers.length === 0 ? (
                  <p className="text-[11px] text-[#64748B]">
                    {isAr
                      ? 'لا توجد طبقات مضافة في هذه الصفحة بعد. اختر أداة أعلاه وانقر أو اسحب على المعاينة.'
                      : 'No layers on this page yet. Choose a tool above and click or drag on the page canvas.'}
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-44 overflow-y-auto">
                    {activePageLayers.map((l, idx) => (
                      <li
                        key={l.id}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg border text-xs ${
                          l.id === selectedLayerId
                            ? 'bg-[#EFF6FF] border-[#2563EB]/50 text-[#1D4ED8]'
                            : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#0F172A]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedLayerId(l.id);
                            setActiveTool('select');
                          }}
                          className="text-start truncate flex-1 font-medium cursor-pointer"
                        >
                          #{idx + 1} · {l.label || l.kind}
                        </button>
                        <button
                          type="button"
                          aria-label={isAr ? `حذف طبقة ${idx + 1}` : `Remove layer ${idx + 1}`}
                          onClick={() => {
                            setLayers((prev) => prev.filter((item) => item.id !== l.id));
                            if (selectedLayerId === l.id) setSelectedLayerId(null);
                          }}
                          className="text-[#64748B] hover:text-red-600 cursor-pointer p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <QuickPresetBar
                className="!p-3 !bg-white"
                presets={[
                  {
                    id: 'edit-quick-note',
                    label: isAr ? 'ملاحظة سريعة' : 'Add Quick Note',
                    onSelect: () => {
                      const sampleNote = isAr ? 'تمت المراجعة' : 'Reviewed Note';
                      setTextInput(sampleNote);
                      setActiveTool('text');
                      addTextLayerAt(0.32, 0.16, sampleNote);
                    },
                  },
                  {
                    id: 'edit-quick-highlight',
                    label: isAr ? 'شريط تظليل' : 'Yellow Highlight',
                    onSelect: () => {
                      setHighlightColor('#FACC15');
                      addQuickHighlight(0.14, 0.34, 0.56, 0.042);
                    },
                  },
                  {
                    id: 'edit-quick-rect',
                    label: isAr ? 'إطار مستطيل' : 'Blue Box Stamp',
                    onSelect: () => {
                      setStrokeColor('#1D4ED8');
                      addQuickShape('rect');
                    },
                  },
                ]}
              />

              {errorMessage && <ToolErrorBanner message={errorMessage} />}

              <ToolActionBar className="!pt-2">
                <button
                  id="editSavePdfBtn"
                  type="button"
                  disabled={layers.length === 0}
                  onClick={handleSavePdf}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] disabled:bg-[#94A3B8] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Layers className="w-4 h-4" />
                  <span>{t('tool.editPdf.button')}</span>
                </button>
              </ToolActionBar>
            </div>

            {/* Right Column: Interactive Page Canvas Viewer */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-4 py-2.5">
                <div className="text-xs font-semibold text-[#0F172A]">
                  {isAr
                    ? '2. انقر أو اسحب على الصفحة لإضافة الطبقات وتحريكها'
                    : '2. Click or drag directly on the page to draw, move, and resize layers'}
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

              {/* Mobile / Touch Interaction Switcher */}
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl px-3 py-2">
                <span className="text-[#475569] flex items-center gap-1.5">
                  <Hand className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>
                    {overlayInteractionMode === 'place'
                      ? isAr
                        ? 'وضع التحرير والرسم باللمس مفعّل'
                        : 'Edit/Draw touch mode active'
                      : isAr
                        ? 'وضع تمرير الصفحة بإصبعك مفعّل'
                        : 'Scroll mode active (swipe freely)'}
                  </span>
                </span>
                <div
                  role="group"
                  aria-label={isAr ? 'وضع اللمس فوق الصفحة' : 'Touch interaction mode'}
                  className="inline-flex items-center p-0.5 bg-white border border-[#E2E8F0] rounded-lg"
                >
                  <button
                    type="button"
                    onClick={() => setOverlayInteractionMode('place')}
                    aria-pressed={overlayInteractionMode === 'place'}
                    className={`px-3 min-h-[38px] inline-flex items-center rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                      overlayInteractionMode === 'place'
                        ? 'bg-[#2563EB] text-white'
                        : 'text-[#475569] hover:text-[#0F172A]'
                    }`}
                  >
                    {isAr ? 'تحرير / رسم' : 'Edit / Draw'}
                  </button>
                  <button
                    type="button"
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
                    data-testid="edit-page-canvas"
                    className="block max-w-full h-auto"
                  />
                  <canvas
                    ref={overlayCanvasRef}
                    data-testid="edit-overlay-canvas"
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
