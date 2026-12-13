import type { AllLanguageCode } from './i18nConfig';
import { QpdfError } from '@mssio/qpdf-wasm';
import {
  ProcessingFile,
  ProcessingResult,
  RepairPdfDiagnosticReport,
  RepairPdfMode,
} from '../types';
import { formatBytes } from './fileHelpers';
import { assertProcessingMemoryGuard } from './fileValidation';
import { getQpdfInstance, terminateQpdfInstance } from './unlockPdf';
import { runRepairRebuildPdfCore } from './workers/repairPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export interface RepairPdfOutput {
  result: ProcessingResult;
  diagnostics: RepairPdfDiagnosticReport;
}

function createAbortError(isAr: boolean): Error {
  const err = new Error(isAr ? 'تم إلغاء عملية إصلاح الملف.' : 'PDF repair cancelled.');
  err.name = 'AbortError';
  return err;
}

function parseStderrWarnings(stderr: string): string[] {
  return stderr
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0)
    .slice(0, 12);
}

/**
 * Repair a damaged PDF structure locally inside browser memory using WebAssembly qpdf-wasm
 * (rebuilds broken xref tables, trailers, and streams) or Web Worker pdf-lib clean rebuild.
 * Supports unified 4x Memory Guard and immediate worker termination on Cancel.
 */
export async function repairPdfDocument(
  fileItem: ProcessingFile,
  mode: RepairPdfMode = 'qpdf-recover',
  language: AllLanguageCode = 'en',
  onProgress?: (current: number, total: number, message: string) => void,
  signal?: AbortSignal
): Promise<RepairPdfOutput> {
  const isAr = language === 'ar';
  assertProcessingMemoryGuard(fileItem.size, language);

  if (signal?.aborted) {
    throw createAbortError(isAr);
  }

  if (mode === 'pdflib-rebuild') {
    const cleanFile = sanitizeProcessingFileForWorker(fileItem);
    const res =
      typeof Worker !== 'undefined'
        ? await runPdfWorkerTask(
            {
              action: 'repairRebuild',
              fileItem: cleanFile,
              language,
            },
            { signal, onProgress }
          )
        : await runRepairRebuildPdfCore(cleanFile, language, onProgress, signal);

    let diagnostics: RepairPdfDiagnosticReport = {
      mode,
      exitCode: 0,
      warningsCount: 0,
      warnings: [],
    };
    if (res.message && res.message.startsWith('{')) {
      try {
        diagnostics = JSON.parse(res.message) as RepairPdfDiagnosticReport;
      } catch {
        // Keep default diagnostics
      }
    }

    const displayMessage = isAr
      ? `تمت إعادة بناء ${res.pageCount || 1} صفحة في جدول PDF نظيف داخل ذاكرة المتصفح (${formatBytes(fileItem.size)} ← ${formatBytes(res.fileSize)}).`
      : `Rebuilt ${res.pageCount || 1} page(s) into a clean PDF structure inside browser memory (${formatBytes(fileItem.size)} → ${formatBytes(res.fileSize)}).`;

    return {
      result: {
        ...res,
        message: displayMessage,
      },
      diagnostics,
    };
  }

  const handleAbort = () => {
    void terminateQpdfInstance();
  };
  signal?.addEventListener('abort', handleAbort, { once: true });

  try {
    onProgress?.(
      8,
      100,
      isAr
        ? 'جاري تهيئة محرك qpdf WebAssembly المحلي لإصلاح الملف...'
        : 'Initializing local qpdf WebAssembly repair worker...'
    );

    const rawBytes = new Uint8Array(await fileItem.file.arrayBuffer());
    if (signal?.aborted) {
      throw createAbortError(isAr);
    }

    // Verify PDF magic header signature somewhere near the beginning (standard PDF allows leading whitespace/bytes up to 1024)
    const headChunk = new TextDecoder('latin1').decode(rawBytes.subarray(0, 1024));
    if (!headChunk.includes('%PDF-')) {
      throw new Error(
        isAr
          ? 'هذا الملف يفتقد ترويسة %PDF- الأصلية أو تالف بدرجة لا تسمح باسترداد بنيته محلياً.'
          : 'Missing %PDF- binary header signature. This file is either not a PDF or is too severely corrupted to repair automatically.'
      );
    }

    const qpdf = await getQpdfInstance();
    if (signal?.aborted) {
      throw createAbortError(isAr);
    }

    onProgress?.(
      25,
      100,
      isAr
        ? 'جاري فحص جدول XRef واسترداد الكائنات والصفحات...'
        : 'Scanning cross-reference table and recovering PDF objects...'
    );

    const qpdfArgs =
      mode === 'qpdf-linearize'
        ? ['input.pdf', '--linearize', 'repaired.pdf']
        : ['input.pdf', '--object-streams=preserve', 'repaired.pdf'];

    const runRes = await qpdf.run(qpdfArgs, {
      files: { 'input.pdf': rawBytes },
      onProgress: (percent) => {
        if (signal?.aborted) return;
        const mapped = Math.min(90, Math.max(30, Math.round(30 + percent * 0.6)));
        onProgress?.(
          mapped,
          100,
          isAr ? 'جاري كتابة بنية PDF المصلحة محلياً...' : 'Writing repaired PDF cross-reference table...'
        );
      },
    });

    if (signal?.aborted) {
      throw createAbortError(isAr);
    }

    const warnings = parseStderrWarnings(runRes.stderr || '');
    const repairedBytes = runRes.files['repaired.pdf'];

    // qpdf returns exitCode 0 (clean) or 3 (succeeded with warnings after repair); 2 is fatal unrecoverable error
    if (!repairedBytes || repairedBytes.byteLength === 0 || (runRes.exitCode !== 0 && runRes.exitCode !== 3)) {
      if (warnings.some((w) => /invalid password|password required/i.test(w))) {
        throw new Error(
          isAr
            ? 'هذا الملف مشفر بكلمة مرور. افتح القفل أولاً عبر أداة فتح قفل PDF قبل محاولة الإصلاح.'
            : 'This PDF is password-encrypted. Unlock it first via Unlock PDF before running repair.'
        );
      }
      const detail = warnings[0] ? ` (${warnings[0]})` : '';
      throw new Error(
        isAr
          ? `تعذر إصلاح هذا الملف عبر qpdf-wasm نظراً لتلف حرج في البيانات الخام${detail}. جرّب خيار «إعادة البناء السريع للهيكل» أو تحقق من مصدر الملف.`
          : `qpdf-wasm could not recover a valid PDF due to severe raw stream/header corruption${detail}. You may try Clean Page Rebuild mode.`
      );
    }

    onProgress?.(
      94,
      100,
      isAr ? 'التحقق من صلاحية الملف المصلح...' : 'Verifying repaired PDF output integrity...'
    );

    let verifiedPageCount: number | undefined;
    let verifiedPdfVersion: string | undefined;
    try {
      const info = await qpdf.info(repairedBytes.slice());
      verifiedPageCount = info.pageCount;
      verifiedPdfVersion = info.pdfVersion;
    } catch {
      // Non-fatal if info fails after successful write
    }

    onProgress?.(100, 100, isAr ? 'تم إصلاح الملف بنجاح.' : 'Repaired PDF ready.');

    const blob = new Blob([repairedBytes], { type: 'application/pdf' });
    const baseName = fileItem.name.replace(/\.pdf$/i, '') || 'document';
    const diagnostics: RepairPdfDiagnosticReport = {
      mode,
      exitCode: runRes.exitCode,
      warningsCount: warnings.length,
      warnings,
      pdfVersion: verifiedPdfVersion,
    };

    const summaryNote = isAr
      ? warnings.length > 0
        ? `تم إصلاح البنية وإعادة بناء الفهرس (${warnings.length} تحذير مُعالج) عبر WebAssembly محلياً.`
        : `تم التحقق من هيكل PDF وإعادة كتابته بنجاح محلياً (${formatBytes(fileItem.size)} ← ${formatBytes(blob.size)}).`
      : warnings.length > 0
        ? `Recovered PDF structure and rebuilt cross-reference table (${warnings.length} diagnostic warning${warnings.length === 1 ? '' : 's'} resolved) locally.`
        : `Verified and rebuilt clean PDF cross-reference table locally (${formatBytes(fileItem.size)} → ${formatBytes(blob.size)}).`;

    return {
      result: {
        blob,
        downloadName: `${baseName}_repaired.pdf`,
        fileSize: blob.size,
        originalSize: fileItem.size,
        pageCount: verifiedPageCount,
        message: summaryNote,
      },
      diagnostics,
    };
  } catch (err: unknown) {
    if (signal?.aborted || (err instanceof Error && err.name === 'AbortError')) {
      throw createAbortError(isAr);
    }
    if (err instanceof QpdfError && err.code === 'TERMINATED') {
      throw createAbortError(isAr);
    }
    throw err;
  } finally {
    signal?.removeEventListener('abort', handleAbort);
  }
}
