import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileDiff,
  FileText,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ComparePageDiffResult,
  ComparePdfReport,
  ProcessingFile,
} from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { comparePdfDocuments } from '../../lib/comparePdfs';
import {
  formatBytes,
  getPdfPageCount,
  openUnencryptedPdfJsDocument,
  readFileAsArrayBuffer,
} from '../../lib/pdfUtils';
import {
  checkProcessingMemoryGuard,
  validateSelectedFiles,
} from '../../lib/fileValidation';
import { createSampleComparisonPair } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

export const ComparePdfsTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';

  const [fileA, setFileA] = useState<ProcessingFile | null>(null);
  const [fileB, setFileB] = useState<ProcessingFile | null>(null);
  const [status, setStatus] = useState<'idle' | 'processing' | 'compared' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 10, message: '' });
  const [report, setReport] = useState<ComparePdfReport | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<'text' | 'visual'>('text');
  const [onlyModified, setOnlyModified] = useState<boolean>(false);
  const [activeVisualPage, setActiveVisualPage] = useState<number>(1);
  const [pixelDiffPercent, setPixelDiffPercent] = useState<number | null>(null);
  const [visualLoading, setVisualLoading] = useState<boolean>(false);

  const canvasARef = useRef<HTMLCanvasElement | null>(null);
  const canvasBRef = useRef<HTMLCanvasElement | null>(null);
  const canvasDiffRef = useRef<HTMLCanvasElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleSelectSlot = async (slot: 'A' | 'B', incomingFiles: File[]) => {
    if (status === 'processing') return;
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
    let pageCount = 1;
    try {
      pageCount = await getPdfPageCount(selected);
    } catch (err: any) {
      setErrorMessage(
        err?.message || (isAr ? 'تعذرت قراءة ملف PDF.' : 'Failed to read PDF file.')
      );
      return;
    }

    const item: ProcessingFile = {
      id: `${slot}-${selected.name}-${Date.now()}`,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
      pageCount,
    };

    if (slot === 'A') {
      setFileA(item);
    } else {
      setFileB(item);
    }
    setReport(null);
    if (status === 'compared' || status === 'error') {
      setStatus('idle');
    }
  };

  const handleLoadSamplePair = async () => {
    if (status === 'processing') return;
    setErrorMessage(null);
    trackSampleUse('compare-pdfs');
    try {
      const pair = await createSampleComparisonPair();
      const [pagesA, pagesB] = await Promise.all([
        getPdfPageCount(pair.fileA),
        getPdfPageCount(pair.fileB),
      ]);
      setFileA({
        id: `sample-a-${Date.now()}`,
        file: pair.fileA,
        name: pair.fileA.name,
        size: pair.fileA.size,
        type: pair.fileA.type,
        pageCount: pagesA,
      });
      setFileB({
        id: `sample-b-${Date.now()}`,
        file: pair.fileB,
        name: pair.fileB.name,
        size: pair.fileB.size,
        type: pair.fileB.type,
        pageCount: pagesB,
      });
      setReport(null);
      setStatus('idle');
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء عينة المقارنة: ${err?.message || ''}`
          : `Could not generate sample PDF pair: ${err?.message || ''}`
      );
    }
  };

  const handleSwapFiles = () => {
    if (!fileA && !fileB) return;
    setFileA(fileB);
    setFileB(fileA);
    setReport(null);
    setStatus('idle');
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
  };

  const handleCompare = async () => {
    if (!fileA || !fileB) return;

    const memoryGuard = checkProcessingMemoryGuard([fileA, fileB], language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('compare-pdfs', 'MemoryGuardExceeded');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 10, message: t('progress.processing') });
    trackToolStart('compare-pdfs');
    const startTime = Date.now();

    try {
      const nextReport = await comparePdfDocuments(
        fileA,
        fileB,
        { language: langCode },
        (curr, tot, msg) => setProgress({ current: curr, total: tot, message: msg }),
        controller.signal
      );
      setReport(nextReport);
      setActiveVisualPage(1);
      setStatus('compared');
      trackToolSuccess('compare-pdfs', {
        durationMs: Date.now() - startTime,
        pageCount: nextReport.maxPages,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء مقارنة المستندات. الملفان ما زالا محمّلين.'
            : 'PDF comparison cancelled. Both documents remain loaded.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(
        err?.message || (isAr ? 'فشل تحليل الفروقات بين الملفين.' : 'Failed to compare PDF documents.')
      );
      trackToolError('compare-pdfs', err?.name || 'CompareError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setFileA(null);
    setFileB(null);
    setReport(null);
    setStatus('idle');
    setErrorMessage(null);
    setPixelDiffPercent(null);
  };

  // Visual Side-by-Side + Pixel Difference Canvas Effect
  useEffect(() => {
    if (status !== 'compared' || viewMode !== 'visual' || !fileA || !fileB || !report) {
      return;
    }

    let cancelled = false;
    setVisualLoading(true);
    setPixelDiffPercent(null);

    const renderVisualDiff = async () => {
      const [bufA, bufB] = await Promise.all([
        readFileAsArrayBuffer(fileA.file),
        readFileAsArrayBuffer(fileB.file),
      ]);
      if (cancelled) return;

      const [handleA, handleB] = await Promise.all([
        openUnencryptedPdfJsDocument(bufA),
        openUnencryptedPdfJsDocument(bufB),
      ]);

      try {
        const canvasA = canvasARef.current;
        const canvasB = canvasBRef.current;
        const canvasDiff = canvasDiffRef.current;
        if (!canvasA || !canvasB || !canvasDiff || cancelled) return;

        const targetScale = 1.25;
        const hasA = activeVisualPage <= handleA.doc.numPages;
        const hasB = activeVisualPage <= handleB.doc.numPages;

        let widthA = 420;
        let heightA = 540;
        if (hasA) {
          const pA = await handleA.doc.getPage(activeVisualPage);
          const vpA = pA.getViewport({ scale: targetScale });
          widthA = Math.max(1, Math.round(vpA.width));
          heightA = Math.max(1, Math.round(vpA.height));
          canvasA.width = widthA;
          canvasA.height = heightA;
          const ctxA = canvasA.getContext('2d');
          if (ctxA) {
            ctxA.fillStyle = '#ffffff';
            ctxA.fillRect(0, 0, widthA, heightA);
            await pA.render({ canvasContext: ctxA, viewport: vpA }).promise;
          }
        } else {
          canvasA.width = widthA;
          canvasA.height = heightA;
          const ctxA = canvasA.getContext('2d');
          if (ctxA) {
            ctxA.fillStyle = '#F8FAFC';
            ctxA.fillRect(0, 0, widthA, heightA);
          }
        }

        if (cancelled) return;

        let widthB = widthA;
        let heightB = heightA;
        if (hasB) {
          const pB = await handleB.doc.getPage(activeVisualPage);
          const vpB = pB.getViewport({ scale: targetScale });
          widthB = Math.max(1, Math.round(vpB.width));
          heightB = Math.max(1, Math.round(vpB.height));
          canvasB.width = widthB;
          canvasB.height = heightB;
          const ctxB = canvasB.getContext('2d');
          if (ctxB) {
            ctxB.fillStyle = '#ffffff';
            ctxB.fillRect(0, 0, widthB, heightB);
            await pB.render({ canvasContext: ctxB, viewport: vpB }).promise;
          }
        } else {
          canvasB.width = widthB;
          canvasB.height = heightB;
          const ctxB = canvasB.getContext('2d');
          if (ctxB) {
            ctxB.fillStyle = '#F8FAFC';
            ctxB.fillRect(0, 0, widthB, heightB);
          }
        }

        if (cancelled) return;

        const diffW = Math.max(canvasA.width, canvasB.width);
        const diffH = Math.max(canvasA.height, canvasB.height);
        canvasDiff.width = diffW;
        canvasDiff.height = diffH;

        const ctxA = canvasA.getContext('2d');
        const ctxB = canvasB.getContext('2d');
        const ctxD = canvasDiff.getContext('2d');
        if (!ctxA || !ctxB || !ctxD) return;

        const dataA = ctxA.getImageData(0, 0, canvasA.width, canvasA.height).data;
        const dataB = ctxB.getImageData(0, 0, canvasB.width, canvasB.height).data;
        const outImg = ctxD.createImageData(diffW, diffH);
        const out = outImg.data;

        let changedPixels = 0;
        const totalPixels = diffW * diffH;

        for (let y = 0; y < diffH; y++) {
          for (let x = 0; x < diffW; x++) {
            const outIdx = (y * diffW + x) * 4;
            const inA = hasA && x < canvasA.width && y < canvasA.height;
            const inB = hasB && x < canvasB.width && y < canvasB.height;
            const idxA = (y * canvasA.width + x) * 4;
            const idxB = (y * canvasB.width + x) * 4;

            const rA = inA ? dataA[idxA] : 255;
            const gA = inA ? dataA[idxA + 1] : 255;
            const bA = inA ? dataA[idxA + 2] : 255;

            const rB = inB ? dataB[idxB] : 255;
            const gB = inB ? dataB[idxB + 1] : 255;
            const bB = inB ? dataB[idxB + 2] : 255;

            const delta = Math.abs(rA - rB) + Math.abs(gA - gB) + Math.abs(bA - bB);
            if (!inA && inB) {
              changedPixels++;
              out[outIdx] = 22;
              out[outIdx + 1] = 163;
              out[outIdx + 2] = 74;
              out[outIdx + 3] = 220;
            } else if (inA && !inB) {
              changedPixels++;
              out[outIdx] = 220;
              out[outIdx + 1] = 38;
              out[outIdx + 2] = 38;
              out[outIdx + 3] = 220;
            } else if (delta > 36) {
              changedPixels++;
              // Highlight differing pixels in vivid crimson / blue tint
              out[outIdx] = 220;
              out[outIdx + 1] = 38;
              out[outIdx + 2] = 38;
              out[outIdx + 3] = 240;
            } else {
              // Muted grayscale background context
              const lum = Math.round((rB + gB + bB) / 3);
              const faded = Math.min(255, Math.round(lum * 0.35 + 165));
              out[outIdx] = faded;
              out[outIdx + 1] = faded;
              out[outIdx + 2] = faded;
              out[outIdx + 3] = 255;
            }
          }
        }

        ctxD.putImageData(outImg, 0, 0);
        if (!cancelled) {
          setPixelDiffPercent(Number(((changedPixels / Math.max(1, totalPixels)) * 100).toFixed(2)));
        }
      } finally {
        await Promise.allSettled([handleA.cleanup(), handleB.cleanup()]);
        if (!cancelled) {
          setVisualLoading(false);
        }
      }
    };

    void renderVisualDiff().catch(() => {
      if (!cancelled) {
        setVisualLoading(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [status, viewMode, activeVisualPage, fileA, fileB, report]);

  const visiblePageDiffs: ComparePageDiffResult[] = useMemo(() => {
    if (!report) return [];
    if (onlyModified) {
      return report.pages.filter((p) => p.status !== 'identical');
    }
    return report.pages;
  }, [report, onlyModified]);

  const handleDownloadSummaryTxt = () => {
    if (!report || !fileA || !fileB) return;
    const lines: string[] = [
      `PDFQuick Local Comparison Report`,
      `Document A: ${fileA.name} (${report.pageCountA} pages)`,
      `Document B: ${fileB.name} (${report.pageCountB} pages)`,
      `Summary: ${report.modifiedPages} modified page(s), ${report.identicalPages} identical page(s), +${report.totalAddedLines} added lines, -${report.totalRemovedLines} removed lines`,
      `------------------------------------------------------------`,
    ];

    for (const page of report.pages) {
      lines.push(`\n=== Page ${page.pageNumber} [${page.status.toUpperCase()}] (+${page.addedLines} / -${page.removedLines}) ===`);
      for (const l of page.lines) {
        const prefix = l.type === 'added' ? '+ ' : l.type === 'removed' ? '- ' : '  ';
        lines.push(`${prefix}${l.text}`);
      }
    }

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pdf-comparison-report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.compare.title')}
        onCancel={handleCancel}
      />
    );
  }

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-6">
      {/* Sample Pair & Dual Slot Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-start">
          <p className="text-sm font-bold text-[#17243A]">
            {isAr ? 'اختر نسختي PDF للمقارنة المحلية' : 'Select Two PDF Documents to Compare'}
          </p>
          <p className="text-xs text-[#64748B]">
            {isAr
              ? 'قارن التعديلات النصية سطراً بسطر والفروقات البصرية بالبكسل داخل ذاكرة المتصفح.'
              : 'Compare text revisions line-by-line and pixel differences side-by-side inside browser RAM.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {fileA && fileB && (
            <button
              type="button"
              onClick={handleSwapFiles}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-semibold text-[#17243A] bg-[#F4F7FB] border border-[#E2E8F0] hover:border-[#2563EB] rounded-xl cursor-pointer transition-colors"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{isAr ? 'تبديل أ ↔ ب' : 'Swap A ↔ B'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleLoadSamplePair}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#102A56] bg-[#EFF6FF] border border-[#BFDBFE] hover:border-[#2563EB] rounded-xl cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>{isAr ? 'تحميل نسختين تجريبيتين (v1 و v2)' : 'Load Sample Pair (v1 vs v2)'}</span>
          </button>
        </div>
      </div>

      {/* Dual Upload Slots */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div data-compare-slot="A" className="space-y-2 text-start">
          <p className="text-xs font-bold text-[#102A56]">
            {isAr ? 'المستند أ (النسخة الأصلية / الأساس)' : 'Document A (Original / Base)'}
          </p>
          {!fileA ? (
            <DropZone
              accept="application/pdf,.pdf"
              multiple={false}
              delegateValidation={true}
              onFilesSelected={(files) => void handleSelectSlot('A', files)}
              helperText={
                isAr ? 'اختر ملف PDF الأول (الأصل).' : 'Select the first PDF version (Base).'
              }
            />
          ) : (
            <div className="flex items-center justify-between p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#17243A] truncate">{fileA.name}</p>
                  <p className="text-[11px] text-[#64748B] font-mono tabular-nums">
                    {formatBytes(fileA.size)} · {fileA.pageCount || 1}{' '}
                    {isAr ? 'صفحات' : 'pages'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFileA(null);
                  setReport(null);
                  setStatus('idle');
                }}
                className="px-3 py-1.5 min-h-[38px] text-xs font-semibold text-[#64748B] hover:text-[#102A56] bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                {isAr ? 'تغيير' : 'Change'}
              </button>
            </div>
          )}
        </div>

        <div data-compare-slot="B" className="space-y-2 text-start">
          <p className="text-xs font-bold text-[#102A56]">
            {isAr ? 'المستند ب (النسخة المعدّلة / الهدف)' : 'Document B (Revised / Target)'}
          </p>
          {!fileB ? (
            <DropZone
              accept="application/pdf,.pdf"
              multiple={false}
              delegateValidation={true}
              onFilesSelected={(files) => void handleSelectSlot('B', files)}
              helperText={
                isAr ? 'اختر ملف PDF الثاني (المعدّل).' : 'Select the second PDF version (Revised).'
              }
            />
          ) : (
            <div className="flex items-center justify-between p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl gap-3">
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#17243A] truncate">{fileB.name}</p>
                  <p className="text-[11px] text-[#64748B] font-mono tabular-nums">
                    {formatBytes(fileB.size)} · {fileB.pageCount || 1}{' '}
                    {isAr ? 'صفحات' : 'pages'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFileB(null);
                  setReport(null);
                  setStatus('idle');
                }}
                className="px-3 py-1.5 min-h-[38px] text-xs font-semibold text-[#64748B] hover:text-[#102A56] bg-white border border-[#E2E8F0] rounded-lg cursor-pointer"
              >
                {isAr ? 'تغيير' : 'Change'}
              </button>
            </div>
          )}
        </div>
      </div>

      <ToolErrorBanner message={errorMessage} />

      {/* Action Bar when both files are ready and not yet compared or re-comparing */}
      {(!report || status !== 'compared') && (
        <ToolActionBar>
          <button
            type="button"
            disabled={!fileA || !fileB}
            onClick={handleCompare}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
          >
            <FileDiff className="w-4 h-4" />
            <span>{t('tool.compare.button')}</span>
          </button>
        </ToolActionBar>
      )}

      {/* Comparison Results Panel */}
      {status === 'compared' && report && (
        <div data-testid="compare-results" className="space-y-6 pt-2 border-t border-[#E2E8F0]">
          {/* Summary Stats Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-start">
            <div className="p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <span className="block text-[11px] font-semibold text-[#64748B]">
                {isAr ? 'صفحات معدّلة' : 'Modified Pages'}
              </span>
              <span className="text-lg font-extrabold text-[#0F172A] tabular-nums">
                {report.modifiedPages} / {report.maxPages}
              </span>
            </div>
            <div className="p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <span className="block text-[11px] font-semibold text-[#64748B]">
                {isAr ? 'صفحات متطابقة' : 'Identical Pages'}
              </span>
              <span className="text-lg font-extrabold text-[#0F172A] tabular-nums">
                {report.identicalPages}
              </span>
            </div>
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl">
              <span className="block text-[11px] font-semibold text-emerald-800">
                {isAr ? 'سطور مضافة (+)' : 'Added Lines (+)'}
              </span>
              <span className="text-lg font-extrabold text-emerald-800 tabular-nums">
                +{report.totalAddedLines}
              </span>
            </div>
            <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl">
              <span className="block text-[11px] font-semibold text-red-700">
                {isAr ? 'سطور محذوفة (-)' : 'Removed Lines (-)'}
              </span>
              <span className="text-lg font-extrabold text-red-700 tabular-nums">
                -{report.totalRemovedLines}
              </span>
            </div>
          </div>

          <QuickPresetBar
            title={isAr ? 'عرض وتصفية الفروقات' : 'Diff View & Page Filter'}
            presets={[
              {
                id: 'compare-mode-text',
                label: isAr ? 'مقارنة النصوص (سطر بسطر)' : 'Text Diff (Line-by-Line)',
                active: viewMode === 'text',
                onSelect: () => setViewMode('text'),
              },
              {
                id: 'compare-mode-visual',
                label: isAr ? 'مقارنة بصرية بالبكسل (Canvas)' : 'Visual Pixel Diff (Canvas)',
                active: viewMode === 'visual',
                onSelect: () => setViewMode('visual'),
              },
              {
                id: 'compare-filter-modified',
                label: onlyModified
                  ? isAr
                    ? 'إظهار كل الصفحات'
                    : 'Show All Pages'
                  : isAr
                    ? 'الصفحات المختلفة فقط'
                    : 'Only Modified Pages',
                active: onlyModified,
                onSelect: () => setOnlyModified((prev) => !prev),
                disabled: viewMode === 'visual',
              },
            ]}
          />

          {viewMode === 'text' ? (
            <div className="space-y-4">
              {visiblePageDiffs.length === 0 ? (
                <div className="p-6 bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl text-center text-xs font-semibold text-[#065F46]">
                  {isAr
                    ? 'المستندان متطابقان تماماً في النص المستخرج عبر كل الصفحات.'
                    : 'Both documents have identical extracted text across all pages.'}
                </div>
              ) : (
                visiblePageDiffs.map((page) => {
                  const statusLabel =
                    page.status === 'identical'
                      ? isAr
                        ? 'متطابقة'
                        : 'Identical'
                      : page.status === 'added-in-b'
                        ? isAr
                          ? 'مضافة في ب'
                          : 'Added in B'
                        : page.status === 'removed-in-a'
                          ? isAr
                            ? 'محذوفة من أ'
                            : 'Only in A'
                          : isAr
                            ? 'معدّلة'
                            : 'Modified';

                  return (
                    <div
                      key={page.pageNumber}
                      data-compare-page={page.pageNumber}
                      className="border border-[#E2E8F0] rounded-2xl overflow-hidden bg-[#F4F7FB] text-start"
                    >
                      <div className="px-4 py-3 border-b border-[#E2E8F0] bg-white flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs font-bold text-[#17243A] tabular-nums">
                          <span>
                            {isAr ? `الصفحة ${page.pageNumber}` : `Page ${page.pageNumber}`}
                          </span>
                          <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                          <span
                            className={
                              page.status === 'identical'
                                ? 'text-[#047857]'
                                : 'text-[#2563EB]'
                            }
                          >
                            {statusLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] font-mono tabular-nums">
                          <span className="text-emerald-800 font-semibold">+{page.addedLines}</span>
                          <span className="text-red-700 font-semibold">-{page.removedLines}</span>
                        </div>
                      </div>

                      {page.lines.length === 0 ? (
                        <p className="p-4 text-xs text-[#64748B]">
                          {isAr
                            ? 'لا يوجد نص مستخرج في هذه الصفحة (قد تكون صفحة مصورة ممسوحة ضوئياً — انتقل إلى المقارنة البصرية بالـ Canvas).'
                            : 'No selectable text detected on this page (it may be scanned imagery — switch to Visual Pixel Diff above).'}
                        </p>
                      ) : (
                        <div className="divide-y divide-[#E2E8F0] font-mono text-xs overflow-x-auto">
                          {page.lines.map((line, lineIdx) => {
                            const rowClass =
                              line.type === 'added'
                                ? 'bg-emerald-50 text-emerald-950'
                                : line.type === 'removed'
                                  ? 'bg-red-50 text-red-950'
                                  : 'bg-white text-[#334155]';
                            const prefix =
                              line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ';
                            return (
                              <div
                                key={`${page.pageNumber}-${lineIdx}`}
                                className={`px-4 py-1.5 flex items-start gap-2.5 ${rowClass}`}
                              >
                                <span className="select-none font-bold shrink-0 w-3">{prefix}</span>
                                <span className="break-words whitespace-pre-wrap flex-1">
                                  {line.text}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            /* Visual Side-by-Side + Pixel Diff Canvas */
            <div data-testid="visual-diff-panel" className="space-y-4 text-start">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
                <div className="flex items-center gap-2 text-xs font-bold text-[#17243A] tabular-nums">
                  <Eye className="w-4 h-4 text-[#2563EB]" />
                  <span>
                    {isAr
                      ? `المعاينة البصرية — الصفحة ${activeVisualPage} من ${report.maxPages}`
                      : `Visual Pixel Comparison — Page ${activeVisualPage} of ${report.maxPages}`}
                  </span>
                  {pixelDiffPercent !== null && (
                    <>
                      <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                      <span className="font-mono text-[#2563EB]">
                        {isAr
                          ? `نسبة الاختلاف البصري: ${pixelDiffPercent}%`
                          : `${pixelDiffPercent}% pixel difference`}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={activeVisualPage <= 1 || visualLoading}
                    onClick={() => setActiveVisualPage((p) => Math.max(1, p - 1))}
                    aria-label={isAr ? 'الصفحة السابقة' : 'Previous page'}
                    className="min-h-[38px] px-3 rounded-lg border border-[#E2E8F0] bg-white text-[#17243A] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4 rtl:rotate-180" />
                  </button>
                  <button
                    type="button"
                    disabled={activeVisualPage >= report.maxPages || visualLoading}
                    onClick={() => setActiveVisualPage((p) => Math.min(report.maxPages, p + 1))}
                    aria-label={isAr ? 'الصفحة التالية' : 'Next page'}
                    className="min-h-[38px] px-3 rounded-lg border border-[#E2E8F0] bg-white text-[#17243A] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4 rtl:rotate-180" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#102A56]">
                    {isAr ? 'المستند أ' : 'Document A'}
                  </p>
                  <canvas
                    ref={canvasARef}
                    className="w-full h-auto border border-[#E2E8F0] rounded-xl bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-[#2563EB]">
                    {isAr ? 'المستند ب' : 'Document B'}
                  </p>
                  <canvas
                    ref={canvasBRef}
                    className="w-full h-auto border border-[#E2E8F0] rounded-xl bg-white"
                  />
                </div>
                <div className="space-y-1.5">
                  <p className="text-xs font-bold text-red-700">
                    {isAr ? 'خريطة اختلاف البكسل (أحمر = تغيير)' : 'Pixel Difference Map (Red = Changed)'}
                  </p>
                  <canvas
                    ref={canvasDiffRef}
                    className="w-full h-auto border border-[#E2E8F0] rounded-xl bg-white"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={handleReset}
              className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[#17243A] bg-[#F4F7FB] border border-[#E2E8F0] hover:border-[#2563EB] rounded-xl cursor-pointer transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{isAr ? 'مقارنة ملفين آخرين' : 'Compare Another Pair'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadSummaryTxt}
              className="min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl shadow-xs cursor-pointer transition-colors"
            >
              <Download className="w-4 h-4" />
              <span>{isAr ? 'تنزيل تقرير المقارنة (.txt)' : 'Download Comparison Report (.txt)'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
