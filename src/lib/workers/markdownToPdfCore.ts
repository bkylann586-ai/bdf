import { PDFDocument, rgb } from 'pdf-lib';
import { MarkdownToPdfOptions, ProcessingResult } from '../../types';
import { formatBytes } from '../fileHelpers';
import { parseDocumentToBlocks } from '../markdownHtmlParser';
import {
  drawVisualPdfLine,
  embedMultilingualPdfFonts,
  wrapMultilingualText,
} from '../arabicPdfText';

export type MarkdownToPdfProgressCallback = (current: number, total: number, message: string) => void;

function checkAborted(signal?: AbortSignal, isAr?: boolean): void {
  if (signal?.aborted) {
    const err = new Error(
      isAr ? 'تم إلغاء تحويل النص إلى PDF.' : 'Text/Markdown to PDF conversion cancelled.'
    );
    err.name = 'AbortError';
    throw err;
  }
}

export async function runMarkdownToPdfCore(
  options: MarkdownToPdfOptions,
  onProgress?: MarkdownToPdfProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';
  checkAborted(signal, isAr);

  const blocks = parseDocumentToBlocks(options.content, options.inputFormat);
  if (blocks.length === 0) {
    throw new Error(
      isAr
        ? 'أدخل نصاً أو شيفرة Markdown/HTML صالحة قبل التصدير إلى PDF.'
        : 'Please enter some non-empty text, Markdown, or HTML content before generating a PDF.'
    );
  }

  onProgress?.(
    1,
    10,
    isAr ? 'جاري تهيئة الصفحات والخطوط محلياً...' : 'Initializing PDF pages and multilingual fonts...'
  );

  const pdfDoc = await PDFDocument.create();
  if (options.documentTitle?.trim()) {
    pdfDoc.setTitle(options.documentTitle.trim());
  }
  pdfDoc.setCreator('PDFQuick Browser Text-to-PDF Engine');

  const fonts = await embedMultilingualPdfFonts(pdfDoc);
  checkAborted(signal, isAr);

  const [pageWidth, pageHeight]: [number, number] =
    options.paperSize === 'a4' ? [595.28, 841.89] : [612, 792];

  const marginPts =
    options.marginPreset === 'compact' ? 36 : options.marginPreset === 'wide' ? 68 : 52;
  const bottomReserve = options.includePageNumbers ? marginPts + 22 : marginPts;
  const contentWidth = Math.max(120, pageWidth - marginPts * 2);
  const baseFontSize = Math.min(18, Math.max(9, options.fontSize || 11));

  let currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let cursorY = pageHeight - marginPts;

  const ensureSpace = (neededHeight: number) => {
    if (cursorY - neededHeight < bottomReserve) {
      currentPage = pdfDoc.addPage([pageWidth, pageHeight]);
      cursorY = pageHeight - marginPts;
    }
  };

  onProgress?.(
    4,
    10,
    isAr ? 'جاري تنسيق الفقرات وتوزيع الصفحات...' : 'Laying out formatted text across PDF pages...'
  );

  for (let idx = 0; idx < blocks.length; idx += 1) {
    if (idx % 10 === 0) {
      checkAborted(signal, isAr);
    }
    const block = blocks[idx];

    if (block.kind === 'hr') {
      ensureSpace(18);
      currentPage.drawLine({
        start: { x: marginPts, y: cursorY - 6 },
        end: { x: pageWidth - marginPts, y: cursorY - 6 },
        thickness: 0.75,
        color: rgb(0.82, 0.86, 0.92),
      });
      cursorY -= 18;
      continue;
    }

    if (block.kind === 'heading') {
      const headingSize =
        block.level === 1
          ? Math.round(baseFontSize * 1.75)
          : block.level === 2
            ? Math.round(baseFontSize * 1.38)
            : Math.round(baseFontSize * 1.16);
      const lineHeight = headingSize * 1.38;
      const lines = wrapMultilingualText(
        block.text,
        headingSize,
        contentWidth,
        true,
        fonts,
        'auto'
      );

      if (cursorY < pageHeight - marginPts - 4) {
        cursorY -= Math.round(baseFontSize * 0.45);
      }

      for (const line of lines) {
        ensureSpace(lineHeight + 2);
        cursorY -= headingSize;
        drawVisualPdfLine(currentPage, line.visual, fonts, {
          x: marginPts,
          y: cursorY,
          maxWidth: contentWidth,
          size: headingSize,
          bold: true,
          color: rgb(0.06, 0.12, 0.24),
          align: 'auto',
          dir: line.dir,
        });
        cursorY -= lineHeight - headingSize;
      }
      cursorY -= 6;
      continue;
    }

    if (block.kind === 'blockquote') {
      const quoteSize = Math.max(9, baseFontSize - 0.5);
      const lineHeight = quoteSize * 1.48;
      const inset = 16;
      const lines = wrapMultilingualText(
        block.text,
        quoteSize,
        contentWidth - inset,
        false,
        fonts,
        'auto'
      );

      const isBlockRtl = lines[0]?.dir === 'rtl';
      for (const line of lines) {
        ensureSpace(lineHeight + 2);
        const topBarY = cursorY;
        cursorY -= quoteSize;
        const barX = isBlockRtl ? pageWidth - marginPts - 4 : marginPts + 4;
        currentPage.drawRectangle({
          x: barX,
          y: cursorY - 3,
          width: 2.5,
          height: lineHeight - 1,
          color: rgb(0.15, 0.39, 0.92),
        });
        drawVisualPdfLine(currentPage, line.visual, fonts, {
          x: isBlockRtl ? marginPts : marginPts + inset,
          y: cursorY,
          maxWidth: contentWidth - inset,
          size: quoteSize,
          bold: false,
          color: rgb(0.28, 0.34, 0.43),
          align: 'auto',
          dir: line.dir,
        });
        cursorY = topBarY - lineHeight;
      }
      cursorY -= 8;
      continue;
    }

    if (block.kind === 'code') {
      const codeSize = Math.max(8.5, baseFontSize - 1.5);
      const lineHeight = codeSize * 1.45;
      const codeLines = block.text.split(/\r?\n/);
      for (const rawCodeLine of codeLines) {
        const wrapped = wrapMultilingualText(
          rawCodeLine || ' ',
          codeSize,
          contentWidth - 20,
          false,
          fonts,
          'ltr'
        );
        for (const line of wrapped) {
          ensureSpace(lineHeight + 4);
          currentPage.drawRectangle({
            x: marginPts,
            y: cursorY - lineHeight + 2,
            width: contentWidth,
            height: lineHeight,
            color: rgb(0.95, 0.97, 0.99),
          });
          cursorY -= codeSize + 1;
          drawVisualPdfLine(currentPage, line.visual, fonts, {
            x: marginPts + 10,
            y: cursorY,
            maxWidth: contentWidth - 20,
            size: codeSize,
            bold: false,
            color: rgb(0.1, 0.15, 0.25),
            align: 'left',
            dir: 'ltr',
          });
          cursorY -= lineHeight - codeSize - 1;
        }
      }
      cursorY -= 8;
      continue;
    }

    if (block.kind === 'list-item') {
      const lineHeight = baseFontSize * 1.48;
      const prefix = block.ordered ? `${block.index}. ` : '• ';
      const lines = wrapMultilingualText(
        `${prefix}${block.text}`,
        baseFontSize,
        contentWidth - 10,
        false,
        fonts,
        'auto'
      );

      for (const line of lines) {
        ensureSpace(lineHeight + 2);
        cursorY -= baseFontSize;
        drawVisualPdfLine(currentPage, line.visual, fonts, {
          x: line.dir === 'rtl' ? marginPts : marginPts + 8,
          y: cursorY,
          maxWidth: contentWidth - 10,
          size: baseFontSize,
          bold: false,
          color: rgb(0.12, 0.16, 0.24),
          align: 'auto',
          dir: line.dir,
        });
        cursorY -= lineHeight - baseFontSize;
      }
      cursorY -= 4;
      continue;
    }

    // Standard Paragraph
    const lineHeight = baseFontSize * 1.5;
    const isBold = Boolean(block.bold);
    const lines = wrapMultilingualText(
      block.text,
      baseFontSize,
      contentWidth,
      isBold,
      fonts,
      'auto'
    );

    for (const line of lines) {
      ensureSpace(lineHeight + 2);
      cursorY -= baseFontSize;
      drawVisualPdfLine(currentPage, line.visual, fonts, {
        x: marginPts,
        y: cursorY,
        maxWidth: contentWidth,
        size: baseFontSize,
        bold: isBold,
        color: rgb(0.12, 0.16, 0.24),
        align: 'auto',
        dir: line.dir,
      });
      cursorY -= lineHeight - baseFontSize;
    }
    cursorY -= 8;
  }

  checkAborted(signal, isAr);

  const pages = pdfDoc.getPages();
  const totalPages = pages.length;

  if (options.includePageNumbers && totalPages > 0) {
    for (let p = 0; p < totalPages; p += 1) {
      const label = `${p + 1} / ${totalPages}`;
      drawVisualPdfLine(pages[p], label, fonts, {
        x: marginPts,
        y: Math.max(18, marginPts * 0.45),
        maxWidth: contentWidth,
        size: 9,
        bold: false,
        color: rgb(0.42, 0.48, 0.56),
        align: 'center',
        dir: 'ltr',
      });
    }
  }

  onProgress?.(9, 10, isAr ? 'جاري حفظ ملف PDF النهائي...' : 'Writing PDF output bytes...');
  const outBytes = await pdfDoc.save();
  const blob = new Blob([outBytes.buffer as ArrayBuffer], { type: 'application/pdf' });

  const safeSlug = (options.documentTitle || 'document')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-+|-+$/g, '') || 'document';

  onProgress?.(10, 10, isAr ? 'اكتمل إنشاء ملف PDF.' : 'PDF generation complete.');

  return {
    blob,
    downloadName: `${safeSlug}.pdf`,
    fileSize: blob.size,
    pageCount: totalPages,
    itemCount: 1,
    message: isAr
      ? `تم إنشاء PDF من ${totalPages} صفحة محلياً (${formatBytes(blob.size)}).`
      : `Generated a ${totalPages}-page searchable PDF locally (${formatBytes(blob.size)}).`,
  };
}
