import type { AllLanguageCode } from '../i18nConfig';
import { PDFDocument } from 'pdf-lib';
import { ProcessingFile, ProcessingResult } from '../../types';

export type RepairPdfProgressCallback = (current: number, total: number, message: string) => void;

function extractErrMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return typeof err === 'string' ? err : '';
}

function checkAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const err = new Error('Operation cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

export async function runRepairRebuildPdfCore(
  fileItem: ProcessingFile,
  language: AllLanguageCode = 'en',
  onProgress?: RepairPdfProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const isAr = language === 'ar';
  checkAborted(signal);

  onProgress?.(
    15,
    100,
    isAr
      ? 'جاري قراءة هيكل PDF ومحاولة استخلاص الصفحات السليمة...'
      : 'Scanning PDF document structure inside Web Worker...'
  );

  const inputBuffer = await fileItem.file.arrayBuffer();
  checkAborted(signal);

  let sourceDoc: PDFDocument;
  try {
    sourceDoc = await PDFDocument.load(inputBuffer, {
      ignoreEncryption: false,
      throwOnInvalidObject: false,
    });
  } catch (err: unknown) {
    const raw = extractErrMessage(err);
    if (/encrypted|password/i.test(raw)) {
      throw new Error(
        isAr
          ? 'هذا الملف مشفر بكلمة مرور. يرجى فك قفله أولاً عبر أداة فتح قفل PDF ثم إعادة المحاولة.'
          : 'This PDF is password-encrypted. Please unlock it first with Unlock PDF before repairing.'
      );
    }
    throw new Error(
      isAr
        ? 'تعذر تحليل جدول الكائنات عبر إعادة البناء القياسية. جرّب وضع استرداد qpdf-wasm أو تحقق من سلامة ترويسة الملف.'
        : 'Unable to parse PDF object catalog in rebuild mode. Try qpdf-wasm structure recovery or inspect file integrity.'
    );
  }

  const totalPages = sourceDoc.getPageCount();
  if (totalPages === 0) {
    throw new Error(
      isAr
        ? 'لم يُعثر على أي صفحات قابلة للاسترداد داخل هذا المستند.'
        : 'No recoverable pages were found in this document.'
    );
  }

  const rebuiltDoc = await PDFDocument.create();
  let copiedCount = 0;

  for (let i = 0; i < totalPages; i += 1) {
    checkAborted(signal);
    const pct = Math.min(88, 25 + Math.round(((i + 1) / totalPages) * 60));
    onProgress?.(
      pct,
      100,
      isAr ? `إعادة بناء الصفحة ${i + 1} من ${totalPages}...` : `Rebuilding page ${i + 1} of ${totalPages}...`
    );
    try {
      const [copiedPage] = await rebuiltDoc.copyPages(sourceDoc, [i]);
      rebuiltDoc.addPage(copiedPage);
      copiedCount += 1;
    } catch {
      // Skip irreparably corrupted individual page objects if remaining pages succeed
    }
  }

  if (copiedCount === 0) {
    throw new Error(
      isAr
        ? 'تحتوي جميع الصفحات على كائنات تالفة غير قابلة للنسخ في هذا الوضع.'
        : 'All page objects failed structure copy during clean page rebuild.'
    );
  }

  checkAborted(signal);
  onProgress?.(94, 100, isAr ? 'كتابة جدول XRef النظيف...' : 'Writing clean cross-reference table...');

  const outBytes = await rebuiltDoc.save({ useObjectStreams: true });
  const blob = new Blob([outBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  const baseName = fileItem.name.replace(/\.pdf$/i, '') || 'document';

  const skippedCount = totalPages - copiedCount;
  const diagReport = {
    mode: 'pdflib-rebuild',
    exitCode: skippedCount > 0 ? 3 : 0,
    warningsCount: skippedCount,
    warnings:
      skippedCount > 0
        ? [
            isAr
              ? `تم تخطي ${skippedCount} صفحة غير قابلة للقراءة وإعادة بناء ${copiedCount} صفحة.`
              : `Skipped ${skippedCount} unreadable page(s) and rebuilt ${copiedCount} clean page(s).`,
          ]
        : [],
  };

  onProgress?.(100, 100, isAr ? 'تمت إعادة بناء الملف بنجاح.' : 'Clean PDF rebuild finished.');

  return {
    blob,
    downloadName: `${baseName}_repaired.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: copiedCount,
    message: JSON.stringify(diagReport),
    alreadyCompressed: false,
    itemCount: 1,
  };
}
