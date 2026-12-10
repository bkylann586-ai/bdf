import React, { useState, useEffect, useRef } from 'react';
import { ArrowUp, ArrowDown, Trash2, Plus, AlertCircle, GripVertical } from 'lucide-react';
import { BatchProgressItem, ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { InlineDropTarget } from '../InlineDropTarget';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { PdfPageThumb } from '../PdfPageThumb';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import {
  createBatchProgressItems,
  updateBatchProgressItems,
} from '../../lib/batchProcessing';
import { formatBytes } from '../../lib/fileHelpers';
import { checkProcessingMemoryGuard, validateSelectedFiles } from '../../lib/fileValidation';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';

export const MergePdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [files, setFiles] = useState<ProcessingFile[]>([]);
  const [outputName, setOutputName] = useState('pdfquick-merged.pdf');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [batchProgressItems, setBatchProgressItems] = useState<BatchProgressItem[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState(1);
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const filesRef = useRef<ProcessingFile[]>([]);
  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    filesRef.current = files;
  }, [files]);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const handleFilesSelected = async (newFiles: File[]) => {
    if (statusRef.current === 'processing' || statusRef.current === 'success') return;
    setErrorMessage(null);
    const currentTotalBytes = filesRef.current.reduce((acc, f) => acc + f.size, 0);
    const validation = await validateSelectedFiles(newFiles, {
      accept: 'application/pdf,.pdf',
      multiple: true,
      existingTotalBytes: currentTotalBytes,
      language,
    });

    const errorParts: string[] = [];
    if (validation.errorMessage) {
      errorParts.push(validation.errorMessage);
    }

    const mapped: ProcessingFile[] = [];
    let getPageCountFn: ((f: File) => Promise<number>) | null = null;

    for (const file of validation.validFiles) {
      const id = `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      try {
        if (!getPageCountFn) {
          const mod = await import('../../lib/pdfUtils');
          getPageCountFn = mod.getPdfPageCount;
        }
        const pages = await getPageCountFn(file);
        mapped.push({
          id,
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          pageCount: pages > 0 ? pages : undefined,
        });
      } catch (e: any) {
        errorParts.push(
          `"${file.name}": ${e?.message || (isAr ? 'تعذّرت قراءة ملف PDF.' : 'Failed to read PDF.')}`
        );
      }
    }

    if (errorParts.length > 0) {
      setErrorMessage(errorParts.join(' '));
    }

    if (mapped.length > 0) {
      if (statusRef.current === 'error') {
        setStatus('idle');
      }
      setFiles((prev) => {
        const updated = [...prev, ...mapped];
        filesRef.current = updated;
        return updated;
      });
    }
  };

  // Register with window-wide drag & drop system (disabled during processing/success)
  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFilesSelected(dropped);
      },
      t('tool.merge.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSamples = async () => {
    setErrorMessage(null);
    trackSampleUse('merge-pdf');
    try {
      const { createSamplePdf } = await import('../../lib/sampleFiles');
      const sample1 = await createSamplePdf('Contract Part A', 2);
      const sample2 = await createSamplePdf('Appendix Part B', 2);
      await handleFilesSelected([sample1, sample2]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذّر إنشاء ملفات العينة: ${err.message}`
          : `Could not create sample files: ${err.message}`
      );
    }
  };

  const reorderItem = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      fromIndex < 0 ||
      toIndex < 0 ||
      fromIndex >= files.length ||
      toIndex >= files.length
    ) {
      return;
    }
    setFiles((prev) => {
      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return next;
    });
  };

  const moveItem = (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= files.length) return;
    reorderItem(index, targetIndex);
  };

  const removeItem = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const clearAll = () => {
    setFiles([]);
    setErrorMessage(null);
  };

  const handleCancelMerge = () => {
    abortControllerRef.current?.abort();
  };

  const handleMerge = async () => {
    if (files.length < 2) {
      setErrorMessage(t('tool.merge.minWarning'));
      return;
    }

    const memoryGuard = checkProcessingMemoryGuard(files, language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('merge-pdf', 'MemoryGuardExceeded');
      return;
    }

    setErrorMessage(null);
    setStatus('processing');
    setBatchProgressItems(createBatchProgressItems(files));
    setCurrentFileIndex(1);
    setProgress({
      current: 0,
      total: files.length * 100 + 20,
      message: t('progress.processing'),
    });
    trackToolStart('merge-pdf');
    const startTime = Date.now();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const { mergePdfFiles } = await import('../../lib/mergePdf');
      const mergeRes = await mergePdfFiles(
        files,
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
      setResult(mergeRes);
      setStatus('success');
      trackToolSuccess('merge-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: mergeRes.pageCount,
      });
    } catch (err: any) {
      abortControllerRef.current = null;
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setBatchProgressItems([]);
        setErrorMessage(
          isAr
            ? 'تم إلغاء دمج الدفعة. لا تزال ملفات PDF في القائمة جاهزة.'
            : 'Merge batch was cancelled. Your queued PDFs remain ready.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(
        err.message || (isAr ? 'تعذّر دمج المستندات.' : 'Failed to merge documents.')
      );
      trackToolError('merge-pdf', err.name || 'MergeError');
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setStatus('idle');
    setResult(null);
    setBatchProgressItems([]);
    setFiles([]);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        onReset={handleReset}
        title={t('tool.merge.successTitle')}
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
        operationTitle={t('tool.merge.title')}
        batchItems={batchProgressItems}
        currentFileIndex={currentFileIndex}
        totalFiles={files.length}
        itemLabel={isAr ? 'ملف PDF' : 'PDF'}
        onCancel={handleCancelMerge}
      />
    );
  }

  const totalPages = files.reduce((acc, f) => acc + (f.pageCount || 0), 0);
  const totalBytes = files.reduce((acc, f) => acc + f.size, 0);

  return (
    <div className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)]">
      {files.length === 0 ? (
        <div className="space-y-3">
          <DropZone
            accept="application/pdf,.pdf"
            multiple={true}
            existingTotalBytes={totalBytes}
            delegateValidation={true}
            onFilesSelected={handleFilesSelected}
            onSampleRequested={handleLoadSamples}
            sampleLabel={t('dropzone.sample')}
            helperText={t('dropzone.helper')}
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary & Toolbar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <div>
              <h3 className="text-base font-bold text-[#102A56]">
                {isAr
                  ? `${files.length} ${files.length === 1 ? 'مستند في القائمة' : 'مستندات في القائمة'}`
                  : `${files.length} ${files.length === 1 ? 'Document' : 'Documents'} Queued`}
              </h3>
              <p className="text-xs text-[#64748B] font-mono tabular-nums mt-0.5">
                {isAr
                  ? `الحجم الإجمالي: ${formatBytes(totalBytes)} · إجمالي الصفحات: ${totalPages}`
                  : `Total size: ${formatBytes(totalBytes)} · Total pages: ${totalPages}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-xl transition-colors focus-within:ring-2 focus-within:ring-[#2563EB] focus-within:ring-offset-2">
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t('tool.merge.addMore')}</span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  multiple
                  aria-label={t('tool.merge.addMore')}
                  onChange={(e) => {
                    if (e.target.files) handleFilesSelected(Array.from(e.target.files));
                    e.target.value = '';
                  }}
                  className="sr-only"
                />
              </label>

              <button
                type="button"
                onClick={clearAll}
                className="px-3.5 py-2 min-h-[44px] inline-flex items-center text-xs font-semibold text-[#64748B] hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
              >
                {t('tool.merge.clearAll')}
              </button>
            </div>
          </div>

          <QuickPresetBar
            presets={[
              {
                id: 'merge-sort-az',
                label: isAr ? 'ترتيب أبجدي (أ–ي / A–Z)' : 'Sort A → Z',
                disabled: files.length < 2,
                onSelect: () =>
                  setFiles((prev) => [...prev].sort((a, b) => a.name.localeCompare(b.name))),
              },
              {
                id: 'merge-sort-za',
                label: isAr ? 'ترتيب عكسي (ي–أ / Z–A)' : 'Sort Z → A',
                disabled: files.length < 2,
                onSelect: () =>
                  setFiles((prev) => [...prev].sort((a, b) => b.name.localeCompare(a.name))),
              },
              {
                id: 'merge-reverse',
                label: isAr ? 'عكس الترتيب الحالي' : 'Reverse Order',
                disabled: files.length < 2,
                onSelect: () => setFiles((prev) => [...prev].reverse()),
              },
              {
                id: 'merge-name-clean',
                label: isAr ? 'اسم قياسي (merged-document.pdf)' : 'Standard Name (merged.pdf)',
                active: outputName === 'merged-document.pdf',
                onSelect: () => setOutputName('merged-document.pdf'),
              },
            ]}
          />

          {/* Files List */}
          <div className="space-y-2.5 max-h-96 overflow-y-auto pe-1" role="list" aria-label={isAr ? 'قائمة ملفات PDF للدمج' : 'Queued PDF files to merge'}>
            {(() => {
              let runningOffset = 0;
              return files.map((file, idx) => {
                const count = file.pageCount || 0;
                const spanStart = runningOffset + 1;
                const spanEnd = runningOffset + count;
                runningOffset += count;
                const pageSpanText =
                  count > 0
                    ? spanStart === spanEnd
                      ? isAr
                        ? `صفحة ${spanStart} في الناتج`
                        : `out p.${spanStart}`
                      : isAr
                        ? `صفحات ${spanStart}–${spanEnd} في الناتج`
                        : `out pp.${spanStart}–${spanEnd}`
                    : null;

                const isDragging = draggedIndex === idx;
                const isDropTarget = dragOverIndex === idx && draggedIndex !== null && draggedIndex !== idx;
                return (
                <div
                  key={file.id}
                  role="listitem"
                  draggable={files.length > 1}
                  data-merge-index={idx}
                  onDragStart={(e) => {
                    setDraggedIndex(idx);
                    e.dataTransfer.effectAllowed = 'move';
                    e.dataTransfer.setData('text/plain', String(idx));
                  }}
                  onDragOver={(e) => {
                    if (draggedIndex === null) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (dragOverIndex !== idx) {
                      setDragOverIndex(idx);
                    }
                  }}
                  onDragLeave={() => {
                    if (dragOverIndex === idx) setDragOverIndex(null);
                  }}
                  onDrop={(e) => {
                    e.preventDefault();
                    const parsed = Number(e.dataTransfer.getData('text/plain'));
                    const fromIdx = draggedIndex !== null ? draggedIndex : Number.isFinite(parsed) ? parsed : -1;
                    if (fromIdx >= 0 && fromIdx !== idx) {
                      reorderItem(fromIdx, idx);
                    }
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  onDragEnd={() => {
                    setDraggedIndex(null);
                    setDragOverIndex(null);
                  }}
                  className={`flex items-center justify-between p-3.5 border rounded-xl transition-all gap-3 ${
                    files.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                  } ${
                    isDropTarget
                      ? 'bg-[#EFF6FF] border-[#2563EB] ring-2 ring-[#2563EB]/30'
                      : isDragging
                        ? 'bg-[#F8FAFC] border-[#2563EB]/60 opacity-60'
                        : 'bg-[#F4F7FB] hover:bg-[#EFF6FF]/60 border-[#E2E8F0]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {files.length > 1 && (
                      <span
                        className="text-[#94A3B8] hover:text-[#102A56] shrink-0"
                        title={isAr ? 'اسحب لإعادة الترتيب' : 'Drag to reorder'}
                        aria-hidden="true"
                      >
                        <GripVertical className="w-4 h-4" />
                      </span>
                    )}
                    <span className="w-7 h-7 rounded-lg bg-[#102A56] text-[#38BDF8] text-xs font-bold flex items-center justify-center shrink-0 font-mono">
                      {idx + 1}
                    </span>
                    <PdfPageThumb
                      file={file.file}
                      alt={isAr ? `معاينة الصفحة الأولى من ${file.name}` : `Page 1 thumbnail of ${file.name}`}
                    />
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-semibold text-[#17243A] truncate">
                        {file.name}
                      </p>
                      <p className="text-[11px] text-[#64748B] font-mono tabular-nums">
                        {formatBytes(file.size)}
                        {file.pageCount &&
                          (isAr ? ` · ${file.pageCount} صفحة` : ` · ${file.pageCount} pages`)}
                        {pageSpanText && (
                          <span data-merge-page-span="true" className="text-[#2563EB] font-semibold">
                            {' '}· {pageSpanText}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 'up')}
                      disabled={idx === 0}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-[#102A56] disabled:opacity-30 disabled:cursor-not-allowed rounded-lg hover:bg-white cursor-pointer"
                      title={isAr ? 'تحريك للأعلى في ترتيب الدمج' : 'Move up in merge sequence'}
                      aria-label={isAr ? `تحريك ${file.name} للأعلى` : `Move ${file.name} up`}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveItem(idx, 'down')}
                      disabled={idx === files.length - 1}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-[#102A56] disabled:opacity-30 disabled:cursor-not-allowed rounded-lg hover:bg-white cursor-pointer"
                      title={isAr ? 'تحريك للأسفل في ترتيب الدمج' : 'Move down in merge sequence'}
                      aria-label={isAr ? `تحريك ${file.name} للأسفل` : `Move ${file.name} down`}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(file.id)}
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[#64748B] hover:text-red-600 rounded-lg hover:bg-red-50 ms-1 cursor-pointer"
                      title={isAr ? 'إزالة المستند من القائمة' : 'Remove document from queue'}
                      aria-label={isAr ? `إزالة ${file.name}` : `Remove ${file.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                );
              });
            })()}
          </div>

          <InlineDropTarget
            accept="application/pdf,.pdf"
            multiple={true}
            label={
              isAr
                ? 'اسحب وأفلت المزيد من ملفات PDF هنا أو انقر للإضافة'
                : 'Drag and drop more PDFs here or click to add'
            }
            dragActiveLabel={
              isAr
                ? 'أفلت لإضافة ملفات PDF إلى قائمة الدمج'
                : 'Release to append PDFs to merge queue'
            }
            onFilesSelected={handleFilesSelected}
          />

          {/* Merge Options */}
          <div className="pt-4 border-t border-[#E2E8F0]">
            <div className="max-w-md">
              <label htmlFor="outputName" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'اسم الملف الناتج' : 'Output File Name'}
              </label>
              <input
                id="outputName"
                type="text"
                value={outputName}
                onChange={(e) => setOutputName(e.target.value)}
                className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                placeholder="pdfquick-merged.pdf"
              />
            </div>
          </div>

          <ToolErrorBanner message={errorMessage} />

          {/* Action Row */}
          <ToolActionBar
            statusNote={
              isAr
                ? `دمج ${files.length} ملفات (${totalPages} صفحة إجمالاً) وفق الترتيب أعلاه.`
                : `Merging ${files.length} PDFs (${totalPages} total pages) in the order shown above.`
            }
          >
            <button
              type="button"
              onClick={handleMerge}
              disabled={files.length < 2}
              className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              {t('tool.merge.button')}
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
