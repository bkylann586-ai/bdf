import React, { useState, useEffect, useRef } from 'react';
import { FileText, Scissors, Layers, FileCheck } from 'lucide-react';
import { ProcessingFile, ProcessingResult, SplitMode } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { LazyPdfPreview } from '../LazyPdfPreview';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { splitPdfFile } from '../../lib/splitPdf';
import { normalizeNumericInput } from '../../lib/fileHelpers';
import {
  formatBytes,
  getPdfPageCount,
  parsePageRange,
  togglePageInRangeString,
} from '../../lib/pdfUtils';
import { checkProcessingMemoryGuard, validateSelectedFiles } from '../../lib/fileValidation';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';

export const SplitPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const { registerDropHandler } = useGlobalDrop();
  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [mode, setMode] = useState<SplitMode>('range');
  const [pageRange, setPageRange] = useState('1');
  const [chunkSizeInput, setChunkSizeInput] = useState('2');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);

  const parsedChunk = parseInt(normalizeNumericInput(chunkSizeInput), 10);
  const maxChunk = Math.max(1, file?.pageCount || 9999);
  const chunkSize = Number.isFinite(parsedChunk) ? Math.min(maxChunk, Math.max(1, parsedChunk)) : 2;

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleFileSelected = async (files: File[]) => {
    if (statusRef.current === 'processing' || statusRef.current === 'success') return;
    if (files.length === 0) return;
    setErrorMessage(null);
    const validation = await validateSelectedFiles(files, {
      accept: 'application/pdf,.pdf',
      multiple: false,
      language,
    });

    const errorParts: string[] = [];
    if (validation.errorMessage) {
      errorParts.push(validation.errorMessage);
    }
    if (validation.validFiles.length === 0) {
      if (errorParts.length > 0) setErrorMessage(errorParts.join(' '));
      return;
    }

    const selected = validation.validFiles[0];
    const id = `${selected.name}-${Date.now()}`;

    let pageCount = 1;
    try {
      pageCount = await getPdfPageCount(selected);
    } catch (e: any) {
      errorParts.push(`${e?.message || t('tool.merge.errReadPdf')}`);
      setErrorMessage(errorParts.join(' '));
      return;
    }

    if (errorParts.length > 0) {
      setErrorMessage(errorParts.join(' '));
    }

    setStatus('idle');
    setResult(null);
    setFile({
      id,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
      pageCount,
    });

    // Provide initial smart range based on document page count
    if (pageCount > 1) {
      setPageRange(`1-${Math.min(2, pageCount)}`);
    } else {
      setPageRange('1');
    }
  };

  // Register with window-wide drag & drop system (disabled during processing/success)
  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFileSelected(dropped);
      },
      t('tool.split.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('split-pdf');
    try {
      const sample = await createSamplePdf('Quarterly Report', 5);
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(t('tool.split.sampleError', { error: err.message }));
    }
  };

  const handleCancelSplit = () => {
    abortControllerRef.current?.abort();
  };

  const handleSplit = async () => {
    if (!file) return;
    const memoryGuard = checkProcessingMemoryGuard([file], language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('split-pdf', 'MemoryGuardExceeded');
      return;
    }
    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 10, message: t('progress.processing') });
    trackToolStart('split-pdf');
    const startTime = Date.now();

    try {
      const splitRes = await splitPdfFile(
        file,
        {
          mode,
          pageRange,
          chunkSize,
        },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
        controller.signal
      );
      setResult(splitRes);
      setStatus('success');
      trackToolSuccess('split-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: file.pageCount,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(t('tool.split.cancelled'));
        return;
      }
      setStatus('error');
      setErrorMessage(err.message || t('tool.split.errFailed'));
      trackToolError('split-pdf', err.name || 'SplitError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStatus('idle');
    setResult(null);
    setFile(null);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        originalFile={file?.file}
        onReset={handleReset}
        title={t('tool.split.successTitle')}
        relatedToolPath="/merge-pdf"
        relatedToolName={t('tool.merge.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.split.title')}
        onCancel={handleCancelSplit}
      />
    );
  }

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
            sampleLabel={t('tool.split.sampleLabel')}
            helperText={t('tool.split.helperText')}
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* File Overview */}
          <div className="flex items-center justify-between p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {formatBytes(file.size)} ·{' '}
                  {t('batchQueue.pagesTotalSummary', {
                    count: file.pageCount ?? 1,
                    noun:
                      (file.pageCount ?? 1) === 1
                        ? t('batchQueue.pageSingular')
                        : t('batchQueue.pagePlural'),
                  })}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 min-h-[36px] text-xs font-semibold text-[#64748B] hover:text-[#102A56] bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-lg shrink-0 cursor-pointer transition-colors"
            >
              {t('tool.split.chooseAnother')}
            </button>
          </div>

          <QuickPresetBar
            presets={[
              {
                id: 'split-cover',
                label: t('tool.split.presetCover'),
                active: mode === 'range' && pageRange === '1',
                onSelect: () => {
                  setMode('range');
                  setPageRange('1');
                },
              },
              {
                id: 'split-first-half',
                label: t('tool.split.presetFirstHalf'),
                disabled: (file.pageCount || 1) < 2,
                active:
                  mode === 'range' &&
                  pageRange === `1-${Math.max(1, Math.ceil((file.pageCount || 1) / 2))}`,
                onSelect: () => {
                  const mid = Math.max(1, Math.ceil((file.pageCount || 1) / 2));
                  setMode('range');
                  setPageRange(`1-${mid}`);
                },
              },
              {
                id: 'split-last',
                label: t('tool.split.presetLastPage', { total: file.pageCount || 1 }),
                active: mode === 'range' && pageRange === String(file.pageCount || 1),
                onSelect: () => {
                  setMode('range');
                  setPageRange(String(file.pageCount || 1));
                },
              },
              {
                id: 'split-all',
                label: t('tool.split.presetEveryPage'),
                active: mode === 'all',
                onSelect: () => setMode('all'),
              },
              {
                id: 'split-every-2',
                label: t('tool.split.presetEveryTwo'),
                active: mode === 'chunk' && chunkSize === 2,
                onSelect: () => {
                  setMode('chunk');
                  setChunkSizeInput('2');
                },
              },
            ]}
          />

          {/* Mode Selector */}
          <div>
            <label className="block text-xs font-semibold text-[#17243A] mb-2">
              {t('tool.split.modeLabel')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setMode('range')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  mode === 'range'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Scissors className={`w-4 h-4 ${mode === 'range' ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span className="text-xs font-bold text-[#17243A]">
                    {t('tool.split.customRangeLabel')}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {t('tool.split.customRangeDesc')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('all')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  mode === 'all'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Layers className={`w-4 h-4 ${mode === 'all' ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span className="text-xs font-bold text-[#17243A]">
                    {t('tool.split.allPagesLabel')}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {t('tool.split.allPagesDesc')}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode('chunk')}
                className={`p-4 text-start border rounded-xl transition-all cursor-pointer ${
                  mode === 'chunk'
                    ? 'border-[#2563EB] bg-[#EFF6FF] ring-1 ring-[#2563EB]'
                    : 'border-[#E2E8F0] hover:border-[#2563EB]/50 bg-white'
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <FileCheck className={`w-4 h-4 ${mode === 'chunk' ? 'text-[#2563EB]' : 'text-[#64748B]'}`} />
                  <span className="text-xs font-bold text-[#17243A]">
                    {t('tool.split.chunkLabel')}
                  </span>
                </div>
                <p className="text-[11px] text-[#64748B] leading-relaxed">
                  {t('tool.split.chunkDesc')}
                </p>
              </button>
            </div>
          </div>

          {/* Mode Configuration Input */}
          <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4">
            {mode === 'range' && (() => {
              const totalDocPages = file.pageCount || 1;
              let previewPages: number[] = [];
              let previewError: string | null = null;
              if (!pageRange.trim()) {
                previewError = t('tool.split.enterOnePage');
              } else {
                try {
                  previewPages = parsePageRange(pageRange, totalDocPages, language).map((i) => i + 1);
                } catch (e: any) {
                  previewError = e?.message || t('tool.split.invalidRange');
                }
              }
              const oddList = Array.from({ length: totalDocPages }, (_, i) => i + 1)
                .filter((p) => p % 2 === 1)
                .join(', ');
              const evenList = Array.from({ length: totalDocPages }, (_, i) => i + 1)
                .filter((p) => p % 2 === 0)
                .join(', ');

              return (
                <div>
                  <label htmlFor="pageRangeInput" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                    {t('tool.split.rangeInputLabel', { total: file.pageCount ?? 1 })}
                  </label>
                  <input
                    id="pageRangeInput"
                    type="text"
                    value={pageRange}
                    onChange={(e) => setPageRange(e.target.value)}
                    className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
                    placeholder={t('tool.split.rangePlaceholder')}
                  />
                  <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px] text-[#64748B]">
                    <span>{t('tool.split.quickFill')}</span>
                    <button
                      type="button"
                      onClick={() => setPageRange('1')}
                      className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                    >
                      {t('tool.split.pageOne')}
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setPageRange(`1-${Math.min(2, totalDocPages)}`)}
                      className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                    >
                      1-{Math.min(2, totalDocPages)}
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => setPageRange(`1-${totalDocPages}`)}
                      className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                    >
                      {t('tool.split.allPagesOpt', { total: totalDocPages })}
                    </button>
                    {totalDocPages >= 2 && (
                      <>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => setPageRange(oddList)}
                          className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                        >
                          {t('tool.split.oddPages')}
                        </button>
                        <span>·</span>
                        <button
                          type="button"
                          onClick={() => setPageRange(evenList)}
                          className="text-[#2563EB] font-semibold hover:underline cursor-pointer"
                        >
                          {t('tool.split.evenPages')}
                        </button>
                      </>
                    )}
                  </div>
                  <p
                    data-split-range-summary="true"
                    className={`mt-2.5 text-xs font-medium ${
                      previewError ? 'text-red-700' : 'text-[#047857]'
                    }`}
                  >
                    {previewError
                      ? previewError
                      : t('tool.split.willExtract', {
                          count: previewPages.length,
                          unit:
                            previewPages.length === 1
                              ? t('batchQueue.pageSingular')
                              : t('batchQueue.pagePlural'),
                          preview:
                            previewPages.slice(0, 8).join(language === 'ar' ? '، ' : ', ') +
                            (previewPages.length > 8 ? '…' : ''),
                        })}
                  </p>
                </div>
              );
            })()}

            {mode === 'all' && (
              <div className="text-xs text-[#64748B]">
                <p className="font-bold text-[#17243A] mb-1">
                  {t('tool.split.singleExtractTitle')}
                </p>
                <p>
                  {t('tool.split.singleExtractDesc', { count: file.pageCount ?? 1 })}
                </p>
              </div>
            )}

            {mode === 'chunk' && (
              <div>
                <label htmlFor="chunkSizeInput" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                  {t('tool.split.pagesPerDoc')}
                </label>
                <div className="flex items-center gap-3">
                  <input
                    id="chunkSizeInput"
                    type="number"
                    min="1"
                    max={file.pageCount || 100}
                    value={chunkSizeInput}
                    onChange={(e) => setChunkSizeInput(e.target.value)}
                    onBlur={() => setChunkSizeInput(String(chunkSize))}
                    className="w-32 min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
                  />
                  <span className="text-xs text-[#64748B] font-mono tabular-nums">
                    {t('tool.split.yieldsFiles', {
                      count: Math.ceil((file.pageCount || 1) / Math.max(1, chunkSize)),
                    })}
                  </span>
                </div>
              </div>
            )}
          </div>

          <LazyPdfPreview
            file={file.file}
            title={t('tool.split.inspectPages')}
            subtitle={
              mode === 'range'
                ? t('tool.split.inspectSubtitle')
                : t('tool.split.pageMeta', {
                    count: file.pageCount ?? 1,
                    unit:
                      (file.pageCount ?? 1) === 1
                        ? t('batchQueue.pageSingular')
                        : t('batchQueue.pagePlural'),
                    name: file.name,
                  })
            }
            markedPageNumbers={(() => {
              if (mode !== 'range' || !pageRange.trim() || !file.pageCount) return [];
              try {
                return parsePageRange(pageRange, file.pageCount, language).map((i) => i + 1);
              } catch {
                return [];
              }
            })()}
            markVariant="select"
            markBadgeText={t('tool.split.markExtract')}
            onPageClick={
              mode === 'range' && file.pageCount
                ? (pageNum) =>
                    setPageRange((prev) =>
                      togglePageInRangeString(prev, pageNum, file.pageCount || 1)
                    )
                : undefined
            }
            collapsible={true}
            defaultOpen={false}
          />

          <ToolErrorBanner message={errorMessage} />

          {/* Action Button */}
          <ToolActionBar
            statusNote={
              mode === 'all'
                ? t('tool.split.outputAllNote', { count: file.pageCount || 1 })
                : mode === 'chunk'
                  ? t('tool.split.outputChunkNote', {
                      count: Math.ceil((file.pageCount || 1) / Math.max(1, chunkSize)),
                    })
                  : undefined
            }
          >
            <button
              type="button"
              onClick={handleSplit}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              {mode === 'range'
                ? t('tool.split.extractSelectedBtn')
                : t('tool.split.splitDownloadBtn')}
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
