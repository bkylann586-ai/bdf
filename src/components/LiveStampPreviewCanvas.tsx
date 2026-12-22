import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { AllLanguageCode } from '../lib/i18nConfig';
import { ChevronLeft, ChevronRight, Eye, Loader2 } from 'lucide-react';
import {
  PageNumberFormat,
  PageNumberPosition,
  WatermarkColor,
  WatermarkPosition,
} from '../types';
import { parsePageRange } from '../lib/pdfUtils';
import { useTranslation } from '../lib/i18n';

export type LiveStampPreviewConfig =
  | {
      mode: 'watermark';
      text: string;
      position: WatermarkPosition;
      color: WatermarkColor;
      opacity: number;
      fontSize: number;
      pageSelection: 'all' | 'range';
      pageRange: string;
    }
  | {
      mode: 'page-numbers';
      position: PageNumberPosition;
      format: PageNumberFormat;
      startNumber: number;
      fontSize: number;
      skipFirstPage: boolean;
      language: AllLanguageCode;
    }
  | {
      mode: 'header-footer';
      headerLeft: string;
      headerCenter: string;
      headerRight: string;
      footerLeft: string;
      footerCenter: string;
      footerRight: string;
      fontSize: number;
      margin: number;
      skipFirstPage: boolean;
      pageSelection: 'all' | 'range';
      pageRange: string;
      filename: string;
      dateText: string;
    };

interface LiveStampPreviewCanvasProps {
  file: File;
  pageCount: number;
  config: LiveStampPreviewConfig;
}

const WATERMARK_INK_CSS: Record<WatermarkColor, string> = {
  slate: 'rgb(89, 102, 122)',
  red: 'rgb(199, 36, 46)',
  blue: 'rgb(31, 92, 184)',
};

const TARGET_CSS_WIDTH = 460;

export const LiveStampPreviewCanvas: React.FC<LiveStampPreviewCanvasProps> = ({
  file,
  pageCount,
  config,
}) => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const totalPages = Math.max(1, pageCount || 1);

  const [previewPage, setPreviewPage] = useState(1);
  const [renderingPage, setRenderingPage] = useState(false);
  const [pdfSizePt, setPdfSizePt] = useState<{ width: number; height: number }>({
    width: 612,
    height: 792,
  });

  const visibleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const baseBitmapCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pdfDocRef = useRef<any>(null);
  const activeFileRef = useRef<File | null>(null);

  useEffect(() => {
    setPreviewPage((prev) => Math.min(Math.max(1, prev), totalPages));
  }, [totalPages]);

  const stampSummary = useMemo(() => {
    if (config.mode === 'watermark') {
      const trimmed = config.text.trim();
      let isPageIncluded = true;
      if (config.pageSelection === 'range') {
        try {
          if (!config.pageRange.trim()) {
            isPageIncluded = false;
          } else {
            const parsed = parsePageRange(config.pageRange, totalPages);
            isPageIncluded = parsed.includes(previewPage - 1);
          }
        } catch {
          isPageIncluded = false;
        }
      }
      return {
        isStamped: Boolean(trimmed) && isPageIncluded,
        label: trimmed,
        reasonOutside: !trimmed
          ? isAr
            ? 'أدخل نص العلامة المائية للمعاينة'
            : 'Enter watermark text to preview'
          : !isPageIncluded
            ? isAr
              ? `الصفحة ${previewPage} خارج النطاق المحدد`
              : `Page ${previewPage} outside selected range`
            : null,
      };
    }

    if (config.mode === 'header-footer') {
      const resolveTemplate = (raw: string) =>
        (raw || '')
          .replace(/\{page\}/gi, String(previewPage))
          .replace(/\{total\}/gi, String(totalPages))
          .replace(/\{date\}/gi, config.dateText)
          .replace(/\{filename\}/gi, config.filename)
          .trim();

      const slots = {
        headerLeft: resolveTemplate(config.headerLeft),
        headerCenter: resolveTemplate(config.headerCenter),
        headerRight: resolveTemplate(config.headerRight),
        footerLeft: resolveTemplate(config.footerLeft),
        footerCenter: resolveTemplate(config.footerCenter),
        footerRight: resolveTemplate(config.footerRight),
      };
      const nonEmpty = Object.values(slots).filter(Boolean);
      const shouldSkipFirst = config.skipFirstPage && totalPages > 1 && previewPage === 1;
      let isPageIncluded = true;
      if (config.pageSelection === 'range') {
        try {
          const parsed = config.pageRange.trim() ? parsePageRange(config.pageRange, totalPages) : [];
          isPageIncluded = parsed.includes(previewPage - 1);
        } catch {
          isPageIncluded = false;
        }
      }

      const reasonOutside =
        nonEmpty.length === 0
          ? isAr
            ? 'أدخل نص رأس أو تذييل للمعاينة'
            : 'Enter header or footer text to preview'
          : shouldSkipFirst
            ? isAr
              ? 'صفحة الغلاف مستثناة'
              : 'Cover page skipped'
            : !isPageIncluded
              ? isAr
                ? `الصفحة ${previewPage} خارج النطاق المحدد`
                : `Page ${previewPage} outside selected range`
              : null;

      return {
        isStamped: !reasonOutside && nonEmpty.length > 0,
        label: nonEmpty.join(' · '),
        reasonOutside,
        headerFooterSlots: slots,
      };
    }

    const shouldSkipFirst = config.skipFirstPage && totalPages > 1;
    if (shouldSkipFirst && previewPage === 1) {
      return {
        isStamped: false,
        label: '',
        reasonOutside: isAr
          ? 'صفحة الغلاف مستثناة (لن يُطبع رقم عليها)'
          : 'Cover page skipped (no number stamped)',
      };
    }

    const numberedTotal = shouldSkipFirst ? totalPages - 1 : totalPages;
    const numberedBefore = shouldSkipFirst ? previewPage - 2 : previewPage - 1;
    const displayNum = config.startNumber + Math.max(0, numberedBefore);
    const displayTotal = config.startNumber + Math.max(0, numberedTotal - 1);

    let label = String(displayNum);
    if (config.format === 'page_n') {
      label = config.language === 'ar' ? `صفحة ${displayNum}` : `Page ${displayNum}`;
    } else if (config.format === 'page_n_of_total') {
      label =
        config.language === 'ar'
          ? `الصفحة ${displayNum} من ${displayTotal}`
          : `Page ${displayNum} of ${displayTotal}`;
    }

    return {
      isStamped: true,
      label,
      reasonOutside: null,
    };
  }, [config, previewPage, totalPages, isAr]);

  const drawCompositeOverlay = useMemo(() => {
    return (widthPt: number, heightPt: number) => {
      const canvas = visibleCanvasRef.current;
      const base = baseBitmapCanvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const cw = canvas.width;
      const ch = canvas.height;
      ctx.clearRect(0, 0, cw, ch);

      if (base && base.width > 0 && base.height > 0) {
        ctx.drawImage(base, 0, 0, cw, ch);
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, cw, ch);
      }

      if (!stampSummary.isStamped || !stampSummary.label) return;

      const ptToPx = cw / Math.max(1, widthPt);

      if (config.mode === 'watermark') {
        const opacity = Math.min(0.85, Math.max(0.1, config.opacity ?? 0.28));
        const baseFontPt = Math.min(96, Math.max(16, Math.round(config.fontSize || 48)));
        const ink = WATERMARK_INK_CSS[config.color] || WATERMARK_INK_CSS.slate;

        ctx.save();
        ctx.fillStyle = ink;
        ctx.globalAlpha = opacity;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        if (config.position === 'tiled') {
          const tileFontPx = Math.max(10, Math.round(baseFontPt * 0.55) * ptToPx);
          ctx.font = `700 ${tileFontPx}px "Noto Sans Arabic", system-ui, -apple-system, sans-serif`;
          const cols = 2;
          const rows = 3;
          const angleRad = (-35 * Math.PI) / 180;
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              const cx = ((c + 0.5) / cols) * cw;
              const cy = ((rows - 1 - r + 0.5) / rows) * ch;
              ctx.save();
              ctx.translate(cx, cy);
              ctx.rotate(angleRad);
              ctx.fillText(stampSummary.label, 0, 0);
              ctx.restore();
            }
          }
        } else {
          const rawFontPx = baseFontPt * ptToPx;
          ctx.font = `700 ${rawFontPx}px "Noto Sans Arabic", system-ui, -apple-system, sans-serif`;
          const measuredPx = ctx.measureText(stampSummary.label).width;
          const maxSpanPx =
            config.position === 'diagonal'
              ? Math.hypot(cw, ch) * 0.72
              : cw * 0.84;
          const effectiveFontPx =
            measuredPx > maxSpanPx && measuredPx > 0
              ? Math.max(10 * ptToPx, rawFontPx * (maxSpanPx / measuredPx))
              : rawFontPx;

          ctx.font = `700 ${effectiveFontPx}px "Noto Sans Arabic", system-ui, -apple-system, sans-serif`;
          ctx.translate(cw / 2, ch / 2);
          if (config.position === 'diagonal') {
            ctx.rotate((-45 * Math.PI) / 180);
          }
          ctx.fillText(stampSummary.label, 0, 0);
        }
        ctx.restore();
        return;
      }

      if (config.mode === 'header-footer') {
        if (!stampSummary.headerFooterSlots) return;
        const fontPt = Math.min(20, Math.max(8, Math.round(config.fontSize || 10)));
        const fontPx = fontPt * ptToPx;
        const marginPt = Math.min(72, Math.max(12, Math.round(config.margin || 24)));
        const marginX = Math.min(marginPt, Math.max(10, widthPt * 0.12)) * ptToPx;
        const marginY = Math.min(marginPt, Math.max(10, heightPt * 0.1)) * ptToPx;

        ctx.save();
        ctx.font = `600 ${fontPx}px "Noto Sans Arabic", system-ui, -apple-system, sans-serif`;

        const drawPreviewSlot = (
          text: string,
          band: 'header' | 'footer',
          align: 'left' | 'center' | 'right'
        ) => {
          if (!text) return;
          const tw = ctx.measureText(text).width;
          let sx = marginX;
          if (align === 'center') sx = (cw - tw) / 2;
          else if (align === 'right') sx = cw - marginX - tw;
          const minPad = 6 * ptToPx;
          sx = Math.max(minPad, Math.min(cw - tw - minPad, sx));
          const sy =
            band === 'header'
              ? Math.max(fontPx + 2, marginY + fontPx * 0.85)
              : Math.min(ch - minPad, ch - marginY);

          ctx.fillStyle = 'rgba(239, 246, 255, 0.92)';
          ctx.strokeStyle = 'rgba(37, 99, 235, 0.45)';
          ctx.lineWidth = 1;
          ctx.fillRect(sx - 4, sy - fontPx * 0.9 - 2, tw + 8, fontPx * 1.12 + 4);
          ctx.strokeRect(sx - 4, sy - fontPx * 0.9 - 2, tw + 8, fontPx * 1.12 + 4);

          ctx.fillStyle = 'rgb(30, 41, 59)';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          ctx.fillText(text, sx, sy);
        };

        const slots = stampSummary.headerFooterSlots;
        drawPreviewSlot(slots.headerLeft, 'header', 'left');
        drawPreviewSlot(slots.headerCenter, 'header', 'center');
        drawPreviewSlot(slots.headerRight, 'header', 'right');
        drawPreviewSlot(slots.footerLeft, 'footer', 'left');
        drawPreviewSlot(slots.footerCenter, 'footer', 'center');
        drawPreviewSlot(slots.footerRight, 'footer', 'right');
        ctx.restore();
        return;
      }

      // Page Numbers overlay
      const fontPt = Math.min(24, Math.max(8, Math.round(config.fontSize || 11)));
      const fontPx = fontPt * ptToPx;
      const horizontalMarginPx = Math.min(36, widthPt * 0.08) * ptToPx;
      const verticalMarginPx = Math.min(28, heightPt * 0.06) * ptToPx;

      ctx.save();
      ctx.font = `600 ${fontPx}px "Noto Sans Arabic", system-ui, -apple-system, sans-serif`;
      const textWidthPx = ctx.measureText(stampSummary.label).width;

      let xPx = (cw - textWidthPx) / 2;
      let yBaselinePx = ch - verticalMarginPx;

      switch (config.position) {
        case 'bottom-left':
          xPx = horizontalMarginPx;
          yBaselinePx = ch - verticalMarginPx;
          break;
        case 'bottom-right':
          xPx = cw - horizontalMarginPx - textWidthPx;
          yBaselinePx = ch - verticalMarginPx;
          break;
        case 'top-left':
          xPx = horizontalMarginPx;
          yBaselinePx = verticalMarginPx + fontPx * 0.85;
          break;
        case 'top-center':
          xPx = (cw - textWidthPx) / 2;
          yBaselinePx = verticalMarginPx + fontPx * 0.85;
          break;
        case 'top-right':
          xPx = cw - horizontalMarginPx - textWidthPx;
          yBaselinePx = verticalMarginPx + fontPx * 0.85;
          break;
        case 'bottom-center':
        default:
          xPx = (cw - textWidthPx) / 2;
          yBaselinePx = ch - verticalMarginPx;
          break;
      }

      const minPad = 6 * ptToPx;
      const safeX = Math.max(minPad, Math.min(cw - textWidthPx - minPad, xPx));
      const safeBaselineY = Math.max(fontPx + 2, Math.min(ch - minPad, yBaselinePx));

      // Subtle highlight pill behind stamp so margin placement stands out visually
      const pillPadX = 6;
      const pillPadY = 3;
      ctx.fillStyle = 'rgba(239, 246, 255, 0.92)';
      ctx.strokeStyle = 'rgba(37, 99, 235, 0.55)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.rect(
        safeX - pillPadX,
        safeBaselineY - fontPx * 0.92 - pillPadY,
        textWidthPx + pillPadX * 2,
        fontPx * 1.15 + pillPadY * 2
      );
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = 'rgb(46, 56, 71)';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';
      ctx.fillText(stampSummary.label, safeX, safeBaselineY);
      ctx.restore();
    };
  }, [config, stampSummary]);

  // Render PDF base bitmap when file or previewPage changes
  useEffect(() => {
    let cancelled = false;

    const renderBasePage = async () => {
      setRenderingPage(true);
      try {
        let doc = pdfDocRef.current;
        if (!doc || activeFileRef.current !== file) {
          if (doc && typeof doc.destroy === 'function') {
            await doc.destroy().catch(() => {});
          }
          const [{ pdfjsLib }, buffer] = await Promise.all([
            import('../lib/pdfWorker'),
            file.arrayBuffer(),
          ]);
          if (cancelled) return;
          const task = pdfjsLib.getDocument({
            data: new Uint8Array(buffer),
            enableXfa: false,
            standardFontDataUrl: '/pdfjs/standard_fonts/',
          } as any);
          doc = await task.promise;
          if (cancelled) {
            await doc.destroy().catch(() => {});
            return;
          }
          pdfDocRef.current = doc;
          activeFileRef.current = file;
        }

        const safePage = Math.min(Math.max(1, previewPage), doc.numPages || 1);
        const page = await doc.getPage(safePage);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const widthPt = baseViewport.width || 612;
        const heightPt = baseViewport.height || 792;
        const renderScale = TARGET_CSS_WIDTH / widthPt;
        const scaledViewport = page.getViewport({ scale: renderScale });
        const pixelWidth = Math.max(200, Math.round(scaledViewport.width));
        const pixelHeight = Math.max(200, Math.round(scaledViewport.height));

        const offscreen = document.createElement('canvas');
        offscreen.width = pixelWidth;
        offscreen.height = pixelHeight;
        const offCtx = offscreen.getContext('2d', { alpha: false });
        if (offCtx) {
          offCtx.fillStyle = '#FFFFFF';
          offCtx.fillRect(0, 0, pixelWidth, pixelHeight);
          await page.render({
            canvasContext: offCtx,
            viewport: scaledViewport,
          } as any).promise;
        }

        if (cancelled) return;
        baseBitmapCanvasRef.current = offscreen;
        setPdfSizePt({ width: widthPt, height: heightPt });

        const visibleCanvas = visibleCanvasRef.current;
        if (visibleCanvas) {
          visibleCanvas.width = pixelWidth;
          visibleCanvas.height = pixelHeight;
          drawCompositeOverlay(widthPt, heightPt);
        }
      } catch {
        // Fallback paper canvas if PDF rendering cannot decode
        const fallbackW = TARGET_CSS_WIDTH;
        const fallbackH = Math.round((TARGET_CSS_WIDTH * 792) / 612);
        const visibleCanvas = visibleCanvasRef.current;
        if (visibleCanvas && !cancelled) {
          visibleCanvas.width = fallbackW;
          visibleCanvas.height = fallbackH;
          drawCompositeOverlay(612, 792);
        }
      } finally {
        if (!cancelled) setRenderingPage(false);
      }
    };

    renderBasePage();
    return () => {
      cancelled = true;
    };
    // Note: drawCompositeOverlay updates via its own effect below for 60fps instant repaint
  }, [file, previewPage]);

  // Repaint overlay immediately whenever watermark/page-number options change
  useEffect(() => {
    const visibleCanvas = visibleCanvasRef.current;
    if (visibleCanvas && visibleCanvas.width === 300 && visibleCanvas.height === 150) {
      // Set deterministic initial aspect until PDF.js base bitmap finishes loading
      visibleCanvas.width = TARGET_CSS_WIDTH;
      visibleCanvas.height = Math.round((TARGET_CSS_WIDTH * 792) / 612);
    }
    drawCompositeOverlay(pdfSizePt.width, pdfSizePt.height);
  }, [drawCompositeOverlay, pdfSizePt]);

  // Cleanup PDF.js document on unmount or file swap
  useEffect(() => {
    return () => {
      const doc = pdfDocRef.current;
      pdfDocRef.current = null;
      activeFileRef.current = null;
      if (doc && typeof doc.destroy === 'function') {
        doc.destroy().catch(() => {});
      }
    };
  }, [file]);

  const containerTestId =
    config.mode === 'watermark'
      ? 'live-watermark-preview'
      : config.mode === 'header-footer'
        ? 'live-header-footer-preview'
        : 'live-page-numbers-preview';

  const ariaSummary =
    config.mode === 'watermark'
      ? isAr
        ? `معاينة حية للعلامة المائية: "${stampSummary.label || ''}" بنمط ${config.position} على الصفحة ${previewPage}`
        : `Live watermark preview: "${stampSummary.label || ''}" (${config.position}) on page ${previewPage}`
      : config.mode === 'header-footer'
        ? isAr
          ? `معاينة حية للرأس والتذييل على الصفحة ${previewPage}: ${stampSummary.isStamped ? stampSummary.label : 'فارغ'}`
          : `Live header & footer preview for page ${previewPage}: ${stampSummary.isStamped ? stampSummary.label : 'None'}`
        : isAr
          ? `معاينة حية لترقيم الصفحة ${previewPage}: ${stampSummary.isStamped ? stampSummary.label : 'بدون ترقيم'}`
          : `Live page number preview for page ${previewPage}: ${stampSummary.isStamped ? stampSummary.label : 'Skipped'}`;

  return (
    <section
      data-testid={containerTestId}
      aria-label={isAr ? 'معاينة حية قبل التطبيق' : 'Live Pre-Apply Canvas Preview'}
      className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-bold text-[#102A56]">
              {isAr ? 'معاينة حية قبل التطبيق' : 'Live Preview Before Applying'}
            </h3>
            <p className="text-[11px] text-[#475569]">
              {isAr
                ? 'تتحدث هذه المعاينة فورياً مع كل تغيير في النص أو الموضع أو الحجم.'
                : 'Updates instantaneously as you adjust text, position, opacity, or font size.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {stampSummary.reasonOutside ? (
            <span
              data-testid="live-preview-stamp-text"
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-50 border border-amber-200 text-amber-900"
            >
              {stampSummary.reasonOutside}
            </span>
          ) : (
            <span
              data-testid="live-preview-stamp-text"
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857]"
              dir="auto"
            >
              {stampSummary.label}
            </span>
          )}

          {totalPages > 1 && (
            <div className="inline-flex items-center gap-1 bg-white border border-[#E2E8F0] rounded-xl px-1.5 py-1 text-xs">
              <button
                type="button"
                aria-label={isAr ? 'الصفحة السابقة للمعاينة' : 'Previous preview page'}
                disabled={previewPage <= 1}
                onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                className="p-1 rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer text-[#17243A]"
              >
                <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
              <span className="px-1.5 font-mono text-[11px] text-[#17243A] tabular-nums">
                {previewPage}/{totalPages}
              </span>
              <button
                type="button"
                aria-label={isAr ? 'الصفحة التالية للمعاينة' : 'Next preview page'}
                disabled={previewPage >= totalPages}
                onClick={() => setPreviewPage((p) => Math.min(totalPages, p + 1))}
                className="p-1 rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer text-[#17243A]"
              >
                <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="relative flex items-center justify-center bg-white/70 border border-[#E2E8F0] rounded-xl p-3">
        {renderingPage && (
          <div className="inline-flex items-center gap-1.5 text-[11px] text-[#475569] absolute top-2 end-3 bg-white/95 border border-[#E2E8F0] px-2 py-0.5 rounded-lg">
            <Loader2 className="w-3 h-3 animate-spin text-[#2563EB]" />
            <span>{isAr ? 'جاري تصيير الصفحة...' : 'Rendering page...'}</span>
          </div>
        )}
        <canvas
          ref={visibleCanvasRef}
          data-testid="live-preview-canvas"
          data-paper-surface="true"
          role="img"
          aria-label={ariaSummary}
          className="max-w-full max-h-[420px] w-auto h-auto block mx-auto rounded-lg border border-[#CBD5E1] bg-white shadow-sm"
        />
      </div>
    </section>
  );
};
