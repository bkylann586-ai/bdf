import { StandardFonts, rgb } from 'pdf-lib';
import { HeaderFooterPdfOptions, ProcessingFile, ProcessingResult } from '../../types';
import { formatBytes, readFileAsArrayBuffer } from '../fileHelpers';
import { loadUnencryptedPdf, parsePageRange } from '../pdfUtils';
import {
  drawVisualPdfLine,
  embedMultilingualPdfFonts,
  measureVisualLineWidth,
  shapeLogicalLineForPdf,
} from '../arabicPdfText';

export interface HeaderFooterProgressCallback {
  (current: number, total: number, message: string): void;
}

function throwIfAborted(signal?: AbortSignal, isAr?: boolean): void {
  if (signal?.aborted) {
    const err = new Error(isAr ? 'تم إلغاء إضافة الرأس والتذييل.' : 'Header & footer stamping cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

export function resolveHeaderFooterTemplate(
  template: string,
  vars: { page: number; total: number; date: string; filename: string }
): string {
  if (!template) return '';
  return template
    .replace(/\{page\}/gi, String(vars.page))
    .replace(/\{total\}/gi, String(vars.total))
    .replace(/\{date\}/gi, vars.date)
    .replace(/\{filename\}/gi, vars.filename)
    .trim();
}

export async function runHeaderFooterPdfCore(
  fileItem: ProcessingFile,
  options: HeaderFooterPdfOptions,
  onProgress?: HeaderFooterProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';

  const hasAnyTemplate = [
    options.headerLeft,
    options.headerCenter,
    options.headerRight,
    options.footerLeft,
    options.footerCenter,
    options.footerRight,
  ].some((val) => typeof val === 'string' && val.trim().length > 0);

  if (!hasAnyTemplate) {
    throw new Error(
      isAr
        ? 'أدخل نصاً في خانة رأس أو تذييل واحدة على الأقل.'
        : 'Enter text in at least one header or footer slot before applying.'
    );
  }

  throwIfAborted(signal, isAr);
  onProgress?.(
    1,
    10,
    isAr ? 'جاري تحميل مستند PDF داخل العامل...' : 'Loading PDF document inside Web Worker...'
  );

  const buffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal, isAr);

  const pdfDoc = await loadUnencryptedPdf(buffer, { updateMetadata: false });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  if (totalPages === 0) {
    throw new Error(isAr ? 'لا يحتوي ملف PDF على أي صفحات.' : 'The PDF document contains no pages.');
  }

  let targetIndices: number[];
  if (options.pageSelection === 'range') {
    targetIndices = parsePageRange(options.pageRange, totalPages, options.language);
  } else {
    targetIndices = Array.from({ length: totalPages }, (_, i) => i);
  }

  const shouldSkipFirst = Boolean(options.skipFirstPage) && totalPages > 1;
  const filteredIndices = shouldSkipFirst
    ? targetIndices.filter((idx) => idx !== 0)
    : targetIndices;

  if (filteredIndices.length === 0) {
    throw new Error(
      isAr ? 'لا توجد صفحات مطابقة لتطبيق الرأس والتذييل.' : 'No target pages selected for headers or footers.'
    );
  }

  const baseName = fileItem.name.replace(/\.[^/.]+$/, '') || 'document';
  const dateText =
    options.dateText?.trim() ||
    new Date().toISOString().slice(0, 10);

  const combinedRaw = [
    options.headerLeft,
    options.headerCenter,
    options.headerRight,
    options.footerLeft,
    options.footerCenter,
    options.footerRight,
    baseName,
    dateText,
  ].join(' ');
  const needsUnicode = /[^\x20-\x7e]/.test(combinedRaw);

  const standardFont = needsUnicode ? null : await pdfDoc.embedFont(StandardFonts.Helvetica);
  const unicodeFonts = needsUnicode ? await embedMultilingualPdfFonts(pdfDoc) : null;

  const fontSize = Math.min(20, Math.max(8, Math.round(options.fontSize || 10)));
  const margin = Math.min(72, Math.max(12, Math.round(options.margin || 24)));
  const ink = rgb(0.18, 0.22, 0.28);

  const drawSlot = (
    page: (typeof pages)[number],
    rawTemplate: string,
    pageNum: number,
    slotBand: 'header' | 'footer',
    slotAlign: 'left' | 'center' | 'right'
  ) => {
    const resolved = resolveHeaderFooterTemplate(rawTemplate, {
      page: pageNum,
      total: totalPages,
      date: dateText,
      filename: baseName,
    });
    if (!resolved) return;

    const box = page.getCropBox() || page.getMediaBox();
    const boxX = box.x || 0;
    const boxY = box.y || 0;
    const boxW = box.width;
    const boxH = box.height;

    const visual = unicodeFonts
      ? shapeLogicalLineForPdf(resolved, 'auto', unicodeFonts)
      : resolved;
    const textWidth = unicodeFonts
      ? measureVisualLineWidth(visual, fontSize, false, unicodeFonts)
      : standardFont!.widthOfTextAtSize(resolved, fontSize);

    const safeMarginX = Math.min(margin, Math.max(10, boxW * 0.12));
    const safeMarginY = Math.min(margin, Math.max(10, boxH * 0.1));

    let x = boxX + safeMarginX;
    if (slotAlign === 'center') {
      x = boxX + (boxW - textWidth) / 2;
    } else if (slotAlign === 'right') {
      x = boxX + boxW - safeMarginX - textWidth;
    }
    x = Math.max(boxX + 8, Math.min(boxX + boxW - textWidth - 8, x));

    const y =
      slotBand === 'header'
        ? Math.min(boxY + boxH - 10 - fontSize, boxY + boxH - safeMarginY - fontSize * 0.75)
        : Math.max(boxY + 8, boxY + safeMarginY);

    if (unicodeFonts) {
      drawVisualPdfLine(page, visual, unicodeFonts, {
        x,
        y,
        size: fontSize,
        bold: false,
        color: ink,
        dir: /[\u0600-\u06FF]/.test(resolved) ? 'rtl' : 'ltr',
      });
    } else {
      page.drawText(resolved, {
        x,
        y,
        size: fontSize,
        font: standardFont!,
        color: ink,
      });
    }
  };

  const totalSteps = filteredIndices.length + 2;
  for (let i = 0; i < filteredIndices.length; i++) {
    throwIfAborted(signal, isAr);
    const pageIdx = filteredIndices[i];
    const page = pages[pageIdx];
    const pageNum = pageIdx + 1;

    onProgress?.(
      i + 2,
      totalSteps,
      isAr
        ? `تطبيق الرأس والتذييل على الصفحة ${pageNum} من ${totalPages}...`
        : `Applying header & footer to page ${pageNum} of ${totalPages}...`
    );

    drawSlot(page, options.headerLeft, pageNum, 'header', 'left');
    drawSlot(page, options.headerCenter, pageNum, 'header', 'center');
    drawSlot(page, options.headerRight, pageNum, 'header', 'right');
    drawSlot(page, options.footerLeft, pageNum, 'footer', 'left');
    drawSlot(page, options.footerCenter, pageNum, 'footer', 'center');
    drawSlot(page, options.footerRight, pageNum, 'footer', 'right');
  }

  throwIfAborted(signal, isAr);
  pdfDoc.setProducer('PDFQuick');
  const outBytes = await pdfDoc.save({ useObjectStreams: true });
  throwIfAborted(signal, isAr);

  onProgress?.(
    totalSteps,
    totalSteps,
    isAr ? 'تم حفظ ملف PDF مع الرأس والتذييل.' : 'Header & footer PDF ready for download.'
  );

  const blob = new Blob([new Uint8Array(outBytes)], { type: 'application/pdf' });
  return {
    blob,
    downloadName: `${baseName}_header_footer.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: totalPages,
    itemCount: filteredIndices.length,
    message: isAr
      ? `تمت إضافة الرأس والتذييل إلى ${filteredIndices.length} صفحة محلياً (${formatBytes(fileItem.size)} ← ${formatBytes(blob.size)}).`
      : `Applied header & footer stamps to ${filteredIndices.length} page(s) locally (${formatBytes(fileItem.size)} → ${formatBytes(blob.size)}).`,
  };
}
