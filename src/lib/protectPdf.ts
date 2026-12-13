import type { AllLanguageCode } from './i18nConfig';
import { ProcessingFile, ProcessingResult } from '../types';
import { formatBytes } from './fileHelpers';
import { assertProcessingMemoryGuard } from './fileValidation';
import { getQpdfInstance, inspectPdfEncryption, terminateQpdfInstance } from './unlockPdf';

export interface ProtectPdfRunOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrint: boolean;
  allowExtract: boolean;
  language?: AllLanguageCode;
  signal?: AbortSignal;
  onProgress?: (current: number, total: number, message: string) => void;
}

function generateStrongOwnerSecret(): string {
  const bytes = new Uint8Array(24);
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      crypto.getRandomValues(bytes);
    } else {
      for (let i = 0; i < bytes.length; i += 1) {
        bytes[i] = Math.floor(Math.random() * 256);
      }
    }
    return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  } finally {
    bytes.fill(0);
  }
}

function createAbortError(isAr: boolean): Error {
  const err = new Error(isAr ? 'تم إلغاء تشفير الملف.' : 'Encryption cancelled.');
  err.name = 'AbortError';
  return err;
}

/**
 * Encrypt a PDF locally inside browser WebAssembly using @mssio/qpdf-wasm (AES-256).
 * Enforces the unified 4x pre-processing memory guard and supports instant worker termination on Cancel.
 */
export async function protectPdfDocument(
  fileItem: ProcessingFile,
  options: ProtectPdfRunOptions
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';

  assertProcessingMemoryGuard(fileItem.size, options.language);

  if (options.signal?.aborted) {
    throw createAbortError(isAr);
  }

  let userPassword: string | null = options.userPassword ?? '';
  if (!userPassword.trim()) {
    userPassword = null;
    throw new Error(
      isAr
        ? 'يرجى إدخال كلمة مرور فتح الملف لحماية المستند.'
        : 'Please enter a non-empty open password to protect this PDF.'
    );
  }

  let rawOwner: string | null = (options.ownerPassword ?? '').trim();
  let effectiveOwnerPassword: string | null =
    rawOwner && rawOwner !== userPassword
      ? rawOwner
      : `${userPassword}__owner_${generateStrongOwnerSecret()}`;

  const handleAbort = () => {
    void terminateQpdfInstance();
  };
  options.signal?.addEventListener('abort', handleAbort, { once: true });

  try {
    options.onProgress?.(
      5,
      100,
      isAr
        ? 'جاري تهيئة محرك التشفير WebAssembly محلياً...'
        : 'Initializing local qpdf WebAssembly encryption worker...'
    );

    const inspection = await inspectPdfEncryption(fileItem.file);
    if (options.signal?.aborted) {
      throw createAbortError(isAr);
    }
    if (inspection.encrypted) {
      throw new Error(
        isAr
          ? 'هذا الملف مشفر بالفعل. فك قفله أولاً عبر أداة فتح قفل PDF قبل إعادة تعيين كلمة مرور جديدة.'
          : 'This PDF is already encrypted. Unlock it locally with Unlock PDF before applying a new password.'
      );
    }

    const qpdf = await getQpdfInstance();
    if (options.signal?.aborted) {
      throw createAbortError(isAr);
    }

    options.onProgress?.(
      20,
      100,
      isAr
        ? 'جاري تشفير المستند بمعيار AES-256 داخل المتصفح...'
        : 'Encrypting PDF streams with AES-256 in browser memory...'
    );

    const { output } = await qpdf.encrypt(fileItem.file, {
      userPassword,
      ownerPassword: effectiveOwnerPassword,
      bits: 256,
      allow: {
        print: options.allowPrint,
        extract: options.allowExtract,
        modify: false,
        annotate: false,
      },
      onProgress: (percent) => {
        if (options.signal?.aborted) return;
        const mapped = Math.min(92, Math.max(22, Math.round(22 + percent * 0.7)));
        options.onProgress?.(
          mapped,
          100,
          isAr ? 'جاري كتابة ملف PDF المشفر محلياً...' : 'Writing encrypted PDF structure locally...'
        );
      },
    });

    if (options.signal?.aborted) {
      throw createAbortError(isAr);
    }

    options.onProgress?.(
      95,
      100,
      isAr ? 'جاري التحقق من سلامة التشفير...' : 'Verifying encrypted output integrity...'
    );

    const info = await qpdf.info(output.slice(), { password: userPassword });
    if (!info.encrypted) {
      throw new Error(
        isAr
          ? 'اكتمل التصدير لكن لم يتم تأكيد حالة التشفير على الملف الناتج.'
          : 'Output PDF verification failed: encryption metadata not detected.'
      );
    }

    options.onProgress?.(
      100,
      100,
      isAr ? 'تم تشفير الملف بنجاح داخل المتصفح.' : 'Protected PDF ready for download.'
    );

    const blob = new Blob([output], { type: 'application/pdf' });
    const baseName = fileItem.name.replace(/\.pdf$/i, '') || 'document';

    return {
      blob,
      downloadName: `${baseName}_protected.pdf`,
      fileSize: blob.size,
      pageCount: info.pageCount ?? inspection.pageCount,
      message: isAr
        ? `تمت حماية ملف PDF بتشفير AES-256 داخل متصفحك (${formatBytes(fileItem.size)} ← ${formatBytes(blob.size)}).`
        : `Encrypted with AES-256 password protection 100% inside browser memory (${formatBytes(fileItem.size)} → ${formatBytes(blob.size)}).`,
    };
  } catch (err) {
    if (options.signal?.aborted || (err instanceof Error && err.name === 'AbortError')) {
      throw createAbortError(isAr);
    }
    throw err;
  } finally {
    userPassword = null;
    rawOwner = null;
    effectiveOwnerPassword = null;
    options.userPassword = '';
    if ('ownerPassword' in options) {
      options.ownerPassword = '';
    }
    options.signal?.removeEventListener('abort', handleAbort);
  }
}
