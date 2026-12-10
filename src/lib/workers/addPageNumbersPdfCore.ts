import { StandardFonts, rgb } from 'pdf-lib';
import { AddPageNumbersOptions, ProcessingFile, ProcessingResult } from '../../types';
import { loadUnencryptedPdf, readFileAsArrayBuffer } from '../pdfUtils';
import {
  drawVisualPdfLine,
  embedMultilingualPdfFonts,
  measureVisualLineWidth,
  shapeLogicalLineForPdf,
} from '../arabicPdfText';

export interface PageNumbersProgressCallback {
  (current: number, total: number, message: string): void;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const err = new Error('Page numbering cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

export async function runAddPageNumbersPdfCore(
  fileItem: ProcessingFile,
  options: AddPageNumbersOptions,
  onProgress?: PageNumbersProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  throwIfAborted(signal);
  const isArabic = options.language === 'ar';
  const arrayBuffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal);

  onProgress?.(
    1,
    10,
    isArabic
      ? 'جاري تحميل صفحات PDF وتضمين الخطوط...'
      : 'Loading PDF pages and embedding typography...'
  );

  const pdfDoc = await loadUnencryptedPdf(arrayBuffer);
  const totalPages = pdfDoc.getPageCount();

  if (totalPages === 0) {
    throw new Error('The PDF document contains no pages.');
  }

  const useUnicodeFonts = isArabic && options.format !== 'number';
  const standardFont = useUnicodeFonts ? null : await pdfDoc.embedFont(StandardFonts.Helvetica);
  const unicodeFonts = useUnicodeFonts ? await embedMultilingualPdfFonts(pdfDoc) : null;

  const fontSize = Math.min(24, Math.max(8, Math.round(options.fontSize || 11)));
  const startNumber = Math.max(1, Math.round(options.startNumber || 1));
  const shouldSkipFirst = options.skipFirstPage && totalPages > 1;
  const numberedTotal = shouldSkipFirst ? totalPages - 1 : totalPages;
  const pages = pdfDoc.getPages();
  let numberedCount = 0;
  const totalSteps = Math.max(1, totalPages + 1);

  for (let idx = 0; idx < totalPages; idx++) {
    throwIfAborted(signal);
    onProgress?.(
      idx + 1,
      totalSteps,
      isArabic
        ? `ترقيم الصفحة ${idx + 1} من ${totalPages}...`
        : `Numbering page ${idx + 1} of ${totalPages}...`
    );

    if (shouldSkipFirst && idx === 0) {
      continue;
    }

    const page = pages[idx];
    const displayNum = startNumber + numberedCount;
    const displayTotal = startNumber + numberedTotal - 1;
    numberedCount += 1;

    let label = String(displayNum);
    if (options.format === 'page_n') {
      label = isArabic ? `صفحة ${displayNum}` : `Page ${displayNum}`;
    } else if (options.format === 'page_n_of_total') {
      label = isArabic
        ? `الصفحة ${displayNum} من ${displayTotal}`
        : `Page ${displayNum} of ${displayTotal}`;
    }

    const visualLabel = unicodeFonts
      ? shapeLogicalLineForPdf(label, 'rtl', unicodeFonts)
      : label;

    const cropBox = page.getCropBox();
    const boxX = cropBox.x || 0;
    const boxY = cropBox.y || 0;
    const boxWidth = cropBox.width;
    const boxHeight = cropBox.height;

    const textWidth = unicodeFonts
      ? measureVisualLineWidth(visualLabel, fontSize, false, unicodeFonts)
      : standardFont!.widthOfTextAtSize(label, fontSize);
    const horizontalMargin = Math.min(36, boxWidth * 0.08);
    const verticalMargin = Math.min(28, boxHeight * 0.06);

    let x = boxX + (boxWidth - textWidth) / 2;
    let y = boxY + verticalMargin;

    switch (options.position) {
      case 'bottom-left':
        x = boxX + horizontalMargin;
        y = boxY + verticalMargin;
        break;
      case 'bottom-right':
        x = boxX + boxWidth - horizontalMargin - textWidth;
        y = boxY + verticalMargin;
        break;
      case 'top-left':
        x = boxX + horizontalMargin;
        y = boxY + boxHeight - verticalMargin - fontSize * 0.75;
        break;
      case 'top-center':
        x = boxX + (boxWidth - textWidth) / 2;
        y = boxY + boxHeight - verticalMargin - fontSize * 0.75;
        break;
      case 'top-right':
        x = boxX + boxWidth - horizontalMargin - textWidth;
        y = boxY + boxHeight - verticalMargin - fontSize * 0.75;
        break;
      case 'bottom-center':
      default:
        x = boxX + (boxWidth - textWidth) / 2;
        y = boxY + verticalMargin;
        break;
    }

    const safeX = Math.max(boxX + 8, x);
    const safeY = Math.max(boxY + 8, y);

    if (unicodeFonts) {
      drawVisualPdfLine(page, visualLabel, unicodeFonts, {
        x: safeX,
        y: safeY,
        size: fontSize,
        bold: false,
        color: rgb(0.18, 0.22, 0.28),
        dir: 'rtl',
      });
    } else {
      page.drawText(label, {
        x: safeX,
        y: safeY,
        size: fontSize,
        font: standardFont!,
        color: rgb(0.18, 0.22, 0.28),
      });
    }
  }

  throwIfAborted(signal);
  pdfDoc.setProducer('PDFQuick');
  const numberedBytes = await pdfDoc.save();
  const blob = new Blob([numberedBytes.slice().buffer], { type: 'application/pdf' });

  onProgress?.(
    totalSteps,
    totalSteps,
    isArabic ? 'جارٍ إنهاء ملف PDF المرقّم...' : 'Finalizing numbered PDF...'
  );

  const baseName = fileItem.name.replace(/\.[^/.]+$/, '');
  return {
    blob,
    downloadName: `${baseName}-numbered.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: totalPages,
    itemCount: numberedCount,
    message: `Added formatted page numbers to ${numberedCount} of ${totalPages} page(s).`,
  };
}
