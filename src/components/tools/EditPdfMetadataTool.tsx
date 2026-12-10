import React, { useState, useEffect, useRef } from 'react';
import {
  FileText,
  FilePenLine,
  RotateCcw,
  Trash2,
  Calendar,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { PdfMetadataValues, ProcessingFile, ProcessingResult } from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import {
  formatDateTimeLocalInput,
  readPdfMetadata,
  updatePdfMetadata,
} from '../../lib/editPdfMetadata';
import { formatBytes } from '../../lib/fileHelpers';
import { validateSelectedFiles } from '../../lib/fileValidation';
import { createSampleMetadataPdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import { trackToolStart, trackToolSuccess, trackToolError, trackSampleUse } from '../../lib/analytics';

export const EditPdfMetadataTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [originalMetadata, setOriginalMetadata] = useState<PdfMetadataValues | null>(null);

  // Core metadata fields
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [creationDate, setCreationDate] = useState('');

  // Extended metadata fields
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [subject, setSubject] = useState('');
  const [keywords, setKeywords] = useState('');
  const [creator, setCreator] = useState('');
  const [producer, setProducer] = useState('');
  const [modificationDate, setModificationDate] = useState('');
  const [updateModificationToNow, setUpdateModificationToNow] = useState(true);
  const [stripXmpMetadata, setStripXmpMetadata] = useState(true);
  const [showTitleInWindowBar, setShowTitleInWindowBar] = useState(true);

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 0, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const statusRef = useRef(status);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  const applyMetadataToForm = (meta: PdfMetadataValues) => {
    setTitle(meta.title);
    setAuthor(meta.author);
    setCreationDate(meta.creationDate);
    setSubject(meta.subject);
    setKeywords(meta.keywords);
    setCreator(meta.creator);
    setProducer(meta.producer);
    setModificationDate(meta.modificationDate);
    setUpdateModificationToNow(true);
    setStripXmpMetadata(true);
    setShowTitleInWindowBar(true);
  };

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

    let metadata: PdfMetadataValues;
    try {
      metadata = await readPdfMetadata(selected);
    } catch (e: any) {
      errorParts.push(
        e?.message || (isAr ? 'فشل قراءة البيانات الوصفية لملف PDF.' : 'Failed to read PDF metadata.')
      );
      setErrorMessage(errorParts.join(' '));
      return;
    }

    if (errorParts.length > 0) {
      setErrorMessage(errorParts.join(' '));
    }

    setStatus('idle');
    setResult(null);
    setOriginalMetadata(metadata);
    applyMetadataToForm(metadata);
    setFile({
      id,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
      pageCount: metadata.pageCount,
    });
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        handleFileSelected(dropped);
      },
      t('tool.editMetadata.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, t, status]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('edit-pdf-metadata');
    try {
      const sample = await createSampleMetadataPdf();
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء ملف PDF التجريبي: ${err?.message || 'خطأ غير معروف'}`
          : `Could not create sample PDF: ${err?.message || 'Unknown error'}`
      );
    }
  };

  const handleResetToOriginal = () => {
    if (!originalMetadata) return;
    setErrorMessage(null);
    applyMetadataToForm(originalMetadata);
  };

  const handleClearAllFields = () => {
    setErrorMessage(null);
    setTitle('');
    setAuthor('');
    setCreationDate('');
    setSubject('');
    setKeywords('');
    setCreator('');
    setProducer('');
    setModificationDate('');
  };

  const handleSaveMetadata = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!file) return;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 3, message: t('progress.processing') });
    trackToolStart('edit-pdf-metadata');
    const startTime = Date.now();

    try {
      const res = await updatePdfMetadata(
        file,
        {
          title,
          author,
          subject,
          keywords,
          creator,
          producer,
          creationDate,
          modificationDate,
          updateModificationToNow,
          stripXmpMetadata,
          showTitleInWindowBar,
        },
        (curr, tot, msg) => {
          setProgress({ current: curr, total: tot, message: msg });
        }
      );

      setResult(res);
      setStatus('success');
      trackToolSuccess('edit-pdf-metadata', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(
        err?.message || (isAr ? 'فشل تحديث البيانات الوصفية لملف PDF.' : 'Failed to update PDF metadata.')
      );
      trackToolError('edit-pdf-metadata', err?.name || 'MetadataEditError');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setResult(null);
    setFile(null);
    setOriginalMetadata(null);
    setErrorMessage(null);
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        originalFile={file?.file}
        onReset={handleReset}
        title={t('tool.editMetadata.successTitle')}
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
        operationTitle={t('tool.editMetadata.title')}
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
            sampleLabel={isAr ? 'تحميل ملف PDF تجريبي يحتوي على بيانات وصفية' : 'Load a sample PDF with existing metadata'}
            helperText={
              isAr
                ? 'اختر ملف PDF واحدًا ضمن سعة ذاكرة المتصفح المتاحة لفحص وتعديل العنوان والمؤلف وتاريخ الإنشاء وخصائص المستند.'
                : 'Select 1 PDF file within your browser memory budget to inspect and edit Title, Author, Creation Date, and document properties.'
            }
          />
          <ToolErrorBanner message={errorMessage} />
        </div>
      ) : (
        <form onSubmit={handleSaveMetadata} className="space-y-6">
          {/* File Overview Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="w-10 h-10 rounded-xl bg-[#102A56] text-[#38BDF8] flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[#17243A] truncate">{file.name}</p>
                <p className="text-xs text-[#64748B] font-mono tabular-nums">
                  {isAr
                    ? `${formatBytes(file.size)} · ${file.pageCount} ${file.pageCount === 1 ? 'صفحة' : 'صفحات'}${originalMetadata?.hasXmpStream ? ' · تم اكتشاف حزمة بيانات XMP' : ''}`
                    : `${formatBytes(file.size)} · ${file.pageCount} ${file.pageCount === 1 ? 'page' : 'pages'}${originalMetadata?.hasXmpStream ? ' · XMP metadata stream detected' : ''}`}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-[#64748B] hover:text-[#102A56] underline shrink-0 whitespace-nowrap cursor-pointer"
            >
              {isAr ? 'اختر ملفًا آخر' : 'Choose different file'}
            </button>
          </div>

          <QuickPresetBar
            presets={[
              {
                id: 'meta-strip-all',
                label: isAr ? 'مسح كامل البيانات الوصفية + XMP' : 'Privacy Strip All + XMP',
                onSelect: () => {
                  handleClearAllFields();
                  setStripXmpMetadata(true);
                  setUpdateModificationToNow(false);
                },
              },
              {
                id: 'meta-keep-title',
                label: isAr ? 'حفظ العنوان فقط وحذف الباقي' : 'Keep Title Only (Strip Author)',
                onSelect: () => {
                  setAuthor('');
                  setSubject('');
                  setKeywords('');
                  setCreator('');
                  setProducer('');
                  setCreationDate('');
                  setModificationDate('');
                  setStripXmpMetadata(true);
                  setShowTitleInWindowBar(true);
                },
              },
              {
                id: 'meta-restore',
                label: isAr ? 'استعادة القيم الأصلية' : 'Restore Original Values',
                onSelect: handleResetToOriginal,
              },
            ]}
          />

          {/* Primary Metadata Fields: Title, Author, Creation Date */}
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
              <h3 className="text-sm font-bold text-[#102A56]">
                {isAr ? 'خصائص المستند الأساسية' : 'Core Document Properties'}
              </h3>
              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={handleResetToOriginal}
                  className="inline-flex items-center gap-1 text-[#64748B] hover:text-[#102A56] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isAr ? 'استعادة الأصلي' : 'Restore Original'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearAllFields}
                  className="inline-flex items-center gap-1 text-red-600 hover:text-red-700 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'مسح الكل' : 'Clear All'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="metaTitleInput" className="text-xs font-semibold text-[#17243A]">
                    {isAr ? 'عنوان المستند' : 'Document Title'}
                  </label>
                  {title && (
                    <button
                      type="button"
                      onClick={() => setTitle('')}
                      className="text-[11px] text-[#64748B] hover:text-[#17243A] cursor-pointer"
                    >
                      {isAr ? 'مسح' : 'Clear'}
                    </button>
                  )}
                </div>
                <input
                  id="metaTitleInput"
                  type="text"
                  maxLength={250}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={isAr ? 'مثال: التقرير المالي السنوي 2026' : 'e.g. Annual Financial Report 2026'}
                  className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="metaAuthorInput" className="text-xs font-semibold text-[#17243A]">
                    {isAr ? 'المؤلف' : 'Author'}
                  </label>
                  {author && (
                    <button
                      type="button"
                      onClick={() => setAuthor('')}
                      className="text-[11px] text-[#64748B] hover:text-[#17243A] cursor-pointer"
                    >
                      {isAr ? 'مسح' : 'Clear'}
                    </button>
                  )}
                </div>
                <input
                  id="metaAuthorInput"
                  type="text"
                  maxLength={200}
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder={isAr ? 'مثال: قسم المالية' : 'e.g. Alex Morgan or Finance Department'}
                  className="w-full min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label
                  htmlFor="metaCreationDateInput"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#17243A]"
                >
                  <Calendar className="w-3.5 h-3.5 text-[#2563EB]" />
                  <span>{isAr ? 'تاريخ ووقت الإنشاء' : 'Creation Date & Time'}</span>
                </label>
                <div className="flex items-center gap-3 text-[11px]">
                  <button
                    type="button"
                    onClick={() => setCreationDate(formatDateTimeLocalInput(new Date()))}
                    className="text-[#2563EB] hover:text-[#1D4ED8] font-semibold whitespace-nowrap cursor-pointer"
                  >
                    {isAr ? 'ضبط على الآن' : 'Set to Now'}
                  </button>
                  {creationDate && (
                    <button
                      type="button"
                      onClick={() => setCreationDate('')}
                      className="text-[#64748B] hover:text-[#17243A] whitespace-nowrap cursor-pointer"
                    >
                      {isAr ? 'مسح التاريخ' : 'Clear Date'}
                    </button>
                  )}
                </div>
              </div>
              <input
                id="metaCreationDateInput"
                type="datetime-local"
                value={creationDate}
                onChange={(e) => setCreationDate(e.target.value)}
                className="w-full sm:w-80 min-h-[42px] text-xs sm:text-sm px-3.5 py-2 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-[#17243A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 font-mono tabular-nums outline-none"
              />
              <p className="text-[11px] text-[#64748B] mt-1">
                {isAr
                  ? 'اتركه فارغًا لإزالة حقل CreationDate من قاموس معلومات PDF.'
                  : 'Leave blank to remove the CreationDate entry from the PDF Info dictionary.'}
              </p>
            </div>
          </div>

          {/* Extended Metadata Toggle */}
          <div className="border border-[#E2E8F0] rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowAdvanced((prev) => !prev)}
              aria-expanded={showAdvanced}
              className="w-full flex items-center justify-between px-4 py-3 text-start text-xs font-semibold text-[#102A56] hover:bg-[#F4F7FB] transition-colors cursor-pointer"
            >
              <span>
                {isAr
                  ? 'خصائص PDF الإضافية (الموضوع، الكلمات المفتاحية، التطبيق المنشئ، المُنتِج، تاريخ التعديل)'
                  : 'Additional PDF Properties (Subject, Keywords, Creator, Producer, Modification Date)'}
              </span>
              {showAdvanced ? (
                <ChevronUp className="w-4 h-4 text-[#64748B] shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
              )}
            </button>

            {showAdvanced && (
              <div className="px-4 pb-4 pt-3 border-t border-[#E2E8F0] space-y-4 bg-[#F4F7FB]">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="metaSubjectInput"
                      className="block text-xs font-semibold text-[#17243A] mb-1.5"
                    >
                      {isAr ? 'الموضوع (Subject)' : 'Subject'}
                    </label>
                    <input
                      id="metaSubjectInput"
                      type="text"
                      maxLength={250}
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      placeholder={isAr ? 'ملخص موجز لمحتوى المستند' : 'Brief document summary or topic'}
                      className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="metaKeywordsInput"
                      className="block text-xs font-semibold text-[#17243A] mb-1.5"
                    >
                      {isAr ? 'الكلمات المفتاحية (مفصولة بفواصل)' : 'Keywords (comma-separated)'}
                    </label>
                    <input
                      id="metaKeywordsInput"
                      type="text"
                      maxLength={250}
                      value={keywords}
                      onChange={(e) => setKeywords(e.target.value)}
                      placeholder={isAr ? 'مثال: فاتورة, 2026, ضرائب, ملخص' : 'e.g. invoice, 2026, tax, summary'}
                      className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="metaCreatorInput"
                      className="block text-xs font-semibold text-[#17243A] mb-1.5"
                    >
                      {isAr ? 'التطبيق المنشئ (Creator)' : 'Creator Application'}
                    </label>
                    <input
                      id="metaCreatorInput"
                      type="text"
                      maxLength={200}
                      value={creator}
                      onChange={(e) => setCreator(e.target.value)}
                      placeholder={isAr ? 'مثال: Microsoft Word, Google Docs' : 'e.g. Microsoft Word, Google Docs'}
                      className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="metaProducerInput"
                      className="block text-xs font-semibold text-[#17243A] mb-1.5"
                    >
                      {isAr ? 'مُنتِج PDF (Producer)' : 'PDF Producer'}
                    </label>
                    <input
                      id="metaProducerInput"
                      type="text"
                      maxLength={200}
                      value={producer}
                      onChange={(e) => setProducer(e.target.value)}
                      placeholder={isAr ? 'مثال: PDFQuick' : 'e.g. PDFQuick'}
                      className="w-full min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none"
                    />
                  </div>
                </div>

                <div className="pt-1 space-y-2">
                  <label className="inline-flex items-center gap-2 text-xs text-[#17243A] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={updateModificationToNow}
                      onChange={(e) => setUpdateModificationToNow(e.target.checked)}
                      className="rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span className="font-medium">
                      {isAr
                        ? 'تحديث تاريخ التعديل (ModDate) إلى الوقت الحالي عند الحفظ'
                        : 'Set Modification Date (ModDate) to current time when saving'}
                    </span>
                  </label>

                  {!updateModificationToNow && (
                    <div>
                      <label
                        htmlFor="metaModDateInput"
                        className="block text-xs font-medium text-[#64748B] mb-1"
                      >
                        {isAr ? 'تاريخ ووقت تعديل مخصص' : 'Custom Modification Date & Time'}
                      </label>
                      <input
                        id="metaModDateInput"
                        type="datetime-local"
                        value={modificationDate}
                        onChange={(e) => setModificationDate(e.target.value)}
                        className="w-full sm:w-80 min-h-[42px] text-xs sm:text-sm px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-[#17243A] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 font-mono tabular-nums outline-none"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Compatibility & Viewer Options */}
          <div className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
            <label className="flex items-start gap-2.5 text-xs text-[#17243A] cursor-pointer">
              <input
                type="checkbox"
                checked={showTitleInWindowBar}
                onChange={(e) => setShowTitleInWindowBar(e.target.checked)}
                className="mt-0.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>
                <span className="font-semibold text-[#102A56]">
                  {isAr
                    ? 'عرض عنوان المستند في شريط عنوان المتصفح وعارض PDF'
                    : 'Display document title in browser & PDF viewer title bar'}
                </span>
                <span className="block text-[11px] text-[#64748B] mt-0.5">
                  {isAr
                    ? 'يضبط خيار DisplayDocTitle في تفضيلات العارض عند إدخال عنوان للمستند.'
                    : 'Sets ViewerPreferences DisplayDocTitle when a Document Title is provided.'}
                </span>
              </span>
            </label>

            <label className="flex items-start gap-2.5 text-xs text-[#17243A] cursor-pointer">
              <input
                type="checkbox"
                checked={stripXmpMetadata}
                onChange={(e) => setStripXmpMetadata(e.target.checked)}
                className="mt-0.5 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
              />
              <span>
                <span className="font-semibold text-[#102A56]">
                  {isAr
                    ? 'إزالة حزمة بيانات XMP XML المضمنة (موصى به)'
                    : 'Remove embedded XMP XML metadata stream (recommended)'}
                </span>
                <span className="block text-[11px] text-[#64748B] mt-0.5">
                  {isAr
                    ? 'يضمن أن تعرض قارئات PDF المكتبية العنوان والمؤلف وتاريخ الإنشاء المحدّثة بدل الحقول المخزنة قديمًا في XMP.'
                    : 'Ensures desktop PDF readers display your updated Info Title, Author, and Creation Date instead of stale cached XMP fields.'}
                </span>
              </span>
            </label>
          </div>

          <ToolErrorBanner message={errorMessage} />

          <ToolActionBar>
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <FilePenLine className="w-4 h-4" />
              <span>{t('tool.editMetadata.button')}</span>
            </button>
          </ToolActionBar>
        </form>
      )}
    </div>
  );
};
