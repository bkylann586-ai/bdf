import React, { useState, useEffect, useRef } from 'react';
import { FileText, FileMinus } from 'lucide-react';
import { ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { LazyPdfPreview } from '../LazyPdfPreview';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { deletePagesFromPdf } from '../../lib/deletePagesPdf';
import {
  formatBytes,
  getPdfPageCount,
  parsePageRange,
  togglePageInRangeString,
} from '../../lib/pdfUtils';
import { validateSelectedFiles } from '../../lib/fileValidation';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';

export const DeletePagesTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();
  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [pageRange, setPageRange] = useState('1');
  const [previewViewTab, setPreviewViewTab] = useState<'all' | 'kept'>('all');
  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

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
      errorParts.push(
        `${e?.message || (isAr ? 'تعذّرت قراءة ملف PDF.' : 'Failed to read PDF.')}`
      );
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
    setPageRange(pageCount > 1 ? String(pageCount) : '1');
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFileSelected(dropped);
      },
      t('tool.deletePages.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('delete-pdf-pages');
    try {
      const sample = await createSamplePdf('Quarterly Report Draft', 5);
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء ملف PDF التجريبي: ${err.message}`
          : `Could not create sample PDF: ${err.message}`
      );
    }
  };

  // Live preview of how many pages will be removed / kept
  let previewRemoveCount = 0;
  let previewError = '';
  let markedDeletePages: number[] = [];
  if (file?.pageCount && pageRange.trim()) {
    try {
      const indices = parsePageRange(pageRange, file.pageCount, language);
      markedDeletePages = indices.map((idx) => idx + 1);
      previewRemoveCount = markedDeletePages.length;
      if (previewRemoveCount >= file.pageCount) {
        previewError = isAr
          ? 'يجب أن تبقى صفحة واحدة على الأقل في ملف PDF النهائي.'
          : 'At least 1 page must remain in the final PDF.';
      }
    } catch (err: any) {
      previewError = err.message;
    }
  }

  const handleDelete = async () => {
    if (!file) return;
    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 3, message: t('progress.processing') });
    trackToolStart('delete-pdf-pages');
    const startTime = Date.now();

    try {
      const deleteRes = await deletePagesFromPdf(
        file,
        { pageRange },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        }
      );
      setResult(deleteRes);
      setStatus('success');
      trackToolSuccess('delete-pdf-pages', {
        durationMs: Date.now() - startTime,
        pageCount: deleteRes.pageCount,
      });
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || (isAr ? 'فشل حذف الصفحات.' : 'Failed to delete pages.'));
      trackToolError('delete-pdf-pages', err.name || 'DeletePagesError');
    }
  };

  const handleReset = () => {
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
        title={t('tool.deletePages.successTitle')}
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
        operationTitle={t('tool.deletePages.title')}
      />
    );
  }

  const totalPages = file?.pageCount || 1;
  const markedDeleteSet = new Set(markedDeletePages);
  const keptPages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) => !markedDeleteSet.has(p)
  );
  const remainingCount = Math.max(0, totalPages - previewRemoveCount);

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
            sampleLabel={isAr ? 'تحميل ملف PDF تجريبي من 5 صفحات لحذف صفحات منه' : 'Load a 5-page sample PDF to remove pages'}
            helperText={
              isAr
                ? 'اختر ملف PDF واحدًا ضمن سعة ذاكرة المتصفح المتاحة لإزالة الصفحات الفارغة أو المكررة أو غير المرغوب فيها.'
                : 'Select 1 PDF file within your browser memory budget to strip blank, duplicate, or unwanted pages.'
            }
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
                  {isAr
                    ? `${formatBytes(file.size)} · إجمالي ${totalPages} ${totalPages === 1 ? 'صفحة' : 'صفحات'}`
                    : `${formatBytes(file.size)} · ${totalPages} ${totalPages === 1 ? 'page' : 'pages'} total`}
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

          {totalPages === 1 ? (
            <div role="alert" className="p-4 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800">
              {isAr
                ? 'يحتوي هذا المستند على صفحة واحدة فقط. يجب أن تبقى صفحة واحدة على الأقل في أي ملف PDF صالح، لذا لا يمكن حذف صفحات.'
                : 'This document only contains 1 page. At least 1 page must remain in a valid PDF, so no pages can be deleted.'}
            </div>
          ) : (
            <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div>
                <label htmlFor="deleteRangeInput" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                  {isAr
                    ? `الصفحات أو النطاقات المطلوب حذفها (1–${totalPages})`
                    : `Pages or Ranges to Delete (1–${totalPages})`}
                </label>
                <input
                  id="deleteRangeInput"
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none font-mono"
                  placeholder={isAr ? 'مثال: 1, 3-4' : 'e.g. 1, 3-4'}
                />
              </div>

              <QuickPresetBar
                className="!p-3 !bg-white"
                title={isAr ? 'تحديد سريع بنقرة:' : '1-Click Quick Select:'}
                presets={[
                  {
                    id: 'delete-cover',
                    label: isAr ? 'صفحة الغلاف (1)' : 'Cover Page (1)',
                    active: pageRange.trim() === '1',
                    onSelect: () => setPageRange('1'),
                  },
                  {
                    id: 'delete-last',
                    label: isAr ? `الصفحة الأخيرة (${totalPages})` : `Last Page (${totalPages})`,
                    active: pageRange.trim() === String(totalPages),
                    onSelect: () => setPageRange(String(totalPages)),
                  },
                  ...(totalPages >= 3
                    ? [
                        {
                          id: 'delete-middle',
                          label: isAr
                            ? `الصفحات الوسطى (2–${totalPages - 1})`
                            : `Middle Pages (2–${totalPages - 1})`,
                          active: pageRange.trim() === `2-${totalPages - 1}`,
                          onSelect: () => setPageRange(`2-${totalPages - 1}`),
                        },
                      ]
                    : []),
                  {
                    id: 'delete-odd',
                    label: isAr ? 'الصفحات الفردية' : 'Odd Pages',
                    onSelect: () =>
                      setPageRange(
                        Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter((n) => n % 2 === 1)
                          .slice(0, Math.max(1, totalPages - 1))
                          .join(', ')
                      ),
                  },
                  {
                    id: 'delete-even',
                    label: isAr ? 'الصفحات الزوجية' : 'Even Pages',
                    onSelect: () =>
                      setPageRange(
                        Array.from({ length: totalPages }, (_, i) => i + 1)
                          .filter((n) => n % 2 === 0)
                          .join(', ')
                      ),
                  },
                ]}
              />

              {!previewError && previewRemoveCount > 0 && (
                <p className="text-xs text-[#17243A] font-medium">
                  {isAr ? (
                    <>
                      المعاينة: سيتم حذف <span className="font-mono font-bold text-red-600">{previewRemoveCount}</span> صفحة · وستبقى{' '}
                      <span className="font-mono font-bold text-emerald-700">{remainingCount}</span> صفحة.
                    </>
                  ) : (
                    <>
                      Preview: Removing <span className="font-mono font-bold text-red-600">{previewRemoveCount}</span> page(s) ·{' '}
                      <span className="font-mono font-bold text-emerald-700">{remainingCount}</span> page(s) will be kept.
                    </>
                  )}
                </p>
              )}
              {previewError && (
                <p className="text-xs text-red-600">{previewError}</p>
              )}
            </div>
          )}

          {/* Interactive Page Preview (Before & Resulting Pages Preview) */}
          <LazyPdfPreview
            file={file.file}
            title={isAr ? 'تحديد ومعاينة الصفحات' : 'Select & Preview Pages'}
            subtitle={
              totalPages > 1
                ? isAr
                  ? 'انقر على أي صفحة لتحديدها أو إلغاء تحديدها للحذف قبل الحفظ'
                  : 'Click any page to mark/unmark for deletion before saving'
                : isAr
                  ? 'إجمالي صفحة واحدة'
                  : '1 page total'
            }
            pageOrder={
              previewViewTab === 'kept' && keptPages.length > 0 ? keptPages : undefined
            }
            markedPageNumbers={previewViewTab === 'all' ? markedDeletePages : []}
            markVariant="delete"
            markBadgeText={isAr ? 'حذف' : 'Delete'}
            unmarkedBadgeText={previewViewTab === 'all' ? (isAr ? 'إبقاء' : 'Keep') : undefined}
            onPageClick={
              previewViewTab === 'all' && totalPages > 1
                ? (pageNum) =>
                    setPageRange((prev) =>
                      togglePageInRangeString(prev, pageNum, totalPages, {
                        minRemaining: 1,
                      })
                    )
                : undefined
            }
            headerActions={
              totalPages > 1 ? (
                <div
                  role="group"
                  aria-label={isAr ? 'تصفية معاينة الحذف' : 'Deletion preview filter'}
                  className="inline-flex items-center p-0.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg text-[11px] font-medium"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewViewTab('all')}
                    className={`px-3 min-h-[44px] inline-flex items-center rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                      previewViewTab === 'all'
                        ? 'bg-white text-[#102A56] shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#102A56]'
                    }`}
                  >
                    {isAr ? `قبل (${totalPages})` : `Before (${totalPages})`}
                  </button>
                  <button
                    type="button"
                    disabled={keptPages.length === 0}
                    onClick={() => setPreviewViewTab('kept')}
                    className={`px-3 min-h-[44px] inline-flex items-center rounded-md transition-colors whitespace-nowrap disabled:opacity-40 cursor-pointer ${
                      previewViewTab === 'kept'
                        ? 'bg-white text-emerald-700 shadow-xs font-semibold'
                        : 'text-[#64748B] hover:text-[#102A56]'
                    }`}
                  >
                    {isAr ? `بعد (${keptPages.length})` : `After (${keptPages.length})`}
                  </button>
                </div>
              ) : undefined
            }
          />

          <ToolErrorBanner message={errorMessage} />

          <ToolActionBar>
            <button
              type="button"
              disabled={totalPages === 1}
              onClick={handleDelete}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileMinus className="w-4 h-4" />
              <span>{t('tool.deletePages.button')}</span>
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
