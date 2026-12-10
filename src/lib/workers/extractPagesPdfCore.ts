import { PDFDocument } from 'pdf-lib';
import JSZip from 'jszip';
import { ExtractPagesOptions, ProcessingFile, ProcessingResult } from '../../types';
import { loadUnencryptedPdf, parsePageRange, readFileAsArrayBuffer } from '../pdfUtils';

export interface ExtractPagesProgressCallback {
  (current: number, total: number, message: string): void;
}

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const err = new Error('Extraction cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

export async function runExtractPagesPdfCore(
  fileItem: ProcessingFile,
  options: ExtractPagesOptions,
  onProgress?: ExtractPagesProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (!options.pageRange.trim()) {
    throw new Error('Please select at least 1 page or enter a page range to extract (e.g. 1, 3-5).');
  }

  throwIfAborted(signal);
  if (onProgress) onProgress(1, 3, 'Loading PDF page tree...');
  const arrayBuffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal);

  const srcDoc = await loadUnencryptedPdf(arrayBuffer);
  throwIfAborted(signal);
  const totalPages = srcDoc.getPageCount();

  if (totalPages === 0) {
    throw new Error('The PDF document contains no pages.');
  }

  const pageIndices = parsePageRange(options.pageRange, totalPages);
  if (pageIndices.length === 0) {
    throw new Error('Please select at least 1 valid page to extract.');
  }

  const baseName = fileItem.name.replace(/\.[^/.]+$/, '');

  if (options.outputMode === 'separate-zip') {
    const zip = new JSZip();
    const folder = zip.folder(`${baseName}_extracted`) || zip;
    const padLen = String(totalPages).length;

    for (let i = 0; i < pageIndices.length; i++) {
      throwIfAborted(signal);
      const srcIdx = pageIndices[i];
      if (onProgress) {
        onProgress(
          i + 1,
          pageIndices.length + 1,
          `Extracting page ${srcIdx + 1} (${i + 1}/${pageIndices.length})...`
        );
      }
      const singleDoc = await PDFDocument.create();
      singleDoc.setTitle(`${baseName} - Page ${srcIdx + 1}`);
      singleDoc.setProducer('PDFQuick');
      const [copiedPage] = await singleDoc.copyPages(srcDoc, [srcIdx]);
      singleDoc.addPage(copiedPage);
      const pageBytes = await singleDoc.save();
      const padPage = String(srcIdx + 1).padStart(padLen, '0');
      folder.file(`${baseName}_page_${padPage}.pdf`, pageBytes);
    }

    throwIfAborted(signal);
    if (onProgress) {
      onProgress(pageIndices.length + 1, pageIndices.length + 1, 'Packaging ZIP archive...');
    }

    const zipBlob = await zip.generateAsync({
      type: 'blob',
      compression: 'DEFLATE',
      compressionOptions: { level: 6 },
    });
    throwIfAborted(signal);

    return {
      blob: zipBlob,
      downloadName: `${baseName}-extracted-pages.zip`,
      fileSize: zipBlob.size,
      originalSize: fileItem.size,
      pageCount: pageIndices.length,
      itemCount: pageIndices.length,
      message: `Extracted ${pageIndices.length} page(s) into individual PDFs packaged in a ZIP archive.`,
    };
  }

  throwIfAborted(signal);
  if (onProgress) {
    onProgress(2, 3, `Copying ${pageIndices.length} selected page(s) into a new PDF...`);
  }

  const outputDoc = await PDFDocument.create();
  outputDoc.setTitle(`${baseName} - Extracted Pages`);
  outputDoc.setProducer('PDFQuick');

  const copiedPages = await outputDoc.copyPages(srcDoc, pageIndices);
  for (const page of copiedPages) {
    outputDoc.addPage(page);
  }
  throwIfAborted(signal);

  const outputBytes = await outputDoc.save();
  throwIfAborted(signal);
  if (onProgress) onProgress(3, 3, 'Finalizing extracted PDF...');

  const blob = new Blob([outputBytes.slice().buffer], { type: 'application/pdf' });
  const rangeSlug = options.pageRange
    .trim()
    .replace(/[\s,]+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 32);

  return {
    blob,
    downloadName: `${baseName}-extracted-${rangeSlug || 'pages'}.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: copiedPages.length,
    itemCount: copiedPages.length,
    message: `Extracted ${copiedPages.length} page(s) into a clean PDF document.`,
  };
}
