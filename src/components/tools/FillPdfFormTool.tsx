import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckSquare,
  FileText,
  Lock,
  Search,
  SquareCheckBig,
  X,
} from 'lucide-react';
import {
  InspectedPdfFormField,
  ProcessingFile,
  ProcessingResult,
} from '../../types';
import { DropZone } from '../DropZone';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { Link } from '../Link';
import {
  fillPdfFormDocument,
  inspectPdfFormFields,
} from '../../lib/fillPdfForm';
import { formatBytes } from '../../lib/pdfUtils';
import {
  checkProcessingMemoryGuard,
  validateSelectedFiles,
} from '../../lib/fileValidation';
import { createSampleAcroFormPdf } from '../../lib/sampleFiles';
import { useTranslation } from '../../lib/i18n';
import { useGlobalDrop } from '../../lib/globalDrop';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

export const FillPdfFormTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';
  const { registerDropHandler } = useGlobalDrop();

  const [file, setFile] = useState<ProcessingFile | null>(null);
  const [fields, setFields] = useState<InspectedPdfFormField[]>([]);
  const [values, setValues] = useState<Record<string, string | boolean>>({});
  const [hasInspected, setHasInspected] = useState(false);
  const [fieldFilter, setFieldFilter] = useState('');
  const [flattenForm, setFlattenForm] = useState(false);

  const [status, setStatus] = useState<'idle' | 'inspecting' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 4, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const statusRef = useRef(status);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    statusRef.current = status;
  }, [status]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleFileSelected = async (incomingFiles: File[]) => {
    if (
      statusRef.current === 'inspecting' ||
      statusRef.current === 'processing' ||
      statusRef.current === 'success'
    ) {
      return;
    }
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
    const draftFileItem: ProcessingFile = {
      id: `${selected.name}-${Date.now()}`,
      file: selected,
      name: selected.name,
      size: selected.size,
      type: selected.type,
    };

    const memoryGuard = checkProcessingMemoryGuard([draftFileItem], language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('fill-pdf-form', 'MemoryGuardExceeded');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setStatus('inspecting');
    setResult(null);
    setFields([]);
    setValues({});
    setHasInspected(false);
    setFieldFilter('');
    setProgress({
      current: 1,
      total: 3,
      message: isAr ? 'جاري فحص حقول AcroForm محلياً...' : 'Inspecting AcroForm fields locally...',
    });

    try {
      const inspected = await inspectPdfFormFields(
        draftFileItem,
        langCode,
        (curr, tot, msg) => setProgress({ current: curr, total: tot, message: msg }),
        controller.signal
      );

      const initialValues: Record<string, string | boolean> = {};
      for (const field of inspected.fields) {
        if (field.kind === 'checkbox') {
          initialValues[field.name] = field.checked;
        } else {
          initialValues[field.name] = field.value;
        }
      }

      setFile({
        ...draftFileItem,
        pageCount: inspected.pageCount,
      });
      setFields(inspected.fields);
      setValues(initialValues);
      setHasInspected(true);
      setStatus('idle');
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr ? 'تم إلغاء فحص حقول النموذج.' : 'Form field inspection cancelled.'
        );
        return;
      }
      setStatus('idle');
      setFile(null);
      setHasInspected(false);
      setErrorMessage(
        err?.message || (isAr ? 'تعذرت قراءة حقول النموذج في هذا الملف.' : 'Failed to inspect PDF form fields.')
      );
      trackToolError('fill-pdf-form', err?.name || 'InspectFormError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  useEffect(() => {
    const canAcceptDrop = status === 'idle' || status === 'error';
    return registerDropHandler(
      (dropped) => {
        void handleFileSelected(dropped);
      },
      t('tool.fillForm.title'),
      canAcceptDrop
    );
  }, [registerDropHandler, status, t]);

  const handleLoadSample = async () => {
    setErrorMessage(null);
    trackSampleUse('fill-pdf-form');
    try {
      const sample = await createSampleAcroFormPdf();
      await handleFileSelected([sample]);
    } catch (err: any) {
      setErrorMessage(
        isAr
          ? `تعذر إنشاء النموذج التجريبي: ${err?.message || ''}`
          : `Could not create sample AcroForm PDF: ${err?.message || ''}`
      );
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
  };

  const handleApplyFill = async () => {
    if (!file || fields.length === 0) return;

    const memoryGuard = checkProcessingMemoryGuard([file], language);
    if (!memoryGuard.allowed) {
      setErrorMessage(memoryGuard.message);
      trackToolError('fill-pdf-form', 'MemoryGuardExceeded');
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({ current: 0, total: 4, message: t('progress.processing') });
    trackToolStart('fill-pdf-form');
    const startTime = Date.now();

    try {
      const res = await fillPdfFormDocument(
        file,
        {
          values,
          flattenForm,
          language: langCode,
        },
        (curr, tot, msg) => setProgress({ current: curr, total: tot, message: msg }),
        controller.signal
      );
      setResult(res);
      setStatus('success');
      trackToolSuccess('fill-pdf-form', {
        durationMs: Date.now() - startTime,
        pageCount: res.pageCount,
      });
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء تعبئة النموذج. ملفك وإدخالاتك ما زالت محفوظة في الجلسة.'
            : 'Form filling cancelled. Your file and entered values remain intact.'
        );
        return;
      }
      setStatus('error');
      setErrorMessage(
        err?.message || (isAr ? 'فشل حفظ قيم النموذج في ملف PDF.' : 'Failed to write form values to PDF.')
      );
      trackToolError('fill-pdf-form', err?.name || 'FillFormError');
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
    setFields([]);
    setValues({});
    setHasInspected(false);
    setFieldFilter('');
    setFlattenForm(false);
    setErrorMessage(null);
  };

  const editableFieldsCount = useMemo(
    () => fields.filter((f) => !f.readOnly).length,
    [fields]
  );

  const filteredFields = useMemo(() => {
    const q = fieldFilter.trim().toLowerCase();
    if (!q) return fields;
    return fields.filter(
      (f) => f.name.toLowerCase().includes(q) || f.kind.toLowerCase().includes(q)
    );
  }, [fields, fieldFilter]);

  const checkboxFields = useMemo(
    () => fields.filter((f) => f.kind === 'checkbox' && !f.readOnly),
    [fields]
  );

  const handleClearAllValues = () => {
    setValues((prev) => {
      const next = { ...prev };
      for (const f of fields) {
        if (f.readOnly) continue;
        next[f.name] = f.kind === 'checkbox' ? false : '';
      }
      return next;
    });
  };

  const handleCheckAllBoxes = () => {
    setValues((prev) => {
      const next = { ...prev };
      for (const f of checkboxFields) {
        next[f.name] = true;
      }
      return next;
    });
  };

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        originalFile={file?.file}
        onReset={handleReset}
        title={t('tool.fillForm.successTitle')}
        relatedToolPath="/protect-pdf"
        relatedToolName={t('tool.protectPdf.title')}
      />
    );
  }

  if (status === 'inspecting' || status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.fillForm.title')}
        onCancel={handleCancel}
      />
    );
  }

  const totalPages = file?.pageCount || 1;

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
                ? 'تحميل نموذج PDF تفاعلي تجريبي (AcroForm) للتعبئة'
                : 'Load sample interactive AcroForm PDF'
            }
            helperText={
              isAr
                ? 'يكتشف الحقول التفاعلية (نصوص، خانات اختيار، قوائم منسدلة، أزرار راديو) محلياً مع دعم الكتابة العربية وخيار التسطيح.'
                : 'Detects fillable AcroForm text inputs, checkboxes, dropdowns, and radio buttons locally with optional flattening.'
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
                    ? `${formatBytes(file.size)} · ${totalPages} ${totalPages === 1 ? 'صفحة' : 'صفحات'} · ${fields.length} حقل مكتشف`
                    : `${formatBytes(file.size)} · ${totalPages} ${totalPages === 1 ? 'page' : 'pages'} · ${fields.length} detected field${fields.length === 1 ? '' : 's'}`}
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

          {hasInspected && fields.length === 0 ? (
            /* Honest Zero-AcroForm Empty State */
            <div
              data-testid="zero-acroform-notice"
              className="p-6 bg-amber-50 border border-amber-200 rounded-2xl space-y-4 text-start"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-base font-bold text-amber-900">
                    {isAr
                      ? 'لا توجد حقول AcroForm تفاعلية داخل هذا الملف'
                      : 'No Fillable AcroForm Fields Found in This PDF'}
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-900/85 leading-relaxed">
                    {isAr
                      ? 'لم يتم العثور على حقول نماذج AcroForm قابلة للتعبئة في هذا الملف (قد يكون ممسوحاً ضوئياً كصورة أو مسطحاً كطباعة نهائية). لا يستطيع PDFQuick تخمين مربعات النماذج المرسومة دون تعريفات AcroForm داخل بنية الملف.'
                      : 'No fillable AcroForm fields were detected in this PDF (it may be scanned or flattened). PDFQuick cannot auto-detect printable non-form boxes without AcroForm definitions embedded in the PDF.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/sign-pdf"
                  className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors"
                >
                  {isAr ? 'أضف توقيعاً عبر أداة توقيع PDF' : 'Place Signature with Sign PDF'}
                </Link>
                <Link
                  to="/banking/financial-pdf-form-filler"
                  className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-xs font-semibold text-[#102A56] bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-xl transition-colors"
                >
                  {t('banking.formFillerTitle')}
                </Link>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-xs font-semibold text-[#475569] hover:text-[#0F172A] cursor-pointer"
                >
                  {isAr ? 'تجربة ملف PDF آخر' : 'Try Another PDF'}
                </button>
              </div>
            </div>
          ) : (
            <>
              <QuickPresetBar
                presets={[
                  {
                    id: 'form-clear-all',
                    label: isAr ? 'تفريغ كل الحقول' : 'Clear All Values',
                    onSelect: handleClearAllValues,
                    disabled: editableFieldsCount === 0,
                  },
                  {
                    id: 'form-check-all',
                    label: isAr ? 'تحديد جميع مربعات الاختيار' : 'Check All Checkboxes',
                    onSelect: handleCheckAllBoxes,
                    disabled: checkboxFields.length === 0,
                  },
                  {
                    id: 'form-toggle-flatten',
                    label: flattenForm
                      ? isAr
                        ? 'إلغاء التسطيح (إبقاء الحقول قابلة للتعديل)'
                        : 'Keep Editable After Saving'
                      : isAr
                        ? 'تسطيح الحقول بعد الحفظ'
                        : 'Flatten Form on Save',
                    active: flattenForm,
                    onSelect: () => setFlattenForm((prev) => !prev),
                  },
                ]}
              />

              {/* Search & Field Counter Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs font-semibold text-[#475569] tabular-nums">
                  {isAr
                    ? `عرض ${filteredFields.length} من أصل ${fields.length} حقل (${editableFieldsCount} قابل للتعديل)`
                    : `Showing ${filteredFields.length} of ${fields.length} fields (${editableFieldsCount} editable)`}
                </p>

                {fields.length > 4 && (
                  <div className="relative w-full sm:w-72">
                    <Search className="w-3.5 h-3.5 text-[#64748B] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="formFieldFilter"
                      type="search"
                      value={fieldFilter}
                      onChange={(e) => setFieldFilter(e.target.value)}
                      placeholder={isAr ? 'تصفية باسم الحقل أو نوعه...' : 'Filter by field name or type...'}
                      aria-label={isAr ? 'تصفية حقول النموذج' : 'Filter form fields'}
                      className="w-full min-h-[38px] ps-8 pe-8 py-1.5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:bg-white focus:border-[#2563EB] outline-none"
                    />
                    {fieldFilter && (
                      <button
                        type="button"
                        onClick={() => setFieldFilter('')}
                        aria-label={t('tools.searchClear')}
                        className="p-1 text-[#64748B] hover:text-[#0F172A] absolute end-2 top-1/2 -translate-y-1/2 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Dynamic Form Fields Grid */}
              {filteredFields.length === 0 ? (
                <div className="p-6 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl text-center text-xs text-[#64748B]">
                  {isAr ? 'لا توجد حقول مطابقة لبحثك.' : 'No form fields match your current filter.'}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredFields.map((field, idx) => {
                    const inputId = `acro-field-${idx}`;
                    const currentValue = values[field.name];
                    const kindLabel =
                      field.kind === 'text'
                        ? isAr
                          ? 'نص'
                          : 'Text'
                        : field.kind === 'checkbox'
                          ? isAr
                            ? 'مربع اختيار'
                            : 'Checkbox'
                          : field.kind === 'dropdown'
                            ? isAr
                              ? 'قائمة منسدلة'
                              : 'Dropdown'
                            : field.kind === 'option-list'
                              ? isAr
                                ? 'قائمة خيارات'
                                : 'List'
                              : isAr
                                ? 'خيار وحيد'
                                : 'Radio';

                    return (
                      <div
                        key={field.name}
                        data-acroform-field={field.name}
                        className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl space-y-2 text-start"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <label
                            htmlFor={inputId}
                            className="text-xs font-bold text-[#17243A] break-all"
                          >
                            {field.name}
                          </label>
                          <div className="flex items-center gap-2 text-[11px] font-mono text-[#64748B]">
                            <span>{kindLabel}</span>
                            {field.readOnly && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 text-amber-700 font-sans font-semibold">
                                  <Lock className="w-3 h-3" />
                                  {isAr ? 'للقراءة فقط' : 'Read-only'}
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        {field.kind === 'text' && field.multiline && (
                          <textarea
                            id={inputId}
                            rows={3}
                            dir="auto"
                            disabled={field.readOnly}
                            value={typeof currentValue === 'string' ? currentValue : ''}
                            onChange={(e) =>
                              setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                            }
                            placeholder={isAr ? 'أدخل النص...' : 'Enter text...'}
                            className="w-full px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none disabled:opacity-60"
                          />
                        )}

                        {field.kind === 'text' && !field.multiline && (
                          <input
                            id={inputId}
                            type="text"
                            dir="auto"
                            disabled={field.readOnly}
                            value={typeof currentValue === 'string' ? currentValue : ''}
                            onChange={(e) =>
                              setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                            }
                            placeholder={isAr ? 'أدخل القيمة...' : 'Enter value...'}
                            className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none disabled:opacity-60"
                          />
                        )}

                        {field.kind === 'checkbox' && (
                          <label
                            htmlFor={inputId}
                            className="inline-flex items-center gap-2.5 min-h-[40px] px-3 py-1.5 bg-white border border-[#E2E8F0] rounded-xl cursor-pointer hover:border-[#2563EB]/40 transition-colors"
                          >
                            <input
                              id={inputId}
                              type="checkbox"
                              disabled={field.readOnly}
                              checked={Boolean(currentValue)}
                              onChange={(e) =>
                                setValues((prev) => ({ ...prev, [field.name]: e.target.checked }))
                              }
                              className="w-4 h-4 accent-[#2563EB] rounded border-[#E2E8F0]"
                            />
                            <span className="text-xs font-medium text-[#17243A]">
                              {Boolean(currentValue)
                                ? isAr
                                  ? 'محدد'
                                  : 'Checked'
                                : isAr
                                  ? 'غير محدد'
                                  : 'Unchecked'}
                            </span>
                          </label>
                        )}

                        {(field.kind === 'dropdown' || field.kind === 'option-list') && (
                          <select
                            id={inputId}
                            disabled={field.readOnly}
                            value={typeof currentValue === 'string' ? currentValue : ''}
                            onChange={(e) =>
                              setValues((prev) => ({ ...prev, [field.name]: e.target.value }))
                            }
                            className="w-full min-h-[42px] px-3 py-2 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#0F172A] focus:border-[#2563EB] outline-none disabled:opacity-60"
                          >
                            <option value="">{isAr ? '-- اختر قيمة --' : '-- Select option --'}</option>
                            {field.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        )}

                        {field.kind === 'radio' && (
                          <div
                            id={inputId}
                            role="radiogroup"
                            aria-label={field.name}
                            className="flex flex-wrap gap-2"
                          >
                            {field.options.map((opt) => {
                              const isSelected = currentValue === opt;
                              return (
                                <label
                                  key={opt}
                                  className={`inline-flex items-center gap-2 min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer transition-colors ${
                                    isSelected
                                      ? 'bg-[#EFF6FF] border-[#2563EB] text-[#102A56]'
                                      : 'bg-white border-[#E2E8F0] text-[#17243A]'
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name={`radio-${idx}-${field.name}`}
                                    value={opt}
                                    disabled={field.readOnly}
                                    checked={isSelected}
                                    onChange={() =>
                                      setValues((prev) => ({ ...prev, [field.name]: opt }))
                                    }
                                    className="w-4 h-4 accent-[#2563EB]"
                                  />
                                  <span>{opt}</span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Flatten Toggle */}
              <label
                htmlFor="flattenFormToggle"
                className="flex items-start gap-2.5 p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl cursor-pointer hover:border-[#2563EB]/40 transition-colors text-start"
              >
                <input
                  id="flattenFormToggle"
                  type="checkbox"
                  checked={flattenForm}
                  onChange={(e) => setFlattenForm(e.target.checked)}
                  className="w-4 h-4 mt-0.5 accent-[#2563EB] rounded border-[#E2E8F0]"
                />
                <div className="space-y-0.5">
                  <span className="block text-xs font-bold text-[#17243A]">
                    {isAr
                      ? 'تسطيح حقول النموذج (تثبيت الإجابات نهائياً ومنع التعديل)'
                      : 'Flatten form fields (lock answers permanently into the PDF pages)'}
                  </span>
                  <span className="block text-[11px] text-[#64748B]">
                    {isAr
                      ? 'يحول الحقول المعبأة إلى نص ثابت غير قابل للتعديل داخل الصفحات قبل الإرسال أو الأرشفة.'
                      : 'Converts interactive inputs into static page content so recipients cannot alter entered values.'}
                  </span>
                </div>
              </label>

              <ToolErrorBanner message={errorMessage} />

              <ToolActionBar
                statusNote={
                  <span className="inline-flex items-center gap-1.5 text-xs">
                    <CheckSquare className="w-3.5 h-3.5 text-[#10B981]" />
                    <span>
                      {isAr
                        ? `${editableFieldsCount} حقول جاهزة للحفظ محلياً`
                        : `${editableFieldsCount} editable field${editableFieldsCount === 1 ? '' : 's'} ready`}
                    </span>
                  </span>
                }
              >
                <button
                  type="button"
                  disabled={fields.length === 0}
                  onClick={handleApplyFill}
                  className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] disabled:bg-slate-300 disabled:cursor-not-allowed rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SquareCheckBig className="w-4 h-4" />
                  <span>{t('tool.fillForm.button')}</span>
                </button>
              </ToolActionBar>
            </>
          )}
        </div>
      )}
    </div>
  );
};
