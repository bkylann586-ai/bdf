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

interface ValidationLocaleStrings {
  mobileLabel: string;
  deviceLabel: string;
  memoryGuard: (estMb: number, inputMb: string, deviceLabel: string, limitMb: number) => string;
  unnamedFile: string;
  unknownSig: (label: string, expected: string) => string;
  wrongSig: (label: string, actual: string, accepted: string) => string;
  extMismatch: (label: string, ext: string, actual: string) => string;
  mimeMismatch: (label: string, mime: string, actual: string) => string;
  emptyFiles: (list: string) => string;
  moreCount: (n: number) => string;
  invalidSigPrefix: (shown: string, more: string) => string;
  unsupportedType: (list: string, more: string, accepted: string) => string;
  oversized: (limitStr: string, maxRamMb: number, list: string) => string;
  cumulativeLimit: (limitStr: string, maxRamMb: number, remainingMb: string) => string;
  memoryWarning: (totalStr: string, limitStr: string, maxRamMb: number) => string;
}

const VALIDATION_MESSAGES: Partial<Record<AllLanguageCode, ValidationLocaleStrings>> = {
  en: {
    mobileLabel: 'mobile device',
    deviceLabel: 'device',
    memoryGuard: (estMb, inputMb, deviceLabel, limitMb) =>
      `Memory guard: Processing is estimated to require ~${estMb} MB of browser RAM (${inputMb} MB × 4), exceeding the safe ${limitMb} MB limit for this ${deviceLabel}. Please split the PDF or process fewer files at once to prevent a browser crash.`,
    unnamedFile: 'Unnamed file',
    unknownSig: (label, expected) =>
      `"${label}" (unrecognized binary header — expected ${expected})`,
    wrongSig: (label, actual, accepted) =>
      `"${label}" (detected ${actual} content; accepted: ${accepted})`,
    extMismatch: (label, ext, actual) =>
      `"${label}" (extension suggests ${ext}, but file signature is ${actual})`,
    mimeMismatch: (label, mime, actual) =>
      `"${label}" (MIME type "${mime}" mismatches actual ${actual} content)`,
    emptyFiles: (list) => `Empty file skipped (${list}).`,
    moreCount: (n) => ` (+${n} more)`,
    invalidSigPrefix: (shown, more) => `Invalid or mismatched file content rejected: ${shown}${more}.`,
    unsupportedType: (list, more, accepted) =>
      `Unsupported file type skipped (${list}${more}). Accepted formats: ${accepted}.`,
    oversized: (limitStr, maxRamMb, list) =>
      `Exceeds this device's ${limitStr} per-file browser memory limit (up to ${maxRamMb} MB RAM @ 4×): ${list}.`,
    cumulativeLimit: (limitStr, maxRamMb, remainingMb) =>
      `Cumulative queue limit for this device is ${limitStr} (up to ${maxRamMb} MB RAM @ 4× — ${remainingMb} MB remaining in current queue).`,
    memoryWarning: (totalStr, limitStr, maxRamMb) =>
      `Memory notice: Total payload (${totalStr}) approaches this device's ${limitStr} browser cap (${maxRamMb} MB RAM @ 4×). Close unused tabs or split large batches if processing slows down.`,
  },
  ar: {
    mobileLabel: 'الجوال',
    deviceLabel: 'الجهاز',
    memoryGuard: (estMb, inputMb, deviceLabel, limitMb) =>
      `حماية الذاكرة: يُقدّر استهلاك الذاكرة قبل المعالجة بنحو ${estMb} MB (${inputMb} MB × 4)، وهو يتجاوز الحد الآمن لهذا ${deviceLabel} (${limitMb} MB). يرجى تقسيم الملف أو معالجة دفعة أصغر لتجنب انهيار المتصفح.`,
    unnamedFile: 'ملف غير مسمى',
    unknownSig: (label, expected) => `"${label}" (ترويسة ثنائية غير معروفة — المتوقع ${expected})`,
    wrongSig: (label, actual, accepted) =>
      `"${label}" (المحتوى الفعلي ${actual}؛ المقبول: ${accepted})`,
    extMismatch: (label, ext, actual) =>
      `"${label}" (الامتداد يوحي بـ ${ext} لكن البصمة الفعلية هي ${actual})`,
    mimeMismatch: (label, mime, actual) =>
      `"${label}" (نوع MIME "${mime}" لا يطابق محتوى ${actual})`,
    emptyFiles: (list) => `تم تخطي ملف فارغ (${list}).`,
    moreCount: (n) => ` (+${n} أخرى)`,
    invalidSigPrefix: (shown, more) => `تم رفض محتوى غير صالح أو غير متطابق: ${shown}${more}.`,
    unsupportedType: (list, more, accepted) =>
      `تم تخطي صيغة غير مدعومة (${list}${more}). الصيغ المقبولة: ${accepted}.`,
    oversized: (limitStr, maxRamMb, list) =>
      `يتجاوز حد ذاكرة هذا الجهاز (${limitStr} للملف — حتى ${maxRamMb} MB RAM عند 4×): ${list}.`,
    cumulativeLimit: (limitStr, maxRamMb, remainingMb) =>
      `الحد التراكمي لقائمة هذا الجهاز هو ${limitStr} (حتى ${maxRamMb} MB RAM عند 4× — المتبقي حالياً ${remainingMb} MB).`,
    memoryWarning: (totalStr, limitStr, maxRamMb) =>
      `تنبيه الذاكرة: إجمالي الحجم (${totalStr}) كبير نسبياً على هذا الجهاز (الحد الأقصى ${limitStr} / ${maxRamMb} MB RAM عند 4×). يُنصح بإغلاق التبويبات الثقيلة أو تقسيم الدفعات الكبيرة.`,
  },
  es: {
    mobileLabel: 'dispositivo móvil',
    deviceLabel: 'dispositivo',
    memoryGuard: (estMb, inputMb, deviceLabel, limitMb) =>
      `Protección de memoria: el procesamiento requiere aprox. ${estMb} MB de RAM (${inputMb} MB × 4), superando el límite seguro de ${limitMb} MB para este ${deviceLabel}. Divide el PDF o procesa menos archivos a la vez.`,
    unnamedFile: 'Archivo sin nombre',
    unknownSig: (label, expected) => `"${label}" (cabecera binaria desconocida — esperado ${expected})`,
    wrongSig: (label, actual, accepted) => `"${label}" (contenido ${actual}; admitido: ${accepted})`,
    extMismatch: (label, ext, actual) =>
      `"${label}" (la extensión indica ${ext}, pero la firma real es ${actual})`,
    mimeMismatch: (label, mime, actual) =>
      `"${label}" (el tipo MIME "${mime}" no coincide con el contenido ${actual})`,
    emptyFiles: (list) => `Archivo vacío omitido (${list}).`,
    moreCount: (n) => ` (+${n} más)`,
    invalidSigPrefix: (shown, more) => `Contenido inválido o discordante rechazado: ${shown}${more}.`,
    unsupportedType: (list, more, accepted) =>
      `Formato no admitido omitido (${list}${more}). Formatos aceptados: ${accepted}.`,
    oversized: (limitStr, maxRamMb, list) =>
      `Supera el límite de memoria por archivo de este dispositivo (${limitStr} · hasta ${maxRamMb} MB RAM @ 4×): ${list}.`,
    cumulativeLimit: (limitStr, maxRamMb, remainingMb) =>
      `El límite acumulado para la cola es ${limitStr} (hasta ${maxRamMb} MB RAM @ 4× — quedan ${remainingMb} MB).`,
    memoryWarning: (totalStr, limitStr, maxRamMb) =>
      `Aviso de memoria: el tamaño total (${totalStr}) se acerca al tope del dispositivo (${limitStr} / ${maxRamMb} MB RAM @ 4×). Cierra pestañas o divide el lote si notas lentitud.`,
  },
  pt: {
    mobileLabel: 'dispositivo móvel',
    deviceLabel: 'dispositivo',
    memoryGuard: (estMb, inputMb, deviceLabel, limitMb) =>
      `Proteção de memória: o processamento estima ~${estMb} MB de RAM (${inputMb} MB × 4), acima do limite seguro de ${limitMb} MB para este ${deviceLabel}. Divida o PDF ou processe menos arquivos por vez.`,
    unnamedFile: 'Arquivo sem nome',
    unknownSig: (label, expected) => `"${label}" (cabeçalho binário desconhecido — esperado ${expected})`,
    wrongSig: (label, actual, accepted) => `"${label}" (conteúdo ${actual}; aceito: ${accepted})`,
    extMismatch: (label, ext, actual) =>
      `"${label}" (a extensão indica ${ext}, mas a assinatura real é ${actual})`,
    mimeMismatch: (label, mime, actual) =>
      `"${label}" (tipo MIME "${mime}" diverge do conteúdo real ${actual})`,
    emptyFiles: (list) => `Arquivo vazio ignorado (${list}).`,
    moreCount: (n) => ` (+${n} mais)`,
    invalidSigPrefix: (shown, more) => `Conteúdo inválido ou incompatível rejeitado: ${shown}${more}.`,
    unsupportedType: (list, more, accepted) =>
      `Tipo não suportado ignorado (${list}${more}). Formatos aceitos: ${accepted}.`,
    oversized: (limitStr, maxRamMb, list) =>
      `Excede o limite por arquivo deste dispositivo (${limitStr} · até ${maxRamMb} MB RAM @ 4×): ${list}.`,
    cumulativeLimit: (limitStr, maxRamMb, remainingMb) =>
      `O limite acumulado da fila é ${limitStr} (até ${maxRamMb} MB RAM @ 4× — ${remainingMb} MB restantes).`,
    memoryWarning: (totalStr, limitStr, maxRamMb) =>
      `Aviso de memória: a carga total (${totalStr}) se aproxima do teto de ${limitStr} (${maxRamMb} MB RAM @ 4×). Feche abas ou divida lotes grandes.`,
  },
  id: {
    mobileLabel: 'perangkat seluler',
    deviceLabel: 'perangkat',
    memoryGuard: (estMb, inputMb, deviceLabel, limitMb) =>
      `Penjaga memori: pemrosesan diperkirakan memerlukan ~${estMb} MB RAM (${inputMb} MB × 4), melebihi batas aman ${limitMb} MB untuk ${deviceLabel} ini. Bagi PDF atau proses lebih sedikit file sekaligus.`,
    unnamedFile: 'File tanpa nama',
    unknownSig: (label, expected) => `"${label}" (header biner tidak dikenal — diharapkan ${expected})`,
    wrongSig: (label, actual, accepted) => `"${label}" (konten ${actual}; diterima: ${accepted})`,
    extMismatch: (label, ext, actual) =>
      `"${label}" (ekstensi menunjukkan ${ext}, tetapi tanda tangan file adalah ${actual})`,
    mimeMismatch: (label, mime, actual) =>
      `"${label}" (tipe MIME "${mime}" tidak cocok dengan konten ${actual})`,
    emptyFiles: (list) => `File kosong dilewati (${list}).`,
    moreCount: (n) => ` (+${n} lagi)`,
    invalidSigPrefix: (shown, more) => `Konten file tidak valid atau tidak cocok ditolak: ${shown}${more}.`,
    unsupportedType: (list, more, accepted) =>
      `Format tidak didukung dilewati (${list}${more}). Format diterima: ${accepted}.`,
    oversized: (limitStr, maxRamMb, list) =>
      `Melebihi batas memori per file perangkat (${limitStr} · hingga ${maxRamMb} MB RAM @ 4×): ${list}.`,
    cumulativeLimit: (limitStr, maxRamMb, remainingMb) =>
      `Batas total antrean perangkat adalah ${limitStr} (hingga ${maxRamMb} MB RAM @ 4× — tersisa ${remainingMb} MB).`,
    memoryWarning: (totalStr, limitStr, maxRamMb) =>
      `Peringatan memori: total ukuran (${totalStr}) mendekati batas ${limitStr} (${maxRamMb} MB RAM @ 4×). Tutup tab lain atau bagi batch besar jika melambat.`,
  },
  de: {
    mobileLabel: 'Mobilgerät',
    deviceLabel: 'Gerät',
    memoryGuard: (estMb, inputMb, deviceLabel, limitMb) =>
      `Speicherschutz: Die Verarbeitung benötigt geschätzt ~${estMb} MB Browser-RAM (${inputMb} MB × 4) und überschreitet das sichere ${limitMb}-MB-Limit für dieses ${deviceLabel}. Teilen Sie das PDF oder verarbeiten Sie weniger Dateien gleichzeitig.`,
    unnamedFile: 'Unbenannte Datei',
    unknownSig: (label, expected) => `"${label}" (unbekannter Binär-Header — erwartet ${expected})`,
    wrongSig: (label, actual, accepted) => `"${label}" (erkannt: ${actual}; akzeptiert: ${accepted})`,
    extMismatch: (label, ext, actual) =>
      `"${label}" (Dateiendung verweist auf ${ext}, Signatur ist jedoch ${actual})`,
    mimeMismatch: (label, mime, actual) =>
      `"${label}" (MIME-Typ "${mime}" stimmt nicht mit ${actual}-Inhalt überein)`,
    emptyFiles: (list) => `Leere Datei übersprungen (${list}).`,
    moreCount: (n) => ` (+${n} weitere)`,
    invalidSigPrefix: (shown, more) => `Ungültiger oder widersprüchlicher Dateiinhalt abgelehnt: ${shown}${more}.`,
    unsupportedType: (list, more, accepted) =>
      `Nicht unterstützter Dateityp übersprungen (${list}${more}). Akzeptiert: ${accepted}.`,
    oversized: (limitStr, maxRamMb, list) =>
      `Überschreitet das ${limitStr}-Dateilimit dieses Geräts (bis zu ${maxRamMb} MB RAM @ 4×): ${list}.`,
    cumulativeLimit: (limitStr, maxRamMb, remainingMb) =>
      `Das Gesamtlimit der Warteschlange beträgt ${limitStr} (bis zu ${maxRamMb} MB RAM @ 4× — noch ${remainingMb} MB frei).`,
    memoryWarning: (totalStr, limitStr, maxRamMb) =>
      `Speicherhinweis: Gesamtgröße (${totalStr}) nähert sich dem ${limitStr}-Limit (${maxRamMb} MB RAM @ 4×). Schließen Sie ungenutzte Tabs oder teilen Sie große Stapel.`,
  },
  hi: {
    mobileLabel: 'मोबाइल डिवाइस',
    deviceLabel: 'डिवाइस',
    memoryGuard: (estMb, inputMb, deviceLabel, limitMb) =>
      `मेमोरी सुरक्षा: इस प्रोसेसिंग में लगभग ${estMb} MB ब्राउज़र RAM (${inputMb} MB × 4) लगने का अनुमान है, जो इस ${deviceLabel} की सुरक्षित ${limitMb} MB सीमा से अधिक है। कृपया PDF को विभाजित करें या कम फ़ाइलें चुनें।`,
    unnamedFile: 'बेनाम फ़ाइल',
    unknownSig: (label, expected) => `"${label}" (अज्ञात बाइनरी हेडर — अपेक्षित ${expected})`,
    wrongSig: (label, actual, accepted) => `"${label}" (फ़ाइल प्रकार ${actual}; स्वीकृत: ${accepted})`,
    extMismatch: (label, ext, actual) =>
      `"${label}" (एक्सटेंशन ${ext} बताता है, लेकिन फ़ाइल सिग्नेचर ${actual} है)`,
    mimeMismatch: (label, mime, actual) =>
      `"${label}" (MIME प्रकार "${mime}" वास्तविक ${actual} सामग्री से मेल नहीं खाता)`,
    emptyFiles: (list) => `खाली फ़ाइल छोड़ी गई (${list})।`,
    moreCount: (n) => ` (+${n} और)`,
    invalidSigPrefix: (shown, more) => `अमान्य या असंगत फ़ाइल सामग्री अस्वीकृत: ${shown}${more}।`,
    unsupportedType: (list, more, accepted) =>
      `असमर्थित फ़ाइल प्रकार छोड़ा गया (${list}${more})। स्वीकृत प्रारूप: ${accepted}।`,
    oversized: (limitStr, maxRamMb, list) =>
      `इस डिवाइस की प्रति-फ़ाइल ${limitStr} मेमोरी सीमा (4× पर ${maxRamMb} MB RAM तक) से अधिक है: ${list}।`,
    cumulativeLimit: (limitStr, maxRamMb, remainingMb) =>
      `इस डिवाइस की कुल कतार सीमा ${limitStr} है (4× पर ${maxRamMb} MB RAM तक — ${remainingMb} MB शेष)।`,
    memoryWarning: (totalStr, limitStr, maxRamMb) =>
      `मेमोरी सूचना: कुल आकार (${totalStr}) इस डिवाइस की ${limitStr} सीमा (${maxRamMb} MB RAM @ 4×) के करीब है। गति धीमी हो तो अतिरिक्त टैब बंद करें।`,
  },
};

function getValidationLocale(language?: string): ValidationLocaleStrings {
  return (language && VALIDATION_MESSAGES[language as AllLanguageCode]) || VALIDATION_MESSAGES.en!;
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

  const msgLocale = getValidationLocale(language);
  const inputMb = (inputBytes / MB).toFixed(1);
  const estMb = Math.round(estimatedBytes / MB);
  const limitMb = Math.round(limitBytes / MB);
  const deviceLabel = profile.isMobileDevice ? msgLocale.mobileLabel : msgLocale.deviceLabel;
  const message = msgLocale.memoryGuard(estMb, inputMb, deviceLabel, limitMb);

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

  const msgLocale = getValidationLocale(options.language);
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
    const fileLabel = file.name || msgLocale.unnamedFile;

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
        msgLocale.unknownSig(fileLabel, Array.from(allowedSignatures).join('/').toUpperCase())
      );
      continue;
    }

    if (!allowedSignatures.has(actualSignature)) {
      invalidSignatureDetails.push(
        msgLocale.wrongSig(
          fileLabel,
          actualSignature.toUpperCase(),
          Array.from(allowedSignatures).join(', ').toUpperCase()
        )
      );
      continue;
    }

    if (declaredExtFormat && declaredExtFormat !== actualSignature) {
      invalidSignatureDetails.push(
        msgLocale.extMismatch(fileLabel, declaredExtFormat.toUpperCase(), actualSignature.toUpperCase())
      );
      continue;
    }

    if (declaredMimeFormat && declaredMimeFormat !== actualSignature) {
      invalidSignatureDetails.push(
        msgLocale.mimeMismatch(fileLabel, file.type, actualSignature.toUpperCase())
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
    errorParts.push(msgLocale.emptyFiles(emptyFileNames.slice(0, 3).join(', ')));
  }

  if (invalidSignatureDetails.length > 0) {
    const shown = invalidSignatureDetails.slice(0, 2).join('; ');
    const more =
      invalidSignatureDetails.length > 2
        ? msgLocale.moreCount(invalidSignatureDetails.length - 2)
        : '';
    errorParts.push(msgLocale.invalidSigPrefix(shown, more));
  }

  if (invalidTypeNames.length > 0) {
    const label = invalidTypeNames.slice(0, 3).join(', ');
    const more = invalidTypeNames.length > 3 ? msgLocale.moreCount(invalidTypeNames.length - 3) : '';
    errorParts.push(
      msgLocale.unsupportedType(label, more, options.accept.replace(/\./g, ' ').toUpperCase())
    );
  }

  if (oversizedNames.length > 0) {
    errorParts.push(
      msgLocale.oversized(
        formatLimitMb(maxBytes),
        profile.maxProcessingMemoryMb,
        oversizedNames.slice(0, 2).join(', ')
      )
    );
  }

  if (cumulativeExceeded) {
    const remainingMb = Math.max(0, (maxBytes - existingBytes) / MB).toFixed(1);
    errorParts.push(
      msgLocale.cumulativeLimit(formatLimitMb(maxBytes), profile.maxProcessingMemoryMb, remainingMb)
    );
  }

  let warningMessage: string | null = null;
  if (validFiles.length > 0 && runningTotalBytes >= softWarningBytes) {
    warningMessage = msgLocale.memoryWarning(
      formatSizeMb(runningTotalBytes),
      formatLimitMb(maxBytes),
      profile.maxProcessingMemoryMb
    );
  }

  return {
    validFiles,
    errorMessage: errorParts.length > 0 ? errorParts.join(' ') : null,
    warningMessage,
    appliedLimitMb: Math.round(maxBytes / MB),
  };
}
