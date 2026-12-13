export const MAX_SAFE_BROWSER_BYTES = 250 * 1024 * 1024; // Desktop ceiling: 250 MB

export const ESTIMATED_PROCESSING_MEMORY_MULTIPLIER = 4;

export type DetectedMagicFormat = 'pdf' | 'jpeg' | 'png' | 'webp' | 'empty' | 'unknown';

export type DeviceMemoryTier =
  | 'mobile-low'
  | 'mobile-standard'
  | 'desktop-low'
  | 'desktop-standard';

export interface DeviceMemoryLimitProfile {
  hardLimitBytes: number;
  softWarningBytes: number;
  hardLimitMb: number;
  softWarningMb: number;
  maxProcessingMemoryBytes: number;
  maxProcessingMemoryMb: number;
  tier: DeviceMemoryTier;
  deviceMemoryGb: number | null;
  isMobileDevice: boolean;
}

export interface FileValidationOptions {
  accept: string;
  multiple: boolean;
  existingTotalBytes?: number;
  maxTotalBytes?: number;
  language?: string;
}

export interface FileValidationResult {
  validFiles: File[];
  errorMessage: string | null;
  warningMessage?: string | null;
  appliedLimitMb?: number;
}

import type { AllLanguageCode } from './i18nConfig';
const MB = 1024 * 1024;

export function getDeviceAwareBrowserLimit(): DeviceMemoryLimitProfile {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      hardLimitBytes: 250 * MB,
      softWarningBytes: 150 * MB,
      hardLimitMb: 250,
      softWarningMb: 150,
      maxProcessingMemoryBytes: 1000 * MB,
      maxProcessingMemoryMb: 1000,
      tier: 'desktop-standard',
      deviceMemoryGb: null,
      isMobileDevice: false,
    };
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const ua = nav.userAgent || '';
  const isMobileUa = /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
  const isCoarsePointer =
    typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const isMobileDevice = isMobileUa || (isCoarsePointer && window.innerWidth <= 1024);

  const rawMem = nav.deviceMemory;
  const deviceMemoryGb =
    typeof rawMem === 'number' && Number.isFinite(rawMem) && rawMem > 0 ? rawMem : null;

  const perfMem = (
    performance as Performance & { memory?: { jsHeapSizeLimit?: number } }
  )?.memory;
  const heapLimitBytes =
    typeof perfMem?.jsHeapSizeLimit === 'number' && perfMem.jsHeapSizeLimit > 0
      ? perfMem.jsHeapSizeLimit
      : null;

  let tier: DeviceMemoryTier = 'desktop-standard';
  let hardLimitMb = 250;
  let softWarningMb = 150;
  let maxProcessingMemoryMb = 1000;

  if (isMobileDevice) {
    if (deviceMemoryGb !== null && deviceMemoryGb <= 2) {
      tier = 'mobile-low';
      maxProcessingMemoryMb = deviceMemoryGb <= 1 ? 160 : 200;
      hardLimitMb = Math.round(maxProcessingMemoryMb / ESTIMATED_PROCESSING_MEMORY_MULTIPLIER); // 40 MB (<=1GB) or 50 MB (2GB)
      softWarningMb = deviceMemoryGb <= 1 ? 26 : 32;
    } else {
      tier = 'mobile-standard';
      maxProcessingMemoryMb = 320;
      hardLimitMb = 80; // 80 MB × 4 = 320 MB RAM
      softWarningMb = 52;
    }
  } else if (deviceMemoryGb !== null && deviceMemoryGb <= 4) {
    tier = 'desktop-low';
    maxProcessingMemoryMb = 600;
    hardLimitMb = 150; // 150 MB × 4 = 600 MB RAM
    softWarningMb = 95;
  }

  if (heapLimitBytes !== null && heapLimitBytes < 600 * MB) {
    if (maxProcessingMemoryMb > 240) {
      maxProcessingMemoryMb = 240;
    }
    if (hardLimitMb > 60) {
      hardLimitMb = 60; // 60 MB × 4 = 240 MB RAM
      softWarningMb = 40;
    }
  }

  return {
    hardLimitBytes: hardLimitMb * MB,
    softWarningBytes: softWarningMb * MB,
    hardLimitMb,
    softWarningMb,
    maxProcessingMemoryBytes: maxProcessingMemoryMb * MB,
    maxProcessingMemoryMb,
    tier,
    deviceMemoryGb,
    isMobileDevice,
  };
}

export class MemoryGuardError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MemoryGuardError';
  }
}

export interface MemoryGuardCheckResult {
  allowed: boolean;
  inputBytes: number;
  estimatedBytes: number;
  limitBytes: number;
  profile: DeviceMemoryLimitProfile;
  message: string | null;
}

export function estimateProcessingMemoryBytes(totalFileBytes: number): number {
  if (!Number.isFinite(totalFileBytes) || totalFileBytes <= 0) return 0;
  return Math.round(totalFileBytes) * ESTIMATED_PROCESSING_MEMORY_MULTIPLIER;
}

export function checkProcessingMemoryGuard(
  input: number | ReadonlyArray<{ size: number }>,
  language?: AllLanguageCode
): MemoryGuardCheckResult {
  const inputBytes =
    typeof input === 'number'
      ? Math.max(0, input)
      : input.reduce((sum, item) => sum + Math.max(0, item?.size || 0), 0);

  const profile = getDeviceAwareBrowserLimit();
  const estimatedBytes = estimateProcessingMemoryBytes(inputBytes);
  const limitBytes = profile.maxProcessingMemoryBytes;

  if (estimatedBytes <= limitBytes) {
    return {
      allowed: true,
      inputBytes,
      estimatedBytes,
      limitBytes,
      profile,
      message: null,
    };
  }

  const isAr = language === 'ar';
  const inputMb = (inputBytes / MB).toFixed(1);
  const estMb = Math.round(estimatedBytes / MB);
  const limitMb = Math.round(limitBytes / MB);
  const deviceLabel = isAr
    ? profile.isMobileDevice
      ? 'الجوال'
      : 'الجهاز'
    : profile.isMobileDevice
      ? 'mobile device'
      : 'device';

  const message = isAr
    ? `حماية الذاكرة: يُقدّر استهلاك الذاكرة قبل المعالجة بنحو ${estMb} MB (${inputMb} MB × 4)، وهو يتجاوز الحد الآمن لهذا ${deviceLabel} (${limitMb} MB). يرجى تقسيم الملف أو معالجة دفعة أصغر لتجنب انهيار المتصفح.`
    : `Memory guard: Processing is estimated to require ~${estMb} MB of browser RAM (${inputMb} MB × 4), exceeding the safe ${limitMb} MB limit for this ${deviceLabel}. Please split the PDF or process fewer files at once to prevent a browser crash.`;

  return {
    allowed: false,
    inputBytes,
    estimatedBytes,
    limitBytes,
    profile,
    message,
  };
}

export function assertProcessingMemoryGuard(
  input: number | ReadonlyArray<{ size: number }>,
  language?: AllLanguageCode
): void {
  const guard = checkProcessingMemoryGuard(input, language);
  if (!guard.allowed && guard.message) {
    throw new MemoryGuardError(guard.message);
  }
}

function formatLimitMb(bytes: number): string {
  return `${Math.round(bytes / MB)} MB`;
}

function formatSizeMb(bytes: number): string {
  return `${(bytes / MB).toFixed(1)} MB`;
}

async function readHeaderBytes(blob: Blob, maxBytes: number = 1024): Promise<Uint8Array> {
  const slice = blob.slice(0, Math.min(blob.size, maxBytes));
  if (typeof slice.arrayBuffer === 'function') {
    const buffer = await slice.arrayBuffer();
    return new Uint8Array(buffer);
  }
  return new Promise((resolve, reject) => {
    if (typeof FileReader === 'undefined') {
      reject(new Error('FileReader is not available in this environment'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(new Uint8Array(reader.result));
      } else {
        reject(new Error('Failed to read file header bytes'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read file header bytes'));
    reader.readAsArrayBuffer(slice);
  });
}

function startsWithPdfMagic(bytes: Uint8Array): boolean {
  let offset = 0;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    offset = 3;
  }
  while (
    offset < bytes.length &&
    (bytes[offset] === 0x20 || bytes[offset] === 0x09 || bytes[offset] === 0x0a || bytes[offset] === 0x0d)
  ) {
    offset++;
  }
  if (offset + 5 > bytes.length) return false;
  return (
    bytes[offset] === 0x25 &&
    bytes[offset + 1] === 0x50 &&
    bytes[offset + 2] === 0x44 &&
    bytes[offset + 3] === 0x46 &&
    bytes[offset + 4] === 0x2d
  );
}

function startsWithJpegMagic(bytes: Uint8Array): boolean {
  return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}

function startsWithPngMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  );
}

function startsWithWebpMagic(bytes: Uint8Array): boolean {
  return (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  );
}

export async function detectFileSignature(file: Blob): Promise<DetectedMagicFormat> {
  if (!file || file.size === 0) {
    return 'empty';
  }
  try {
    const bytes = await readHeaderBytes(file, 1024);
    if (bytes.length === 0) return 'empty';
    if (startsWithPdfMagic(bytes)) return 'pdf';
    if (startsWithJpegMagic(bytes)) return 'jpeg';
    if (startsWithPngMagic(bytes)) return 'png';
    if (startsWithWebpMagic(bytes)) return 'webp';
    return 'unknown';
  } catch {
    return 'unknown';
  }
}

function getAllowedSignatureFormats(accept: string): Set<'pdf' | 'jpeg' | 'png' | 'webp'> {
  const allowed = new Set<'pdf' | 'jpeg' | 'png' | 'webp'>();
  const tokens = accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);

  if (tokens.length === 0) {
    allowed.add('pdf');
    allowed.add('jpeg');
    allowed.add('png');
    allowed.add('webp');
    return allowed;
  }

  for (const token of tokens) {
    if (token === '.pdf' || token === 'application/pdf') {
      allowed.add('pdf');
    } else if (token === '.jpg' || token === '.jpeg' || token === 'image/jpeg') {
      allowed.add('jpeg');
    } else if (token === '.png' || token === 'image/png') {
      allowed.add('png');
    } else if (token === '.webp' || token === 'image/webp') {
      allowed.add('webp');
    } else if (token === 'image/*') {
      allowed.add('jpeg');
      allowed.add('png');
      allowed.add('webp');
    }
  }
  return allowed;
}

function inferFormatFromExtension(fileName: string): 'pdf' | 'jpeg' | 'png' | 'webp' | null {
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.pdf')) return 'pdf';
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'jpeg';
  if (lower.endsWith('.png')) return 'png';
  if (lower.endsWith('.webp')) return 'webp';
  return null;
}

function inferFormatFromMime(mimeType: string): 'pdf' | 'jpeg' | 'png' | 'webp' | null {
  const lower = (mimeType || '').toLowerCase().trim();
  if (lower === 'application/pdf') return 'pdf';
  if (lower === 'image/jpeg' || lower === 'image/jpg') return 'jpeg';
  if (lower === 'image/png') return 'png';
  if (lower === 'image/webp') return 'webp';
  return null;
}

export function isFileAccepted(file: File, accept: string): boolean {
  const acceptedTokens = accept
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter(Boolean);

  if (acceptedTokens.length === 0) {
    return true;
  }

  const fileNameLower = (file.name || '').toLowerCase();
  const fileTypeLower = (file.type || '').toLowerCase();

  return acceptedTokens.some((token) => {
    if (token.startsWith('.')) {
      return fileNameLower.endsWith(token);
    }
    if (token.includes('/*')) {
      const [category] = token.split('/');
      return fileTypeLower.startsWith(`${category}/`);
    }
    return fileTypeLower === token;
  });
}

/**
 * Shared file validation enforcing Magic-Byte content signatures (%PDF-, JPEG, PNG, WebP),
 * accepted file types, device-aware browser memory caps, and cumulative queue limits.
 */
export async function validateSelectedFiles(
  incomingFiles: File[] | FileList | null,
  options: FileValidationOptions
): Promise<FileValidationResult> {
  if (!incomingFiles || incomingFiles.length === 0) {
    return { validFiles: [], errorMessage: null, warningMessage: null };
  }

  const isAr = options.language === 'ar';
  const profile = getDeviceAwareBrowserLimit();
  const maxBytes = options.maxTotalBytes ?? profile.hardLimitBytes;
  const softWarningBytes =
    options.maxTotalBytes !== undefined
      ? Math.round(options.maxTotalBytes * 0.65)
      : profile.softWarningBytes;
  const existingBytes = Math.max(0, options.existingTotalBytes ?? 0);
  const filesArray = Array.from(incomingFiles);
  const candidates = options.multiple ? filesArray : [filesArray[0]];
  const allowedSignatures = getAllowedSignatureFormats(options.accept);

  const validFiles: File[] = [];
  const emptyFileNames: string[] = [];
  const invalidTypeNames: string[] = [];
  const invalidSignatureDetails: string[] = [];
  const oversizedNames: string[] = [];
  let cumulativeExceeded = false;
  let runningTotalBytes = existingBytes;

  for (const file of candidates) {
    const fileLabel = file.name || (isAr ? 'ملف غير مسمى' : 'Unnamed file');

    if (file.size === 0) {
      emptyFileNames.push(fileLabel);
      continue;
    }

    if (file.size > maxBytes) {
      oversizedNames.push(`${fileLabel} (${formatSizeMb(file.size)})`);
      continue;
    }

    const declaredMimeFormat = inferFormatFromMime(file.type);
    const declaredExtFormat = inferFormatFromExtension(file.name);
    const hasSpecificAllowedCheck = isFileAccepted(file, options.accept);

    const actualSignature = await detectFileSignature(file);

    if (actualSignature === 'empty') {
      emptyFileNames.push(fileLabel);
      continue;
    }

    if (actualSignature === 'unknown') {
      invalidSignatureDetails.push(
        isAr
          ? `"${fileLabel}" (ترويسة ثنائية غير معروفة — المتوقع ${Array.from(allowedSignatures).join('/').toUpperCase()})`
          : `"${fileLabel}" (unrecognized binary header — expected ${Array.from(allowedSignatures).join('/').toUpperCase()})`
      );
      continue;
    }

    if (!allowedSignatures.has(actualSignature)) {
      invalidSignatureDetails.push(
        isAr
          ? `"${fileLabel}" (المحتوى الفعلي ${actualSignature.toUpperCase()}؛ المقبول: ${Array.from(allowedSignatures).join(', ').toUpperCase()})`
          : `"${fileLabel}" (detected ${actualSignature.toUpperCase()} content; accepted: ${Array.from(allowedSignatures).join(', ').toUpperCase()})`
      );
      continue;
    }

    if (declaredExtFormat && declaredExtFormat !== actualSignature) {
      invalidSignatureDetails.push(
        isAr
          ? `"${fileLabel}" (الامتداد يوحي بـ ${declaredExtFormat.toUpperCase()} لكن البصمة الفعلية هي ${actualSignature.toUpperCase()})`
          : `"${fileLabel}" (extension suggests ${declaredExtFormat.toUpperCase()}, but file signature is ${actualSignature.toUpperCase()})`
      );
      continue;
    }

    if (declaredMimeFormat && declaredMimeFormat !== actualSignature) {
      invalidSignatureDetails.push(
        isAr
          ? `"${fileLabel}" (نوع MIME "${file.type}" لا يطابق محتوى ${actualSignature.toUpperCase()})`
          : `"${fileLabel}" (MIME type "${file.type}" mismatches actual ${actualSignature.toUpperCase()} content)`
      );
      continue;
    }

    if (!hasSpecificAllowedCheck && (file.type || declaredExtFormat)) {
      invalidTypeNames.push(fileLabel);
      continue;
    }

    if (options.multiple && runningTotalBytes + file.size > maxBytes) {
      cumulativeExceeded = true;
      continue;
    }

    runningTotalBytes += file.size;
    validFiles.push(file);
  }

  const errorParts: string[] = [];

  if (emptyFileNames.length > 0) {
    errorParts.push(
      isAr
        ? `تم تخطي ملف فارغ (${emptyFileNames.slice(0, 3).join(', ')}).`
        : `Empty file skipped (${emptyFileNames.slice(0, 3).join(', ')}).`
    );
  }

  if (invalidSignatureDetails.length > 0) {
    const shown = invalidSignatureDetails.slice(0, 2).join('; ');
    const more =
      invalidSignatureDetails.length > 2
        ? isAr
          ? ` (+${invalidSignatureDetails.length - 2} أخرى)`
          : ` (+${invalidSignatureDetails.length - 2} more)`
        : '';
    errorParts.push(
      isAr
        ? `تم رفض محتوى غير صالح أو غير متطابق: ${shown}${more}.`
        : `Invalid or mismatched file content rejected: ${shown}${more}.`
    );
  }

  if (invalidTypeNames.length > 0) {
    const label = invalidTypeNames.slice(0, 3).join(', ');
    const more =
      invalidTypeNames.length > 3
        ? isAr
          ? ` (+${invalidTypeNames.length - 3} أخرى)`
          : ` (+${invalidTypeNames.length - 3} more)`
        : '';
    errorParts.push(
      isAr
        ? `تم تخطي صيغة غير مدعومة (${label}${more}). الصيغ المقبولة: ${options.accept.replace(/\./g, ' ').toUpperCase()}.`
        : `Unsupported file type skipped (${label}${more}). Accepted formats: ${options.accept.replace(/\./g, ' ').toUpperCase()}.`
    );
  }

  if (oversizedNames.length > 0) {
    errorParts.push(
      isAr
        ? `يتجاوز حد ذاكرة هذا الجهاز (${formatLimitMb(maxBytes)} للملف — حتى ${profile.maxProcessingMemoryMb} MB RAM عند 4×): ${oversizedNames.slice(0, 2).join(', ')}.`
        : `Exceeds this device's ${formatLimitMb(maxBytes)} per-file browser memory limit (up to ${profile.maxProcessingMemoryMb} MB RAM @ 4×): ${oversizedNames.slice(0, 2).join(', ')}.`
    );
  }

  if (cumulativeExceeded) {
    const remainingMb = Math.max(0, (maxBytes - existingBytes) / MB).toFixed(1);
    errorParts.push(
      isAr
        ? `الحد التراكمي لقائمة هذا الجهاز هو ${formatLimitMb(maxBytes)} (حتى ${profile.maxProcessingMemoryMb} MB RAM عند 4× — المتبقي حالياً ${remainingMb} MB).`
        : `Cumulative queue limit for this device is ${formatLimitMb(maxBytes)} (up to ${profile.maxProcessingMemoryMb} MB RAM @ 4× — ${remainingMb} MB remaining in current queue).`
    );
  }

  let warningMessage: string | null = null;
  if (validFiles.length > 0 && runningTotalBytes >= softWarningBytes) {
    warningMessage = isAr
      ? `تنبيه الذاكرة: إجمالي الحجم (${formatSizeMb(runningTotalBytes)}) كبير نسبياً على هذا الجهاز (الحد الأقصى ${formatLimitMb(maxBytes)} / ${profile.maxProcessingMemoryMb} MB RAM عند 4×). يُنصح بإغلاق التبويبات الثقيلة أو تقسيم الدفعات الكبيرة.`
      : `Memory notice: Total payload (${formatSizeMb(runningTotalBytes)}) approaches this device's ${formatLimitMb(maxBytes)} browser cap (${profile.maxProcessingMemoryMb} MB RAM @ 4×). Close unused tabs or split large batches if processing slows down.`;
  }

  return {
    validFiles,
    errorMessage: errorParts.length > 0 ? errorParts.join(' ') : null,
    warningMessage,
    appliedLimitMb: Math.round(maxBytes / MB),
  };
}
