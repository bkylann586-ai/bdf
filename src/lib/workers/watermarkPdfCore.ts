import { StandardFonts, degrees, rgb } from 'pdf-lib';
import { ProcessingFile, ProcessingResult, WatermarkColor, WatermarkOptions } from '../../types';
import { loadUnencryptedPdf, parsePageRange, readFileAsArrayBuffer } from '../pdfUtils';
import {
  drawVisualPdfLine,
  embedMultilingualPdfFonts,
  measureVisualLineWidth,
  shapeLogicalLineForPdf,
} from '../arabicPdfText';

export interface WatermarkProgressCallback {
  (current: number, total: number, message: string): void;
}

const COLOR_MAP: Record<WatermarkColor, ReturnType<typeof rgb>> = {
  slate: rgb(0.35, 0.4, 0.48),
  red: rgb(0.78, 0.14, 0.18),
  blue: rgb(0.12, 0.36, 0.72),
};

function isWinAnsiOnly(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    const valid = (code >= 32 && code <= 126) || (code >= 160 && code <= 255);
    if (!valid) return false;
  }
  return true;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const err = new Error('Watermarking cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

export async function runWatermarkPdfCore(
  fileItem: ProcessingFile,
  options: WatermarkOptions,
  onProgress?: WatermarkProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  throwIfAborted(signal);
  const watermarkText = options.text.trim();
  if (!watermarkText) {
    throw new Error('Please enter watermark text before applying.');
  }
  if (watermarkText.length > 80) {
    throw new Error('Watermark text must be 80 characters or fewer.');
  }

  const isAr = options.language === 'ar';
  const arrayBuffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal);

  onProgress?.(
    1,
    10,
    isAr ? 'جاري تحميل صفحات PDF والخطوط...' : 'Loading PDF pages and typography...'
  );

  const pdfDoc = await loadUnencryptedPdf(arrayBuffer);
  const totalPages = pdfDoc.getPageCount();

  if (totalPages === 0) {
    throw new Error('The PDF document contains no pages.');
  }

  let targetIndices: number[] = [];
  if (options.pageSelection === 'range') {
    if (!options.pageRange.trim()) {
      throw new Error('Please specify target pages or switch to All Pages.');
    }
    targetIndices = parsePageRange(options.pageRange, totalPages);
  } else {
    for (let i = 0; i < totalPages; i++) targetIndices.push(i);
  }

  const useMultilingualFonts = !isWinAnsiOnly(watermarkText);
  const standardFont = useMultilingualFonts
    ? null
    : await pdfDoc.embedFont(StandardFonts.HelveticaBold);
  const unicodeFonts = useMultilingualFonts
    ? await embedMultilingualPdfFonts(pdfDoc)
    : null;
  const visualWatermark = unicodeFonts
    ? shapeLogicalLineForPdf(watermarkText, 'auto', unicodeFonts)
    : watermarkText;

  const measureText = (size: number): number => {
    if (unicodeFonts) {
      return measureVisualLineWidth(visualWatermark, size, true, unicodeFonts);
    }
    return standardFont!.widthOfTextAtSize(watermarkText, size);
  };

  const opacity = Math.min(0.85, Math.max(0.1, options.opacity ?? 0.28));
  const baseFontSize = Math.min(96, Math.max(16, Math.round(options.fontSize || 48)));
  const color = COLOR_MAP[options.color] || COLOR_MAP.slate;
  const pages = pdfDoc.getPages();
  const totalSteps = Math.max(1, targetIndices.length + 1);

  for (let stepIdx = 0; stepIdx < targetIndices.length; stepIdx++) {
    throwIfAborted(signal);
    const pageIdx = targetIndices[stepIdx];
    const page = pages[pageIdx];

    onProgress?.(
      stepIdx + 1,
      totalSteps,
      isAr
        ? `تطبيق العلامة المائية على الصفحة ${stepIdx + 1} من ${targetIndices.length}...`
        : `Stamping "${watermarkText}" on page ${stepIdx + 1} of ${targetIndices.length}...`
    );

    const cropBox = page.getCropBox();
    const boxX = cropBox.x || 0;
    const boxY = cropBox.y || 0;
    const boxWidth = cropBox.width;
    const boxHeight = cropBox.height;

    const stampLine = (x: number, y: number, size: number, rotateDeg?: number) => {
      if (unicodeFonts) {
        drawVisualPdfLine(page, visualWatermark, unicodeFonts, {
          x,
          y,
          size,
          bold: true,
          color,
          opacity,
          rotateDeg,
        });
      } else {
        page.drawText(watermarkText, {
          x,
          y,
          size,
          font: standardFont!,
          color,
          opacity,
          ...(typeof rotateDeg === 'number' && rotateDeg !== 0
            ? { rotate: degrees(rotateDeg) }
            : {}),
        });
      }
    };

    if (options.position === 'tiled') {
      const tileFontSize = Math.max(14, Math.round(baseFontSize * 0.55));
      const textWidth = measureText(tileFontSize);
      const angleDeg = 35;
      const rad = (angleDeg * Math.PI) / 180;
      const cols = 2;
      const rows = 3;

      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = boxX + ((c + 0.5) / cols) * boxWidth;
          const cy = boxY + ((r + 0.5) / rows) * boxHeight;
          const x = cx - (textWidth / 2) * Math.cos(rad);
          const y = cy - (textWidth / 2) * Math.sin(rad);

          stampLine(x, y, tileFontSize, angleDeg);
        }
      }
      continue;
    }

    const rawWidth = measureText(baseFontSize);
    const maxAllowedSpan =
      options.position === 'diagonal'
        ? Math.hypot(boxWidth, boxHeight) * 0.72
        : boxWidth * 0.84;
    const effectiveFontSize =
      rawWidth > maxAllowedSpan && rawWidth > 0
        ? Math.max(14, baseFontSize * (maxAllowedSpan / rawWidth))
        : baseFontSize;

    const textWidth = measureText(effectiveFontSize);
    const textHeight = effectiveFontSize * 0.7;
    const cx = boxX + boxWidth / 2;
    const cy = boxY + boxHeight / 2;

    if (options.position === 'center') {
      stampLine(cx - textWidth / 2, cy - textHeight / 2, effectiveFontSize);
    } else {
      const angleDeg = 45;
      const rad = (angleDeg * Math.PI) / 180;
      const x = cx - (textWidth / 2) * Math.cos(rad) + (textHeight / 2) * Math.sin(rad);
      const y = cy - (textWidth / 2) * Math.sin(rad) - (textHeight / 2) * Math.cos(rad);

      stampLine(x, y, effectiveFontSize, angleDeg);
    }
  }

  throwIfAborted(signal);
  pdfDoc.setProducer('PDFQuick');
  const stampedBytes = await pdfDoc.save();
  const blob = new Blob([stampedBytes.slice().buffer], { type: 'application/pdf' });

  onProgress?.(
    totalSteps,
    totalSteps,
    isAr ? 'جارٍ إنهاء ملف PDF...' : 'Finalizing watermarked PDF...'
  );

  const baseName = fileItem.name.replace(/\.[^/.]+$/, '');
  return {
    blob,
    downloadName: `${baseName}-watermarked.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: totalPages,
    itemCount: targetIndices.length,
    message: `Applied "${watermarkText}" watermark to ${targetIndices.length} of ${totalPages} page(s).`,
  };
}
