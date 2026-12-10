import React, { useEffect, useRef, useState } from 'react';
import { AlignLeft, FileText, PanelTop } from 'lucide-react';
import { ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { LiveStampPreviewCanvas } from '../LiveStampPreviewCanvas';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { addHeaderFooterToPdf } from '../../lib/headerFooterPdf';
import { formatBytes, getPdfPageCount, parsePageRange } from '../../lib/pdfUtils';
import { checkProcessingMemoryGuard, validateSelectedFiles } from '../../lib/fileValidation';
import { createSamplePdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

type SlotFieldKey =
  | 'headerLeft'
  | 'headerCenter'
  | 'headerRight'
  | 'footerLeft'
  | 'footerCenter'
  | 'footerRight';

const PLACEHOLDER_TOKENS = ['{page}', '{total}', '{date}', '{filename}'] as const;

export const HeaderFooterPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [headerLeft, setHeaderLeft] = useState<string>('');
  const [headerCenter, setHeaderCenter] = useState<string>('');
  const [headerRight, setHeaderRight] = useState<string>('');
  const [footerLeft, setFooterLeft] = useState<string>('{filename}');
  const [footerCenter, setFooterCenter] = useState<string>('');
  const [footerRight, setFooterRight] = useState<string>(
    isAr ? 'صفحة {page} من {total}' : 'Page {page} of {total}'
  );

  const [fontSize, setFontSize] = useState<number>(10);
  const [margin, setMargin] = useState<number>(24);
  const [skipFirstPage, setSkipFirstPage] = useState<boolean>(false);
  const [pageSelection, setPageSelection] = useState<'all' | 'range'>('all');
  const [pageRange, setPageRange] = useState<string>('1');
  const [activeSlot, setActiveSlot] = useState<SlotFieldKey>('footerRight');

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 10, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);
  const todayIso = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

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
    let pageCount = 1;
    try {
      pageCount = await getPdfPageCount(selected);
    } catch (err: any) {
      setErrorMessage(
        err?.message || (isAr ? 'تعذرت قراءة ملف PDF.' : 'Failed to inspect PDF document.')
      );
      return;
    }

    setStatus('idle');
    setResult(null);
    setPageSelection('all');
    setPageRange(pageCount > 1 ? `1-${pageCount}` : '1');
    setFile({
      id: `${selected.name}-${Date.now()}`,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
      pageCount,
    });
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        void handleFileSelected(dropped);
      },
      t('tool.headerFooter.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, status, t]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('header-footer-pdf');
    try {
      const sample = await createSamplePdf('Board Meeting Packet', 4);
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء الملف التجريبي: ${err?.message || ''}`
          : `Could not create sample PDF: ${err?.message || ''}`
      );
    }
  };

  const slotSetters: Record<SlotFieldKey, React.Dispatch<React.SetStateAction<string>>> = {
    headerLeft: setHeaderLeft,
    headerCenter: setHeaderCenter,
    headerRight: setHeaderRight,
    footerLeft: setFooterLeft,
    footerCenter: setFooterCenter,
    footerRight: setFooterRight,
  };

  const insertToken = (token: string) => {
    const setter = slotSetters[activeSlot];
    setter((prev) => (prev ? `${prev} ${token}` : token));
  };

  const hasAnyContent = [
    headerLeft,
    headerCenter,
    headerRight,
    footerLeft,
    footerCenter,
    footerRight,
  ].some((v) => v.trim().length > 0);

  let rangeValidationError = '';
  if (file && pageSelection === 'range') {
    if (!pageRange.trim()) {
      rangeValidationError = isAr
        ? 'أدخل نطاق الصفحات لتطبيق الرأس والتذييل.'
        : 'Enter page range to apply headers and footers.';
    } else {
      try {
        parsePageRange(pageRange, file.pageCount || 1, language);
      } catch (err: any) {
        rangeValidationError = err.message;
      }
    }
  }

  const handleCancel = () => {
    abortControllerRef.current?.abort();
  };

  const handleApplyHeaderFooter = async () => {
    if (!file) return;
    if (!hasAnyContent) {
      setErrorMessage(
        isAr
          ? 'أدخل نصاً في خانة رأس أو تذييل واحدة على الأقل قبل التطبيق.'
          : 'Enter text in at least one header or footer slot before applying.'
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
      trackToolError('header-footer-pdf', 'MemoryGuardExceeded');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 10, message: t('progress.processing') });
    trackToolStart('header-footer-pdf');
    const startTime = Date.now();

    try {
      const res = await addHeaderFooterToPdf(
        file,
        {
          headerLeft,
          headerCenter,
          headerRight,
          footerLeft,
          footerCenter,
          footerRight,
          fontSize,
          margin,
          skipFirstPage,
          pageSelection,
          pageRange,
          dateText: todayIso,
          language: langCode,
        },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        },
        controller.signal
      );
      setResult(res);
      setStatus('success');
      trackToolSuccess('header-footer-pdf', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء إضافة الرأس والتذييل. ملفك وإعداداتك ما زالت جاهزة.'
            : 'Header & footer stamping was cancelled. Your file and templates remain ready.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(
        err?.message || (isAr ? 'فشل إضافة الرأس والتذييل إلى PDF.' : 'Failed to apply headers & footers.')
      );
      trackToolError('header-footer-pdf', err?.name || 'HeaderFooterError');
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
        title={t('tool.headerFooter.successTitle')}
        relatedToolPath="/watermark-pdf"
        relatedToolName={t('tool.watermark.title')}
      />
    );
  }

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.headerFooter.title')}
        onCancel={handleCancel}
      />
    );
  }

  const totalPages = file?.pageCount || 1;
  const baseFilename = file ? file.name.replace(/\.[^/.]+$/, '') : 'document';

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
                ? 'تحميل مستند PDF تجريبي من 4 صفحات لاختبار الرأس والتذييل'
                : 'Load a 4-page sample PDF to add headers & footers'
            }
            helperText={
              isAr
                ? 'أضف نصوص الرأس والتذييل (يمين/وسط/يسار) مع متغيرات ديناميكية {page} و{total} و{date} و{filename}.'
                : 'Add Left, Center, and Right headers and footers with dynamic {page}, {total}, {date}, and {filename} tokens.'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* File Summary */}
          <div className="flex items-center justify-between p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {isAr
                    ? `${formatBytes(file.size)} · ${totalPages} ${totalPages === 1 ? 'صفحة' : 'صفحات'}`
                    : `${formatBytes(file.size)} · ${totalPages} ${totalPages === 1 ? 'page' : 'pages'}`}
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

          <QuickPresetBar
            presets={[
              {
                id: 'hf-confidential-report',
                label: isAr ? 'سري · صفحة {page} من {total}' : 'Confidential + Page N of Total',
                onSelect: () => {
                  setHeaderLeft(isAr ? 'مستند سري' : 'CONFIDENTIAL');
                  setHeaderCenter('');
                  setHeaderRight(todayIso);
                  setFooterLeft('{filename}');
                  setFooterCenter('');
                  setFooterRight(isAr ? 'صفحة {page} من {total}' : 'Page {page} of {total}');
                },
              },
              {
                id: 'hf-filename-date',
                label: isAr ? 'اسم الملف + التاريخ في التذييل' : 'Filename + Date Footer',
                onSelect: () => {
                  setHeaderLeft('');
                  setHeaderCenter('');
                  setHeaderRight('');
                  setFooterLeft('{filename}');
                  setFooterCenter('{date}');
                  setFooterRight('{page} / {total}');
                },
              },
              {
                id: 'hf-legal-exhibit',
                label: isAr ? 'ترويسة قانونية علوية' : 'Legal Exhibit Header',
                onSelect: () => {
                  setHeaderLeft(isAr ? 'ملحق رسمي' : 'OFFICIAL EXHIBIT');
                  setHeaderCenter('');
                  setHeaderRight(isAr ? 'صفحة {page}' : 'Page {page}');
                  setFooterLeft('');
                  setFooterCenter('');
                  setFooterRight('');
                  setSkipFirstPage(true);
                },
              },
              {
                id: 'hf-clear-all',
                label: isAr ? 'تفريغ الخانات' : 'Clear All Slots',
                onSelect: () => {
                  setHeaderLeft('');
                  setHeaderCenter('');
                  setHeaderRight('');
                  setFooterLeft('');
                  setFooterCenter('');
                  setFooterRight('');
                },
              },
            ]}
          />

          {/* Token Insert Bar */}
          <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#17243A]">
                <AlignLeft className="w-4 h-4 text-[#2563EB]" />
                <span>
                  {isAr ? 'إدراج متغير تلقائي في الخانة النشطة:' : 'Insert Dynamic Token into Active Slot:'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PLACEHOLDER_TOKENS.map((tok) => (
                  <button
                    key={tok}
                    type="button"
                    onClick={() => insertToken(tok)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#CBD5E1] hover:border-[#2563EB] text-xs font-mono font-semibold text-[#1D4ED8] cursor-pointer transition-colors"
                  >
                    {tok}
                  </button>
                ))}
              </div>
            </div>

            {/* Header 3 slots */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#102A56]">
                {isAr ? 'الرأس (أعلى الصفحة)' : 'Header Slots (Top Band)'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="hfHeaderLeft" className="block text-[11px] font-semibold text-[#475569] mb-1">
                    {isAr ? 'رأس يسار' : 'Header Left'}
                  </label>
                  <input
                    id="hfHeaderLeft"
                    type="text"
                    dir="auto"
                    value={headerLeft}
                    onFocus={() => setActiveSlot('headerLeft')}
                    onChange={(e) => setHeaderLeft(e.target.value)}
                    placeholder={isAr ? 'مثال: سري' : 'e.g. CONFIDENTIAL'}
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="hfHeaderCenter" className="block text-[11px] font-semibold text-[#475569] mb-1">
                    {isAr ? 'رأس وسط' : 'Header Center'}
                  </label>
                  <input
                    id="hfHeaderCenter"
                    type="text"
                    dir="auto"
                    value={headerCenter}
                    onFocus={() => setActiveSlot('headerCenter')}
                    onChange={(e) => setHeaderCenter(e.target.value)}
                    placeholder={isAr ? 'عنوان التقرير' : 'Document Title'}
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="hfHeaderRight" className="block text-[11px] font-semibold text-[#475569] mb-1">
                    {isAr ? 'رأس يمين' : 'Header Right'}
                  </label>
                  <input
                    id="hfHeaderRight"
                    type="text"
                    dir="auto"
                    value={headerRight}
                    onFocus={() => setActiveSlot('headerRight')}
                    onChange={(e) => setHeaderRight(e.target.value)}
                    placeholder="{date}"
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Footer 3 slots */}
            <div className="space-y-1.5">
              <p className="text-xs font-bold text-[#102A56]">
                {isAr ? 'التذييل (أسفل الصفحة)' : 'Footer Slots (Bottom Band)'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label htmlFor="hfFooterLeft" className="block text-[11px] font-semibold text-[#475569] mb-1">
                    {isAr ? 'تذييل يسار' : 'Footer Left'}
                  </label>
                  <input
                    id="hfFooterLeft"
                    type="text"
                    dir="auto"
                    value={footerLeft}
                    onFocus={() => setActiveSlot('footerLeft')}
                    onChange={(e) => setFooterLeft(e.target.value)}
                    placeholder="{filename}"
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="hfFooterCenter" className="block text-[11px] font-semibold text-[#475569] mb-1">
                    {isAr ? 'تذييل وسط' : 'Footer Center'}
                  </label>
                  <input
                    id="hfFooterCenter"
                    type="text"
                    dir="auto"
                    value={footerCenter}
                    onFocus={() => setActiveSlot('footerCenter')}
                    onChange={(e) => setFooterCenter(e.target.value)}
                    placeholder="{date}"
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="hfFooterRight" className="block text-[11px] font-semibold text-[#475569] mb-1">
                    {isAr ? 'تذييل يمين' : 'Footer Right'}
                  </label>
                  <input
                    id="hfFooterRight"
                    type="text"
                    dir="auto"
                    value={footerRight}
                    onFocus={() => setActiveSlot('footerRight')}
                    onChange={(e) => setFooterRight(e.target.value)}
                    placeholder="Page {page} of {total}"
                    className="w-full min-h-[40px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Typography, Margin & Scope Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4">
              <label htmlFor="hfFontSize" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'حجم الخط (pt)' : 'Font Size (pt)'}
              </label>
              <select
                id="hfFontSize"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#2563EB]"
              >
                <option value={9}>9 pt</option>
                <option value={10}>10 pt ({isAr ? 'قياسي' : 'Standard'})</option>
                <option value={11}>11 pt</option>
                <option value={12}>12 pt</option>
                <option value={14}>14 pt</option>
              </select>
            </div>

            <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4">
              <label htmlFor="hfMargin" className="block text-xs font-semibold text-[#17243A] mb-1.5">
                {isAr ? 'مسافة الهامش عن الحافة (pt)' : 'Edge Margin (pt)'}
              </label>
              <select
                id="hfMargin"
                value={margin}
                onChange={(e) => setMargin(Number(e.target.value))}
                className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] outline-none focus:border-[#2563EB]"
              >
                <option value={18}>18 pt ({isAr ? 'قريب للحافة' : 'Tight'})</option>
                <option value={24}>24 pt ({isAr ? 'متوازن' : 'Balanced'})</option>
                <option value={36}>36 pt ({isAr ? 'مريح' : 'Wide · 0.5 in'})</option>
                <option value={48}>48 pt</option>
              </select>
            </div>

            <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-2">
              <span className="block text-xs font-semibold text-[#17243A]">
                {isAr ? 'نطاق الصفحات' : 'Target Pages'}
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setPageSelection('all')}
                  className={`min-h-[38px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    pageSelection === 'all'
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56]'
                      : 'bg-white border-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {isAr ? 'الكل' : 'All'}
                </button>
                <button
                  type="button"
                  onClick={() => setPageSelection('range')}
                  className={`min-h-[38px] px-2.5 rounded-lg border text-xs font-semibold cursor-pointer ${
                    pageSelection === 'range'
                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56]'
                      : 'bg-white border-[#E2E8F0] text-[#475569]'
                  }`}
                >
                  {isAr ? 'نطاق محدد' : 'Range'}
                </button>
              </div>
              {pageSelection === 'range' && (
                <input
                  id="hfPageRange"
                  type="text"
                  value={pageRange}
                  onChange={(e) => setPageRange(e.target.value)}
                  placeholder="1, 3-5"
                  className="w-full min-h-[38px] px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-lg text-xs font-mono text-[#0F172A] outline-none focus:border-[#2563EB]"
                />
              )}
            </div>
          </div>

          <label className="flex items-center gap-2.5 p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl cursor-pointer hover:border-[#2563EB]/40 transition-colors">
            <input
              type="checkbox"
              checked={skipFirstPage}
              onChange={(e) => setSkipFirstPage(e.target.checked)}
              className="w-4 h-4 accent-[#2563EB] rounded border-[#E2E8F0]"
            />
            <span className="text-xs font-semibold text-[#17243A]">
              {isAr
                ? 'تخطي الصفحة الأولى (الغلاف) دون تطبيق رأس أو تذييل عليها'
                : 'Skip first cover page (apply headers & footers starting on Page 2)'}
            </span>
          </label>

          {/* Live Canvas Preview */}
          <LiveStampPreviewCanvas
            file={file.file}
            pageCount={totalPages}
            config={{
              mode: 'header-footer',
              headerLeft,
              headerCenter,
              headerRight,
              footerLeft,
              footerCenter,
              footerRight,
              fontSize,
              margin,
              skipFirstPage,
              pageSelection,
              pageRange,
              filename: baseFilename,
              dateText: todayIso,
            }}
          />

          <ToolErrorBanner message={errorMessage || rangeValidationError || null} />

          <ToolActionBar>
            <button
              type="button"
              disabled={!hasAnyContent || Boolean(rangeValidationError)}
              onClick={handleApplyHeaderFooter}
              className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <PanelTop className="w-4 h-4" />
              <span>{t('tool.headerFooter.button')}</span>
            </button>
          </ToolActionBar>
        </div>
      )}
    </div>
  );
};
