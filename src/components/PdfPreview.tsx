import React, { useEffect, useMemo, useState } from 'react';
import { Document, Page, type DocumentProps } from 'react-pdf';

type LoadedPdfDocument = Parameters<NonNullable<DocumentProps['onLoadSuccess']>>[0];
import {
  AlertCircle,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Columns2,
  Eye,
  Grid2x2,
  GripVertical,
  Loader2,
  Maximize2,
  Minus,
  Plus,
  RotateCw,
  Trash2,
} from 'lucide-react';
import { useTranslation } from '../lib/i18n';
import { localizeToolErrorMessage } from './ToolErrorBanner';
import '../lib/reactPdfSetup';

export type PdfPreviewSource = File | Blob | string | null | undefined;
export type PdfPreviewViewMode = 'grid' | 'single';
export type PdfCompareMode = 'after' | 'before' | 'split';

export interface PdfPreviewProps {
  /** Primary PDF source (single workspace PDF or processed "After" PDF) */
  file: PdfPreviewSource;
  /** Optional "Before" PDF source to enable Before / After / Side-by-Side comparison */
  compareFile?: PdfPreviewSource;
  /** Optional custom 1-based page sequence (e.g. reordered or filtered pages) */
  pageOrder?: number[];
  /** 1-based page numbers highlighted as marked (e.g. pages scheduled for deletion or rotation) */
  markedPageNumbers?: number[];
  /** Visual styling for markedPageNumbers */
  markVariant?: 'delete' | 'select';
  /** Badge text for marked pages (e.g. "Delete" or "+90°") */
  markBadgeText?: string;
  /** Badge text for unmarked pages if desired */
  unmarkedBadgeText?: string;
  /** Additional clockwise rotation (0 | 90 | 180 | 270) applied visually to targeted pages */
  getPageExtraRotation?: (pageNumber: number) => number;
  /** Interactive page click handler (e.g. click thumbnail to toggle page selection) */
  onPageClick?: (pageNumber: number, sequenceIndex: number) => void;
  /** Optional drag-and-drop reorder callback in grid view */
  onReorderSequence?: (fromIndex: number, toIndex: number) => void;
  /** Optional action buttons rendered below each thumbnail card in grid view */
  renderPageActions?: (
    pageNumber: number,
    sequenceIndex: number,
    totalInSequence: number
  ) => React.ReactNode;
  /** Optional custom label per page tile */
  getPageLabel?: (pageNumber: number, sequenceIndex: number) => string;
  /** Heading title for the preview panel */
  title?: string;
  /** Supporting subtext shown next to header */
  subtitle?: string;
  /** Labels for comparison tabs */
  beforeLabel?: string;
  afterLabel?: string;
  /** Initial layout view mode */
  defaultViewMode?: PdfPreviewViewMode;
  /** Allow collapsing the preview container */
  collapsible?: boolean;
  defaultOpen?: boolean;
  /** Optional extra controls rendered in top toolbar */
  headerActions?: React.ReactNode;
  className?: string;
}

const GRID_PAGE_SIZE = 12;
const ZOOM_STEPS = [50, 75, 100, 125, 150, 200, 250];
const PDFJS_DOCUMENT_OPTIONS: DocumentProps['options'] = { enableXfa: false };

function usePdfObjectUrl(source: PdfPreviewSource): string | null {
  const [url, setUrl] = useState<string | null>(() =>
    typeof source === 'string' ? source : null
  );

  useEffect(() => {
    if (!source) {
      setUrl(null);
      return;
    }
    if (typeof source === 'string') {
      setUrl(source);
      return;
    }
    const objectUrl = URL.createObjectURL(source);
    setUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [source]);

  return url;
}

function normalizeAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export const PdfPreview: React.FC<PdfPreviewProps> = ({
  file,
  compareFile,
  pageOrder,
  markedPageNumbers,
  markVariant = 'select',
  markBadgeText,
  unmarkedBadgeText,
  getPageExtraRotation,
  onPageClick,
  onReorderSequence,
  renderPageActions,
  getPageLabel,
  title,
  subtitle,
  beforeLabel,
  afterLabel,
  defaultViewMode = 'grid',
  collapsible = false,
  defaultOpen = true,
  headerActions,
  className = '',
}) => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const resolvedTitle = title ?? (isAr ? 'معاينة صفحات PDF' : 'PDF Page Preview');
  const resolvedBeforeLabel = beforeLabel ?? (isAr ? 'قبل (الأصل)' : 'Before (Original)');
  const resolvedAfterLabel = afterLabel ?? (isAr ? 'بعد التعديل' : 'After Changes');

  const hasCompare = Boolean(compareFile);
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [viewMode, setViewMode] = useState<PdfPreviewViewMode>(defaultViewMode);
  const [compareMode, setCompareMode] = useState<PdfCompareMode>(hasCompare ? 'after' : 'after');
  const [gridChunk, setGridChunk] = useState(0);
  const [singleSeqIndex, setSingleSeqIndex] = useState(0);
  const [zoomPct, setZoomPct] = useState(100);

  const [primaryNumPages, setPrimaryNumPages] = useState(0);
  const [primaryBaseRotations, setPrimaryBaseRotations] = useState<Record<number, number>>({});
  const [primaryError, setPrimaryError] = useState<string | null>(null);
  const [dragSeqFrom, setDragSeqFrom] = useState<number | null>(null);
  const [dragSeqOver, setDragSeqOver] = useState<number | null>(null);

  const [compareNumPages, setCompareNumPages] = useState(0);
  const [compareError, setCompareError] = useState<string | null>(null);

  const primaryUrl = usePdfObjectUrl(file);
  const compareUrl = usePdfObjectUrl(compareFile);

  // Reset pagination when primary source changes
  useEffect(() => {
    setPrimaryNumPages(0);
    setPrimaryBaseRotations({});
    setPrimaryError(null);
    setGridChunk(0);
    setSingleSeqIndex(0);
  }, [primaryUrl]);

  useEffect(() => {
    setCompareNumPages(0);
    setCompareError(null);
  }, [compareUrl]);

  useEffect(() => {
    if (!hasCompare && compareMode !== 'after') {
      setCompareMode('after');
    }
  }, [hasCompare, compareMode]);

  const markedSet = useMemo(() => new Set(markedPageNumbers || []), [markedPageNumbers]);

  // Determine active sequence for the current tab
  const activeSequence = useMemo(() => {
    if (compareMode === 'before' && hasCompare) {
      return Array.from({ length: compareNumPages }, (_, i) => i + 1);
    }
    if (pageOrder && pageOrder.length > 0) {
      return primaryNumPages > 0
        ? pageOrder.filter((p) => p >= 1 && p <= primaryNumPages)
        : pageOrder;
    }
    return Array.from({ length: primaryNumPages }, (_, i) => i + 1);
  }, [compareMode, hasCompare, compareNumPages, pageOrder, primaryNumPages]);

  const totalSeqPages = activeSequence.length;
  const totalChunks = Math.max(1, Math.ceil(totalSeqPages / GRID_PAGE_SIZE));
  const safeGridChunk = Math.min(gridChunk, totalChunks - 1);
  const safeSingleIdx = totalSeqPages > 0 ? Math.min(singleSeqIndex, totalSeqPages - 1) : 0;

  useEffect(() => {
    if (gridChunk !== safeGridChunk) setGridChunk(safeGridChunk);
  }, [gridChunk, safeGridChunk]);

  useEffect(() => {
    if (singleSeqIndex !== safeSingleIdx) setSingleSeqIndex(safeSingleIdx);
  }, [singleSeqIndex, safeSingleIdx]);

  const chunkStart = safeGridChunk * GRID_PAGE_SIZE;
  const visibleSlice = activeSequence.slice(chunkStart, chunkStart + GRID_PAGE_SIZE);

  const handlePrimaryLoadSuccess = async (pdf: LoadedPdfDocument) => {
    setPrimaryNumPages(pdf.numPages);
    setPrimaryError(null);
    // Read inherent page rotations only when rotation preview callback is supplied (fast lookup)
    if (getPageExtraRotation) {
      try {
        const limit = Math.min(pdf.numPages, 60);
        const entries = await Promise.all(
          Array.from({ length: limit }, async (_, idx) => {
            const pNum = idx + 1;
            const page = await pdf.getPage(pNum);
            return [pNum, page.rotate || 0] as const;
          })
        );
        const map: Record<number, number> = {};
        for (const [pNum, rot] of entries) {
          map[pNum] = rot;
        }
        setPrimaryBaseRotations(map);
      } catch {
        // Non-critical fallback
      }
    }
  };

  const handleZoomOut = () => {
    setZoomPct((prev) => {
      const idx = ZOOM_STEPS.indexOf(prev);
      if (idx > 0) return ZOOM_STEPS[idx - 1];
      const lower = [...ZOOM_STEPS].reverse().find((step) => step < prev);
      return lower ?? ZOOM_STEPS[0];
    });
  };

  const handleZoomIn = () => {
    setZoomPct((prev) => {
      const idx = ZOOM_STEPS.indexOf(prev);
      if (idx >= 0 && idx < ZOOM_STEPS.length - 1) return ZOOM_STEPS[idx + 1];
      const higher = ZOOM_STEPS.find((step) => step > prev);
      return higher ?? ZOOM_STEPS[ZOOM_STEPS.length - 1];
    });
  };

  const handleZoomReset = () => {
    setZoomPct(100);
  };

  if (!file) return null;

  const gridColsClass =
    zoomPct <= 75
      ? 'grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6'
      : zoomPct <= 100
        ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4'
        : zoomPct <= 150
          ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3'
          : zoomPct <= 200
            ? 'grid-cols-1 md:grid-cols-2'
            : 'grid-cols-1';

  const gridBaseWidth = zoomPct <= 75 ? 150 : zoomPct === 100 ? 170 : 210;
  const gridRenderWidth = Math.round(gridBaseWidth * (zoomPct / 100));
  const singleRenderWidth = Math.round(480 * (zoomPct / 100));
  const splitRenderWidth = Math.round(340 * (zoomPct / 100));

  const effectiveSourceUrl =
    compareMode === 'before' && compareUrl ? compareUrl : primaryUrl;
  const effectiveNumPages =
    compareMode === 'before' && compareUrl ? compareNumPages : primaryNumPages;
  const effectiveError =
    compareMode === 'before' && compareUrl ? compareError : primaryError;

  const singlePageNum = activeSequence[safeSingleIdx] ?? 1;
  const splitMaxPages = Math.max(compareNumPages, primaryNumPages, 1);
  const splitPageNum = Math.min(safeSingleIdx + 1, splitMaxPages);

  return (
    <section
      aria-label={resolvedTitle}
      className={`w-full border border-[#E2E8F0] rounded-2xl bg-[#F4F7FB] overflow-hidden text-start ${className}`}
    >
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 py-3 bg-white border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center shrink-0">
            <Eye className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs sm:text-sm font-bold text-[#102A56] truncate">{resolvedTitle}</h4>
            <p className="text-[11px] text-[#64748B] font-mono tabular-nums truncate">
              {subtitle ||
                (effectiveNumPages > 0
                  ? isAr
                    ? `${totalSeqPages} ${totalSeqPages === 1 ? 'صفحة' : 'صفحات'}`
                    : `${totalSeqPages} ${totalSeqPages === 1 ? 'page' : 'pages'}`
                  : isAr
                    ? 'جارٍ تحميل الصفحات...'
                    : 'Loading pages...')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isOpen && headerActions}

          {/* Before / After / Side-by-Side Switcher (when compareFile is provided) */}
          {isOpen && hasCompare && (
            <div
              role="group"
              aria-label={isAr ? 'المقارنة قبل وبعد' : 'Compare before and after'}
              className="inline-flex items-center p-0.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[11px] font-medium"
            >
              <button
                type="button"
                onClick={() => setCompareMode('after')}
                className={`px-2.5 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  compareMode === 'after'
                    ? 'bg-white text-[#102A56] shadow-xs font-bold'
                    : 'text-[#64748B] hover:text-[#102A56]'
                }`}
              >
                {resolvedAfterLabel}
              </button>
              <button
                type="button"
                onClick={() => setCompareMode('before')}
                className={`px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
                  compareMode === 'before'
                    ? 'bg-white text-slate-900 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {resolvedBeforeLabel}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompareMode('split');
                  setSingleSeqIndex(0);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded transition-colors whitespace-nowrap cursor-pointer ${
                  compareMode === 'split'
                    ? 'bg-white text-blue-700 shadow-xs font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Columns2 className="w-3 h-3" />
                <span>{isAr ? 'جنباً إلى جنب' : 'Side-by-Side'}</span>
              </button>
            </div>
          )}

          {/* Grid vs Single Page View Switcher */}
          {isOpen && compareMode !== 'split' && (
            <div
              role="group"
              aria-label={isAr ? 'نمط العرض' : 'Preview layout'}
              className="inline-flex items-center p-0.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[11px] font-medium"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-white text-[#102A56] shadow-xs font-bold'
                    : 'text-[#64748B] hover:text-[#102A56]'
                }`}
              >
                <Grid2x2 className="w-3 h-3" />
                <span>{isAr ? 'شبكة' : 'Grid'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('single')}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  viewMode === 'single'
                    ? 'bg-white text-[#102A56] shadow-xs font-bold'
                    : 'text-[#64748B] hover:text-[#102A56]'
                }`}
              >
                <Maximize2 className="w-3 h-3" />
                <span>{isAr ? 'صفحة واحدة' : 'Single'}</span>
              </button>
            </div>
          )}

          {/* Zoom Controls (+/-) */}
          {isOpen && (
            <div
              role="group"
              aria-label={isAr ? 'أدوات التكبير' : 'Zoom controls'}
              className="inline-flex items-center p-0.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[11px] font-medium"
            >
              <button
                type="button"
                disabled={zoomPct <= ZOOM_STEPS[0]}
                onClick={handleZoomOut}
                aria-label={isAr ? 'تصغير' : 'Zoom out'}
                title={isAr ? 'تصغير' : 'Zoom out'}
                className="p-1.5 rounded-md text-[#17243A] hover:bg-white hover:text-[#2563EB] disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleZoomReset}
                disabled={zoomPct === 100}
                aria-label={
                  isAr
                    ? `التكبير ${zoomPct}%، انقر لإعادة الضبط إلى 100%`
                    : `Zoom ${zoomPct}%, click to reset to 100%`
                }
                title={
                  zoomPct === 100
                    ? isAr
                      ? 'مستوى التكبير'
                      : 'Zoom level'
                    : isAr
                      ? 'إعادة التكبير إلى 100%'
                      : 'Reset zoom to 100%'
                }
                className="px-1.5 py-0.5 font-mono tabular-nums text-[11px] text-[#102A56] font-semibold min-w-[42px] text-center rounded-md hover:bg-white disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-default"
              >
                {zoomPct}%
              </button>
              <button
                type="button"
                disabled={zoomPct >= ZOOM_STEPS[ZOOM_STEPS.length - 1]}
                onClick={handleZoomIn}
                aria-label={isAr ? 'تكبير' : 'Zoom in'}
                title={isAr ? 'تكبير' : 'Zoom in'}
                className="p-1.5 rounded-md text-[#17243A] hover:bg-white hover:text-[#2563EB] disabled:opacity-40 disabled:hover:bg-transparent transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Collapsible Toggle */}
          {collapsible && (
            <button
              type="button"
              onClick={() => setIsOpen((v) => !v)}
              aria-expanded={isOpen}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#102A56] hover:text-[#2563EB] bg-white hover:bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg transition-colors whitespace-nowrap cursor-pointer"
            >
              {isOpen ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إخفاء المعاينة' : 'Hide Preview'}</span>
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  <span>{isAr ? 'عرض المعاينة' : 'Show Preview'}</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Preview Body */}
      {isOpen && (
        <div className="p-3.5 sm:p-4 space-y-3">
          {/* Side-by-Side Comparison View */}
          {compareMode === 'split' && hasCompare && primaryUrl && compareUrl ? (
            <div className="space-y-3">
              {/* Navigation Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={splitPageNum <= 1}
                    onClick={() => setSingleSeqIndex((i) => Math.max(0, i - 1))}
                    aria-label={isAr ? 'صفحة المقارنة السابقة' : 'Previous comparison page'}
                    className="p-1 border border-[#E2E8F0] rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                  <span className="font-mono tabular-nums text-[#17243A] px-1.5">
                    {isAr ? `صفحة ${splitPageNum} / ${splitMaxPages}` : `Page ${splitPageNum} / ${splitMaxPages}`}
                  </span>
                  <button
                    type="button"
                    disabled={splitPageNum >= splitMaxPages}
                    onClick={() =>
                      setSingleSeqIndex((i) => Math.min(splitMaxPages - 1, i + 1))
                    }
                    aria-label={isAr ? 'صفحة المقارنة التالية' : 'Next comparison page'}
                    className="p-1 border border-[#E2E8F0] rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                  </button>
                </div>
                <span className="text-[11px] font-mono tabular-nums text-[#64748B]">
                  {isAr ? `التكبير ${zoomPct}%` : `Zoom ${zoomPct}%`}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Before (Original) */}
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3 flex flex-col items-center">
                  <div className="w-full flex items-center justify-between text-xs pb-2 mb-2 border-b border-[#E2E8F0]">
                    <span className="font-semibold text-[#17243A]">{resolvedBeforeLabel}</span>
                    <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
                      {compareNumPages > 0
                        ? isAr
                          ? `${compareNumPages} صفحة`
                          : `${compareNumPages} pages`
                        : '...'}
                    </span>
                  </div>
                  <div
                    className={`w-full overflow-auto max-h-[480px] bg-[#F4F7FB] rounded-lg p-2 [&_canvas]:shadow-xs ${
                      zoomPct <= 100 ? '[&_canvas]:!max-w-full [&_canvas]:!h-auto' : ''
                    }`}
                  >
                    <div className="min-w-full w-fit flex justify-center">
                      <Document
                        file={compareUrl}
                        options={PDFJS_DOCUMENT_OPTIONS}
                        suspense={false}
                        onLoadSuccess={(pdf) => {
                          setCompareNumPages(pdf.numPages);
                          setCompareError(null);
                        }}
                        onLoadError={(err) => setCompareError(err.message)}
                        loading={
                          <div className="flex items-center gap-2 py-12 text-xs text-slate-500">
                            <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                            <span>{isAr ? 'جارٍ تحميل ملف PDF الأصلي...' : 'Loading original PDF...'}</span>
                          </div>
                        }
                        error={
                          <div className="flex items-center gap-2 py-8 px-3 text-xs text-red-700">
                            <AlertCircle className="w-4 h-4 shrink-0" />
                            <span>{compareError || (isAr ? 'تعذّر تحميل ملف PDF الأصلي.' : 'Could not load original PDF.')}</span>
                          </div>
                        }
                      >
                        {splitPageNum <= (compareNumPages || 1) ? (
                          <Page
                            pageNumber={splitPageNum}
                            width={splitRenderWidth}
                            renderTextLayer={false}
                            renderAnnotationLayer={false}
                            suspense={false}
                            loading={
                              <div className="py-12 text-xs text-slate-400">
                                {isAr ? 'جارٍ عرض الصفحة...' : 'Rendering page...'}
                              </div>
                            }
                          />
                        ) : (
                          <div className="py-16 px-4 text-center text-xs text-slate-500">
                            {isAr
                              ? `لا توجد صفحة رقم ${splitPageNum} في المستند الأصلي.`
                              : `No page ${splitPageNum} in original document.`}
                          </div>
                        )}
                      </Document>
                    </div>
                  </div>
                </div>

                {/* After Changes */}
                <div className="bg-white border border-[#2563EB]/40 rounded-xl p-3 flex flex-col items-center">
                  <div className="w-full flex items-center justify-between text-xs pb-2 mb-2 border-b border-[#E2E8F0]">
                    <span className="font-semibold text-[#102A56]">{resolvedAfterLabel}</span>
                    <span className="font-mono tabular-nums text-[11px] text-[#64748B]">
                      {primaryNumPages > 0
                        ? isAr
                          ? `${primaryNumPages} صفحة`
                          : `${primaryNumPages} pages`
                        : '...'}
                    </span>
                  </div>
                  <div
                    className={`w-full overflow-auto max-h-[480px] bg-[#F4F7FB] rounded-lg p-2 [&_canvas]:shadow-xs ${
                      zoomPct <= 100 ? '[&_canvas]:!max-w-full [&_canvas]:!h-auto' : ''
                    }`}
                  >
                    <div className="min-w-full w-fit flex justify-center">
                    <Document
                      file={primaryUrl}
                      options={PDFJS_DOCUMENT_OPTIONS}
                      suspense={false}
                      onLoadSuccess={handlePrimaryLoadSuccess}
                      onLoadError={(err) => setPrimaryError(err.message)}
                      loading={
                        <div className="flex items-center gap-2 py-12 text-xs text-slate-500">
                          <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                          <span>{isAr ? 'جارٍ تحميل ملف PDF المعالَج...' : 'Loading processed PDF...'}</span>
                        </div>
                      }
                      error={
                        <div className="flex items-center gap-2 py-8 px-3 text-xs text-red-700">
                          <AlertCircle className="w-4 h-4 shrink-0" />
                          <span>{primaryError || (isAr ? 'تعذّر تحميل ملف PDF المعالَج.' : 'Could not load processed PDF.')}</span>
                        </div>
                      }
                    >
                      {splitPageNum <= (primaryNumPages || 1) ? (
                        <Page
                          pageNumber={splitPageNum}
                          width={splitRenderWidth}
                          renderTextLayer={false}
                          renderAnnotationLayer={false}
                          suspense={false}
                          loading={
                            <div className="py-12 text-xs text-slate-400">
                              {isAr ? 'جارٍ عرض الصفحة...' : 'Rendering page...'}
                            </div>
                          }
                        />
                      ) : (
                        <div className="py-16 px-4 text-center text-xs text-slate-500">
                          {isAr
                            ? `تمت إزالة الصفحة ${splitPageNum} من الناتج (${primaryNumPages} صفحة إجمالاً).`
                            : `Page ${splitPageNum} removed in output (${primaryNumPages} page${
                                primaryNumPages === 1 ? '' : 's'
                              } total).`}
                        </div>
                      )}
                    </Document>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* Single Document View (Grid or Single-Page Reader) */
            effectiveSourceUrl && (
              <Document
                file={effectiveSourceUrl}
                options={PDFJS_DOCUMENT_OPTIONS}
                suspense={false}
                onLoadSuccess={(pdf) => {
                  if (compareMode === 'before' && hasCompare) {
                    setCompareNumPages(pdf.numPages);
                    setCompareError(null);
                  } else {
                    handlePrimaryLoadSuccess(pdf);
                  }
                }}
                onLoadError={(err) => {
                  if (compareMode === 'before' && hasCompare) {
                    setCompareError(err.message);
                  } else {
                    setPrimaryError(err.message);
                  }
                }}
                loading={
                  <div className="flex items-center justify-center gap-2 py-10 text-xs text-slate-500">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    <span>
                      {isAr
                        ? 'جارٍ عرض معاينة PDF في ذاكرة المتصفح...'
                        : 'Rendering PDF preview in browser memory...'}
                    </span>
                  </div>
                }
                error={
                  <div
                    role="alert"
                    className="p-3 bg-red-50 border border-red-200 rounded-md flex items-center gap-2 text-xs text-red-700"
                  >
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>
                      {effectiveError
                        ? localizeToolErrorMessage(effectiveError, isAr ? 'ar' : 'en')
                        : isAr
                          ? 'تعذّر عرض معاينة PDF.'
                          : 'Unable to render PDF preview.'}
                    </span>
                  </div>
                }
              >
                {effectiveNumPages > 0 && viewMode === 'grid' && (
                  <div className="space-y-3">
                    <div className={`grid ${gridColsClass} gap-3`}>
                      {visibleSlice.map((pageNum, localIdx) => {
                        const seqIndex = chunkStart + localIdx;
                        const isMarked =
                          compareMode !== 'before' && markedSet.has(pageNum);
                        const extraRot =
                          compareMode !== 'before' && getPageExtraRotation
                            ? getPageExtraRotation(pageNum)
                            : 0;
                        const baseRot = primaryBaseRotations[pageNum];
                        const resolvedRotate =
                          extraRot !== 0
                            ? normalizeAngle((baseRot ?? 0) + extraRot)
                            : undefined;

                        const borderClass = isMarked
                          ? markVariant === 'delete'
                            ? 'border-red-400 bg-red-50/40 ring-1 ring-red-300'
                            : 'border-[#2563EB] bg-[#EFF6FF]/60 ring-1 ring-[#2563EB]'
                          : 'border-[#E2E8F0] bg-white hover:border-[#2563EB]/60';

                        const label = getPageLabel
                          ? getPageLabel(pageNum, seqIndex)
                          : isAr
                            ? `صفحة ${pageNum}`
                            : `Page ${pageNum}`;

                        const canDragReorder = Boolean(onReorderSequence && compareMode !== 'before' && totalSeqPages > 1);
                        const isDraggingCard = dragSeqFrom === seqIndex;
                        const isDropTargetCard =
                          dragSeqOver === seqIndex && dragSeqFrom !== null && dragSeqFrom !== seqIndex;

                        return (
                          <div
                            key={`${pageNum}-${seqIndex}`}
                            draggable={canDragReorder}
                            data-preview-seq={seqIndex}
                            onDragStart={(e) => {
                              if (!canDragReorder) return;
                              setDragSeqFrom(seqIndex);
                              e.dataTransfer.effectAllowed = 'move';
                              e.dataTransfer.setData('text/plain', String(seqIndex));
                            }}
                            onDragOver={(e) => {
                              if (!canDragReorder || dragSeqFrom === null) return;
                              e.preventDefault();
                              e.dataTransfer.dropEffect = 'move';
                              if (dragSeqOver !== seqIndex) {
                                setDragSeqOver(seqIndex);
                              }
                            }}
                            onDragLeave={() => {
                              if (dragSeqOver === seqIndex) setDragSeqOver(null);
                            }}
                            onDrop={(e) => {
                              if (!canDragReorder || !onReorderSequence) return;
                              e.preventDefault();
                              const parsed = Number(e.dataTransfer.getData('text/plain'));
                              const fromIdx =
                                dragSeqFrom !== null ? dragSeqFrom : Number.isFinite(parsed) ? parsed : -1;
                              if (fromIdx >= 0 && fromIdx !== seqIndex) {
                                onReorderSequence(fromIdx, seqIndex);
                              }
                              setDragSeqFrom(null);
                              setDragSeqOver(null);
                            }}
                            onDragEnd={() => {
                              setDragSeqFrom(null);
                              setDragSeqOver(null);
                            }}
                            className={`rounded-xl border p-2.5 flex flex-col justify-between transition-all ${
                              canDragReorder ? 'cursor-grab active:cursor-grabbing' : ''
                            } ${
                              isDropTargetCard
                                ? 'border-[#2563EB] bg-[#EFF6FF] ring-2 ring-[#2563EB]/40'
                                : isDraggingCard
                                  ? `${borderClass} opacity-60`
                                  : borderClass
                            }`}
                          >
                            {/* Interactive Thumbnail Surface */}
                            <div className="relative group">
                              <div
                                className={`w-full bg-slate-100 rounded border border-slate-200/80 p-1 [&_canvas]:shadow-xs ${
                                  zoomPct <= 100
                                    ? 'aspect-[3/4] overflow-hidden flex items-center justify-center [&_canvas]:!max-w-full [&_canvas]:!max-h-full [&_canvas]:!w-auto [&_canvas]:!h-auto'
                                    : 'max-h-[420px] overflow-auto'
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (onPageClick && compareMode !== 'before') {
                                      onPageClick(pageNum, seqIndex);
                                    } else {
                                      setSingleSeqIndex(seqIndex);
                                      setViewMode('single');
                                    }
                                  }}
                                  aria-label={
                                    onPageClick && compareMode !== 'before'
                                      ? isAr
                                        ? `${label} (${isMarked ? 'محددة' : 'غير محددة'})`
                                        : `${label} (${isMarked ? 'selected' : 'unselected'})`
                                      : isAr
                                        ? `فحص ${label}`
                                        : `Inspect ${label}`
                                  }
                                  className={`cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-600 ${
                                    zoomPct <= 100
                                      ? 'w-full h-full flex items-center justify-center'
                                      : 'min-w-full w-fit mx-auto flex justify-center'
                                  }`}
                                >
                                  <Page
                                    pageNumber={pageNum}
                                    width={gridRenderWidth}
                                    rotate={resolvedRotate}
                                    renderTextLayer={false}
                                    renderAnnotationLayer={false}
                                    suspense={false}
                                    loading={
                                      <Loader2 className="w-4 h-4 animate-spin text-slate-400" />
                                    }
                                    error={
                                      <span className="text-[10px] text-red-600 px-1 text-center">
                                        {isAr ? 'خطأ في العرض' : 'Render error'}
                                      </span>
                                    }
                                  />
                                </button>
                              </div>

                              {/* Subtle visual status tag when marked or rotated */}
                              {isMarked && markBadgeText && (
                                <span
                                  className={`pointer-events-none absolute top-1.5 start-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold shadow-xs ${
                                    markVariant === 'delete'
                                      ? 'bg-red-600 text-white'
                                      : 'bg-blue-600 text-white'
                                  }`}
                                >
                                  {markVariant === 'delete' ? (
                                    <Trash2 className="w-2.5 h-2.5" />
                                  ) : extraRot > 0 ? (
                                    <RotateCw className="w-2.5 h-2.5" />
                                  ) : (
                                    <Check className="w-2.5 h-2.5" />
                                  )}
                                  <span>{markBadgeText}</span>
                                </span>
                              )}

                              {!isMarked && unmarkedBadgeText && (
                                <span className="pointer-events-none absolute top-1.5 start-1.5 px-1.5 py-0.5 rounded text-[10px] font-medium bg-slate-800/75 text-white">
                                  {unmarkedBadgeText}
                                </span>
                              )}

                              {extraRot > 0 && !(isMarked && markBadgeText) && (
                                <span className="pointer-events-none absolute top-1.5 start-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] font-semibold font-mono bg-blue-600 text-white shadow-xs">
                                  <RotateCw className="w-2.5 h-2.5" />
                                  +{extraRot}°
                                </span>
                              )}

                              {/* Quick-inspect zoom trigger when card click toggles selection */}
                              {onPageClick && compareMode !== 'before' && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSingleSeqIndex(seqIndex);
                                    setViewMode('single');
                                  }}
                                  aria-label={isAr ? `تكبير وفحص ${label}` : `Zoom inspect ${label}`}
                                  title={isAr ? 'فحص الصفحة بالكامل' : 'Inspect full page'}
                                  className="absolute top-1.5 end-1.5 p-1 rounded bg-white/95 border border-slate-300 text-slate-600 hover:text-blue-700 opacity-85 hover:opacity-100 shadow-xs cursor-pointer"
                                >
                                  <Maximize2 className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            {/* Footer Caption & Optional Per-Page Controls */}
                            <div className="pt-2 space-y-1.5">
                              <div className="flex items-center justify-between gap-1 text-[11px] font-mono tabular-nums">
                                <span className="inline-flex items-center gap-1 font-semibold text-slate-800 truncate">
                                  {canDragReorder && (
                                    <GripVertical className="w-3 h-3 text-slate-400 shrink-0" aria-hidden="true" />
                                  )}
                                  <span className="truncate">{label}</span>
                                </span>
                                <span className="text-slate-400 shrink-0">
                                  #{seqIndex + 1}
                                </span>
                              </div>
                              {compareMode !== 'before' &&
                                renderPageActions &&
                                renderPageActions(pageNum, seqIndex, totalSeqPages)}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Grid Pagination Bar */}
                    {totalChunks > 1 && (
                      <div className="flex items-center justify-between pt-2.5 border-t border-[#E2E8F0] text-xs">
                        <span className="text-[#64748B] font-mono tabular-nums">
                          {isAr
                            ? `عرض ${chunkStart + 1}–${Math.min(chunkStart + GRID_PAGE_SIZE, totalSeqPages)} من ${totalSeqPages}`
                            : `Showing ${chunkStart + 1}–${Math.min(chunkStart + GRID_PAGE_SIZE, totalSeqPages)} of ${totalSeqPages}`}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={safeGridChunk === 0}
                            onClick={() => setGridChunk((c) => Math.max(0, c - 1))}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer"
                          >
                            <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                            <span>{isAr ? 'السابق' : 'Prev'}</span>
                          </button>
                          <button
                            type="button"
                            disabled={safeGridChunk >= totalChunks - 1}
                            onClick={() => setGridChunk((c) => Math.min(totalChunks - 1, c + 1))}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer"
                          >
                            <span>{isAr ? 'التالي' : 'Next'}</span>
                            <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {effectiveNumPages > 0 && viewMode === 'single' && (
                  <div className="space-y-3">
                    {/* Reader Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-[#E2E8F0] rounded-xl px-3 py-2 text-xs">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={safeSingleIdx <= 0}
                          onClick={() => setSingleSeqIndex((i) => Math.max(0, i - 1))}
                          aria-label={isAr ? 'الصفحة السابقة' : 'Previous page'}
                          className="p-1 border border-[#E2E8F0] rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronLeft className="w-3.5 h-3.5 rtl:rotate-180" />
                        </button>
                        <span className="font-mono tabular-nums text-[#17243A] px-1.5">
                          {getPageLabel
                            ? getPageLabel(singlePageNum, safeSingleIdx)
                            : isAr
                              ? `صفحة ${singlePageNum}`
                              : `Page ${singlePageNum}`}{' '}
                          ({safeSingleIdx + 1} / {totalSeqPages})
                        </span>
                        <button
                          type="button"
                          disabled={safeSingleIdx >= totalSeqPages - 1}
                          onClick={() =>
                            setSingleSeqIndex((i) => Math.min(totalSeqPages - 1, i + 1))
                          }
                          aria-label={isAr ? 'الصفحة التالية' : 'Next page'}
                          className="p-1 border border-[#E2E8F0] rounded-lg hover:bg-[#F4F7FB] disabled:opacity-40 cursor-pointer"
                        >
                          <ChevronRight className="w-3.5 h-3.5 rtl:rotate-180" />
                        </button>
                      </div>

                      <div className="flex items-center gap-2">
                        {onPageClick && compareMode !== 'before' && (
                          <button
                            type="button"
                            onClick={() => onPageClick(singlePageNum, safeSingleIdx)}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                              markedSet.has(singlePageNum)
                                ? markVariant === 'delete'
                                  ? 'bg-red-600 text-white border-red-600'
                                  : 'bg-[#2563EB] text-white border-[#2563EB]'
                                : 'bg-white text-[#17243A] border-[#E2E8F0] hover:bg-[#F4F7FB]'
                            }`}
                          >
                            {markedSet.has(singlePageNum)
                              ? markBadgeText || (isAr ? 'محددة' : 'Selected')
                              : markVariant === 'delete'
                                ? isAr
                                  ? 'تحديد للحذف'
                                  : 'Mark to Delete'
                                : isAr
                                  ? 'تحديد الصفحة'
                                  : 'Select Page'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Centered Full Page Canvas */}
                    <div
                      className={`w-full overflow-auto max-h-[540px] bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-3 [&_canvas]:shadow-sm ${
                        zoomPct <= 100 ? '[&_canvas]:!max-w-full [&_canvas]:!h-auto' : ''
                      }`}
                    >
                      <div className="min-w-full w-fit flex justify-center">
                        <Page
                          pageNumber={singlePageNum}
                          width={singleRenderWidth}
                          rotate={
                            compareMode !== 'before' && getPageExtraRotation
                              ? getPageExtraRotation(singlePageNum) !== 0
                                ? normalizeAngle(
                                    (primaryBaseRotations[singlePageNum] ?? 0) +
                                      getPageExtraRotation(singlePageNum)
                                  )
                                : undefined
                              : undefined
                          }
                          renderTextLayer={false}
                          renderAnnotationLayer={false}
                          suspense={false}
                          loading={
                            <div className="py-16 flex items-center gap-2 text-xs text-slate-500">
                              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                              <span>
                                {isAr
                                  ? `جارٍ عرض الصفحة ${singlePageNum}...`
                                  : `Rendering page ${singlePageNum}...`}
                              </span>
                            </div>
                          }
                        />
                      </div>
                    </div>
                  </div>
                )}
              </Document>
            )
          )}
        </div>
      )}
    </section>
  );
};
