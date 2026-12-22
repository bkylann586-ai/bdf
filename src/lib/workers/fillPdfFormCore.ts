import type { AllLanguageCode } from '../i18nConfig';
import {
  PDFCheckBox,
  PDFDropdown,
  PDFOptionList,
  PDFRadioGroup,
  PDFTextField,
} from 'pdf-lib';
import {
  FillPdfFormOptions,
  InspectedPdfFormField,
  ProcessingFile,
  ProcessingResult,
} from '../../types';
import { formatBytes, readFileAsArrayBuffer } from '../fileHelpers';
import { loadUnencryptedPdf } from '../pdfUtils';
import {
  containsArabicScript,
  containsDevanagariScript,
  embedMultilingualPdfFonts,
  shapeLogicalLineForPdf,
} from '../arabicPdfText';

export interface FillFormProgressCallback {
  (current: number, total: number, message: string): void;
}

function throwIfAborted(signal?: AbortSignal, isAr?: boolean): void {
  if (signal?.aborted) {
    const err = new Error(isAr ? 'تم إلغاء معالجة النموذج.' : 'Form processing cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

export async function runInspectPdfFormCore(
  fileItem: ProcessingFile,
  language?: AllLanguageCode,
  onProgress?: FillFormProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const isAr = language === 'ar';
  throwIfAborted(signal, isAr);

  onProgress?.(
    1,
    3,
    isAr ? 'جاري فحص حقول النموذج التفاعلية (AcroForm)...' : 'Inspecting interactive AcroForm fields...'
  );

  const buffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal, isAr);

  const pdfDoc = await loadUnencryptedPdf(buffer, { updateMetadata: false });
  const totalPages = pdfDoc.getPageCount();
  if (totalPages <= 0) {
    throw new Error('The PDF document contains no pages.');
  }
  const form = pdfDoc.getForm();
  const rawFields = form.getFields();

  const inspected: InspectedPdfFormField[] = [];

  for (const field of rawFields) {
    const name = field.getName();
    const readOnly = typeof field.isReadOnly === 'function' ? field.isReadOnly() : false;

    if (field instanceof PDFTextField) {
      inspected.push({
        name,
        kind: 'text',
        value: field.getText() || '',
        checked: false,
        options: [],
        multiline: field.isMultiline(),
        readOnly,
      });
    } else if (field instanceof PDFCheckBox) {
      inspected.push({
        name,
        kind: 'checkbox',
        value: '',
        checked: field.isChecked(),
        options: [],
        multiline: false,
        readOnly,
      });
    } else if (field instanceof PDFDropdown) {
      const selected = field.getSelected();
      inspected.push({
        name,
        kind: 'dropdown',
        value: selected[0] || '',
        checked: false,
        options: field.getOptions(),
        multiline: false,
        readOnly,
      });
    } else if (field instanceof PDFOptionList) {
      const selected = field.getSelected();
      inspected.push({
        name,
        kind: 'option-list',
        value: selected[0] || '',
        checked: false,
        options: field.getOptions(),
        multiline: false,
        readOnly,
      });
    } else if (field instanceof PDFRadioGroup) {
      inspected.push({
        name,
        kind: 'radio',
        value: field.getSelected() || '',
        checked: false,
        options: field.getOptions(),
        multiline: false,
        readOnly,
      });
    }
  }

  onProgress?.(3, 3, isAr ? 'اكتمل فحص الحقول.' : 'Form inspection complete.');

  const jsonPayload = JSON.stringify({
    pageCount: totalPages,
    fields: inspected,
  });
  const blob = new Blob([jsonPayload], { type: 'application/json' });

  return {
    blob,
    downloadName: 'form-inspection.json',
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: totalPages,
    itemCount: inspected.length,
    message: String(inspected.length),
  };
}

export async function runFillPdfFormCore(
  fileItem: ProcessingFile,
  options: FillPdfFormOptions,
  onProgress?: FillFormProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';
  throwIfAborted(signal, isAr);

  onProgress?.(
    1,
    4,
    isAr ? 'جاري قراءة مستند PDF وحقوله...' : 'Loading PDF document and AcroForm fields...'
  );

  const buffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal, isAr);

  const pdfDoc = await loadUnencryptedPdf(buffer, { updateMetadata: false });
  const form = pdfDoc.getForm();
  const fields = form.getFields();

  if (fields.length === 0) {
    throw new Error(
      isAr
        ? 'هذا المستند لا يحتوي على حقول AcroForm قابلة للتعبئة (قد يكون ممسوحاً ضوئياً أو مسطحاً).'
        : 'This PDF contains zero fillable AcroForm fields (it may be scanned or flattened).'
    );
  }

  onProgress?.(
    2,
    4,
    isAr ? 'جاري كتابة القيم داخل حقول النموذج...' : 'Writing values into interactive PDF fields...'
  );

  let touchedNonAscii = false;
  let touchedArabic = false;
  let touchedDevanagari = false;
  for (const val of Object.values(options.values || {})) {
    if (typeof val === 'string') {
      if (/[^\x20-\x7e\r\n]/.test(val)) touchedNonAscii = true;
      if (containsArabicScript(val)) touchedArabic = true;
      if (containsDevanagariScript(val)) touchedDevanagari = true;
    }
  }

  const unicodeFonts = touchedNonAscii ? await embedMultilingualPdfFonts(pdfDoc) : null;

  let updatedCount = 0;
  for (const field of fields) {
    throwIfAborted(signal, isAr);
    if (typeof field.isReadOnly === 'function' && field.isReadOnly()) continue;

    const name = field.getName();
    if (!(name in (options.values || {}))) continue;
    const nextVal = options.values[name];

    if (field instanceof PDFTextField) {
      const strVal = typeof nextVal === 'string' ? nextVal : '';
      if (unicodeFonts && containsArabicScript(strVal) && unicodeFonts.arabicRegular) {
        const shaped = shapeLogicalLineForPdf(strVal, 'rtl', unicodeFonts);
        field.setText(shaped);
        field.updateAppearances(unicodeFonts.arabicRegular);
      } else if (unicodeFonts && containsDevanagariScript(strVal) && unicodeFonts.devanagariRegular) {
        field.setText(strVal);
        field.updateAppearances(unicodeFonts.devanagariRegular);
      } else if (unicodeFonts && /[^\x20-\x7e\r\n]/.test(strVal)) {
        field.setText(strVal);
        field.updateAppearances(unicodeFonts.latinRegular);
      } else {
        field.setText(strVal);
      }
      updatedCount += 1;
    } else if (field instanceof PDFCheckBox) {
      if (Boolean(nextVal)) {
        field.check();
      } else {
        field.uncheck();
      }
      updatedCount += 1;
    } else if (field instanceof PDFDropdown || field instanceof PDFOptionList) {
      const strVal = typeof nextVal === 'string' ? nextVal : '';
      if (strVal && field.getOptions().includes(strVal)) {
        field.select(strVal);
      } else if (!strVal) {
        field.clear();
      }
      updatedCount += 1;
    } else if (field instanceof PDFRadioGroup) {
      const strVal = typeof nextVal === 'string' ? nextVal : '';
      if (strVal && field.getOptions().includes(strVal)) {
        field.select(strVal);
      } else if (!strVal) {
        field.clear();
      }
      updatedCount += 1;
    }
  }

  if (options.flattenForm) {
    onProgress?.(
      3,
      4,
      isAr ? 'جاري تسطيح حقول النموذج وتثبيت القيم...' : 'Flattening form fields permanently...'
    );
    try {
      if (touchedArabic && unicodeFonts?.arabicRegular) {
        form.updateFieldAppearances(unicodeFonts.arabicRegular);
      } else if (touchedDevanagari && unicodeFonts?.devanagariRegular) {
        form.updateFieldAppearances(unicodeFonts.devanagariRegular);
      } else if (touchedNonAscii && unicodeFonts?.latinRegular) {
        form.updateFieldAppearances(unicodeFonts.latinRegular);
      }
    } catch {
      // Per-field appearances already updated where needed
    }
    form.flatten();
  }

  throwIfAborted(signal, isAr);
  onProgress?.(3, 4, isAr ? 'جاري حفظ النموذج المعبأ محلياً...' : 'Serializing filled PDF locally...');

  pdfDoc.setProducer('PDFQuick');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  throwIfAborted(signal, isAr);

  onProgress?.(4, 4, isAr ? 'اكتملت تعبئة النموذج بنجاح.' : 'Filled PDF form ready for download.');

  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  const baseName = fileItem.name.replace(/\.pdf$/i, '') || 'form';

  return {
    blob,
    downloadName: `${baseName}_filled.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: pdfDoc.getPageCount(),
    itemCount: updatedCount,
    message: isAr
      ? `تمت تعبئة ${updatedCount} حقلاً ${options.flattenForm ? 'وتسطيح النموذج نهائياً ' : ''}محلياً (${formatBytes(fileItem.size)} ← ${formatBytes(blob.size)}).`
      : `Filled ${updatedCount} form field(s)${options.flattenForm ? ' and flattened form' : ''} locally (${formatBytes(fileItem.size)} → ${formatBytes(blob.size)}).`,
  };
}
