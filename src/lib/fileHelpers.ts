/**
 * Lightweight zero-dependency browser file, formatting, and page-range utilities.
 * Kept free of heavy PDF libraries (pdf-lib, pdfjs-dist) so lightweight pages and
 * core UI shell never pull heavy engines into the initial bundle.
 */

import type { AllLanguageCode } from './i18nConfig';

export function formatBytes(bytes: number, decimals: number = 2): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
  if (file && typeof file.arrayBuffer === 'function') {
    return file.arrayBuffer();
  }
  return new Promise((resolve, reject) => {
    if (typeof FileReader === 'undefined') {
      reject(new Error('FileReader is not available in this environment'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file as ArrayBuffer'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Error reading file'));
    reader.readAsArrayBuffer(file);
  });
}

export function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file as Data URL'));
      }
    };
    reader.onerror = () => reject(reader.error || new Error('Error reading image file'));
    reader.readAsDataURL(file);
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 15_000);
}

/**
 * Normalize Arabic-Indic / Eastern Arabic numerals, Arabic comma, and en/em dashes into ASCII form.
 */
export function normalizeNumericInput(input: string): string {
  return (input || '')
    .replace(/[\u0660-\u0669]/g, (ch) => String(ch.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (ch) => String(ch.charCodeAt(0) - 0x06f0))
    .replace(/\u060C/g, ',')
    .replace(/[\u2013\u2014\u2212]/g, '-');
}

/**
 * Parse page range string like "1-3, 5, 7-9" into an array of 0-based page indices.
 * Supports Arabic-Indic numerals (١-٣، ٥) and strictly validates bounds against maxPages.
 */
const PAGE_RANGE_ERRORS: Partial<
  Record<
    AllLanguageCode,
    {
      invalidToken: (part: string) => string;
      outOfBounds: (part: string, maxPages: number) => string;
      invalidNumber: (part: string, maxPages: number) => string;
      emptySelection: string;
    }
  >
> = {
  en: {
    invalidToken: (part) => `Invalid page range token: "${part}". Format should be e.g. 1-4`,
    outOfBounds: (part, maxPages) =>
      `Page range "${part}" is out of bounds. Valid pages are 1 to ${maxPages}.`,
    invalidNumber: (part, maxPages) =>
      `Invalid page number: "${part}". Must be between 1 and ${maxPages}`,
    emptySelection: 'Please specify at least one valid page number',
  },
  ar: {
    invalidToken: (part) => `صيغة نطاق الصفحات غير صالحة: "${part}". استخدم صيغة مثل 1-4.`,
    outOfBounds: (part, maxPages) =>
      `نطاق الصفحات "${part}" خارج الحدود المتاحة (1 إلى ${maxPages}).`,
    invalidNumber: (part, maxPages) =>
      `رقم الصفحة غير صالح: "${part}". يجب أن يكون بين 1 و ${maxPages}.`,
    emptySelection: 'يرجى تحديد رقم صفحة صالح واحد على الأقل.',
  },
  es: {
    invalidToken: (part) =>
      `Formato de rango no válido: "${part}". Usa un formato como 1-4.`,
    outOfBounds: (part, maxPages) =>
      `El rango "${part}" está fuera de los límites (páginas válidas de 1 a ${maxPages}).`,
    invalidNumber: (part, maxPages) =>
      `Número de página no válido: "${part}". Debe estar entre 1 y ${maxPages}.`,
    emptySelection: 'Indica al menos un número de página válido.',
  },
  pt: {
    invalidToken: (part) => `Intervalo de páginas inválido: "${part}". Use o formato 1-4.`,
    outOfBounds: (part, maxPages) =>
      `O intervalo "${part}" está fora do limite (páginas válidas de 1 a ${maxPages}).`,
    invalidNumber: (part, maxPages) =>
      `Número de página inválido: "${part}". Deve estar entre 1 e ${maxPages}.`,
    emptySelection: 'Informe pelo menos um número de página válido.',
  },
  id: {
    invalidToken: (part) => `Format rentang halaman tidak valid: "${part}". Contoh: 1-4.`,
    outOfBounds: (part, maxPages) =>
      `Rentang "${part}" di luar batas. Halaman yang valid adalah 1 hingga ${maxPages}.`,
    invalidNumber: (part, maxPages) =>
      `Nomor halaman tidak valid: "${part}". Harus antara 1 dan ${maxPages}.`,
    emptySelection: 'Masukkan minimal satu nomor halaman yang valid.',
  },
  de: {
    invalidToken: (part) => `Ungültiger Seitenbereich: "${part}". Format z. B. 1-4.`,
    outOfBounds: (part, maxPages) =>
      `Seitenbereich "${part}" liegt außerhalb des gültigen Bereichs (1 bis ${maxPages}).`,
    invalidNumber: (part, maxPages) =>
      `Ungültige Seitenzahl: "${part}". Muss zwischen 1 und ${maxPages} liegen.`,
    emptySelection: 'Bitte geben Sie mindestens eine gültige Seitenzahl an.',
  },
  hi: {
    invalidToken: (part) => `अमान्य पृष्ठ सीमा: "${part}"। उदाहरण के लिए 1-4 प्रारूप उपयोग करें।`,
    outOfBounds: (part, maxPages) =>
      `पृष्ठ सीमा "${part}" मान्य श्रेणी (1 से ${maxPages}) से बाहर है।`,
    invalidNumber: (part, maxPages) =>
      `अमान्य पृष्ठ संख्या: "${part}"। यह 1 से ${maxPages} के बीच होनी चाहिए।`,
    emptySelection: 'कृपया कम से कम एक मान्य पृष्ठ संख्या दर्ज करें।',
  },
};

export function parsePageRange(
  rangeStr: string,
  maxPages: number,
  language?: AllLanguageCode
): number[] {
  const errMsgs = (language && PAGE_RANGE_ERRORS[language]) || PAGE_RANGE_ERRORS.en!;
  const normalized = normalizeNumericInput(rangeStr);
  const pagesSet = new Set<number>();
  const parts = normalized
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const segments = part.split('-').map((s) => s.trim());
      if (
        segments.length !== 2 ||
        !/^\d+$/.test(segments[0]) ||
        !/^\d+$/.test(segments[1])
      ) {
        throw new Error(errMsgs.invalidToken(part));
      }

      const start = parseInt(segments[0], 10);
      const end = parseInt(segments[1], 10);

      if (start < 1 || end < start || end > maxPages) {
        throw new Error(errMsgs.outOfBounds(part, maxPages));
      }

      for (let p = start; p <= end; p++) {
        pagesSet.add(p - 1);
      }
    } else {
      if (!/^\d+$/.test(part)) {
        throw new Error(errMsgs.invalidNumber(part, maxPages));
      }
      const p = parseInt(part, 10);
      if (p < 1 || p > maxPages) {
        throw new Error(errMsgs.invalidNumber(part, maxPages));
      }
      pagesSet.add(p - 1);
    }
  }

  const sorted = Array.from(pagesSet).sort((a, b) => a - b);
  if (sorted.length === 0) {
    throw new Error(errMsgs.emptySelection);
  }
  return sorted;
}

/**
 * Compress a list of 1-based page numbers into a clean canonical range string, e.g. "1-3, 5, 7-8".
 */
export function formatPageNumbersToRange(pageNumbers: number[]): string {
  const uniqueSorted = Array.from(
    new Set(pageNumbers.filter((n) => Number.isInteger(n) && n >= 1))
  ).sort((a, b) => a - b);

  if (uniqueSorted.length === 0) return '';

  const segments: string[] = [];
  let start = uniqueSorted[0];
  let end = uniqueSorted[0];

  for (let i = 1; i < uniqueSorted.length; i++) {
    const curr = uniqueSorted[i];
    if (curr === end + 1) {
      end = curr;
    } else {
      segments.push(start === end ? `${start}` : `${start}-${end}`);
      start = curr;
      end = curr;
    }
  }
  segments.push(start === end ? `${start}` : `${start}-${end}`);
  return segments.join(', ');
}

/**
 * Safely toggle a 1-based page number inside an existing range string without throwing on partial user input.
 */
export function togglePageInRangeString(
  rangeStr: string,
  pageNumber: number,
  maxPages: number,
  options?: { minRemaining?: number }
): string {
  const selected = new Set<number>();
  const parts = normalizeNumericInput(rangeStr)
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const segments = part.split('-').map((s) => s.trim());
      if (segments.length === 2 && /^\d+$/.test(segments[0]) && /^\d+$/.test(segments[1])) {
        const a = parseInt(segments[0], 10);
        const b = parseInt(segments[1], 10);
        if (a >= 1 && b >= a) {
          for (let p = a; p <= Math.min(b, maxPages); p++) {
            selected.add(p);
          }
        }
      }
    } else if (/^\d+$/.test(part)) {
      const p = parseInt(part, 10);
      if (p >= 1 && p <= maxPages) {
        selected.add(p);
      }
    }
  }

  if (selected.has(pageNumber)) {
    selected.delete(pageNumber);
  } else {
    const minRemaining = options?.minRemaining ?? 0;
    if (minRemaining > 0 && selected.size + 1 > Math.max(0, maxPages - minRemaining)) {
      return formatPageNumbersToRange(Array.from(selected));
    }
    selected.add(pageNumber);
  }

  return formatPageNumbersToRange(Array.from(selected));
}
