import 'regenerator-runtime/runtime';
import { PDFDocument, PDFFont, PDFPage, StandardFonts, RGB, degrees } from 'pdf-lib';
import fontkit from '@pdf-lib/fontkit';
import bidiFactory from 'bidi-js';
import { isTransparentArabicMark, shapeArabicContextualForms } from './arabicShaper';

const bidi = bidiFactory();

export interface PdfFontByteBundle {
  latinRegular: Uint8Array;
  latinBold: Uint8Array;
  arabicRegular: Uint8Array;
  arabicBold: Uint8Array;
  devanagariRegular?: Uint8Array;
  devanagariBold?: Uint8Array;
}

export interface EmbeddedPdfFonts {
  latinRegular: PDFFont;
  latinBold: PDFFont;
  arabicRegular: PDFFont | null;
  arabicBold: PDFFont | null;
  devanagariRegular: PDFFont | null;
  devanagariBold: PDFFont | null;
  arabicSet: Set<number>;
  devanagariSet: Set<number>;
  latinSet: Set<number>;
  hasUnicodeFonts: boolean;
}

let cachedFontBytes: PdfFontByteBundle | null = null;

function isArabicCodePoint(cp: number): boolean {
  return (
    (cp >= 0x0600 && cp <= 0x06ff) ||
    (cp >= 0x0750 && cp <= 0x077f) ||
    (cp >= 0x08a0 && cp <= 0x08ff) ||
    (cp >= 0xfb50 && cp <= 0xfdff) ||
    (cp >= 0xfe70 && cp <= 0xfeff)
  );
}

function isDevanagariCodePoint(cp: number): boolean {
  return (
    (cp >= 0x0900 && cp <= 0x097f) ||
    (cp >= 0x1cd0 && cp <= 0x1cff) ||
    (cp >= 0xa8e0 && cp <= 0xa8ff)
  );
}

export function containsArabicScript(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    if (isArabicCodePoint(text.charCodeAt(i))) {
      return true;
    }
  }
  return false;
}

export function containsDevanagariScript(text: string): boolean {
  for (let i = 0; i < text.length; i++) {
    if (isDevanagariCodePoint(text.charCodeAt(i))) {
      return true;
    }
  }
  return false;
}

export function detectTextDirection(text: string): 'rtl' | 'ltr' {
  for (const ch of text) {
    const type = bidi.getBidiCharTypeName?.(ch);
    if (type === 'AL' || type === 'R') return 'rtl';
    if (type === 'L') return 'ltr';
  }
  return containsArabicScript(text) ? 'rtl' : 'ltr';
}

function normalizePunctuation(input: string): string {
  return (input || '')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '*')
    .replace(/\u00A0/g, ' ');
}

function isControlOrIsolate(cp: number): boolean {
  return (
    cp === 0x200c ||
    cp === 0x200d ||
    cp === 0x200e ||
    cp === 0x200f ||
    (cp >= 0x202a && cp <= 0x202e) ||
    (cp >= 0x2066 && cp <= 0x2069) ||
    cp === 0xfeff
  );
}

/**
 * Load Noto Sans + Noto Sans Arabic TTF byte bundles from local PWA/public assets (browser)
 * or filesystem (Node tests), caching in RAM for repeat exports.
 */
export async function loadNotoFontBytes(): Promise<PdfFontByteBundle | null> {
  if (cachedFontBytes) {
    return cachedFontBytes;
  }

  const paths = {
    latinRegular: '/fonts/NotoSans-Regular.ttf',
    latinBold: '/fonts/NotoSans-Bold.ttf',
    arabicRegular: '/fonts/NotoSansArabic-Regular.ttf',
    arabicBold: '/fonts/NotoSansArabic-Bold.ttf',
    devanagariRegular: '/fonts/NotoSansDevanagari-Regular.ttf',
    devanagariBold: '/fonts/NotoSansDevanagari-Bold.ttf',
  };

  // Browser main-thread or Web Worker environment (cached offline by Workbox PWA)
  const isBrowserOrWorker =
    typeof fetch === 'function' &&
    (typeof window !== 'undefined' ||
      (typeof self !== 'undefined' && typeof (globalThis as { WorkerGlobalScope?: unknown }).WorkerGlobalScope !== 'undefined'));

  if (isBrowserOrWorker) {
    try {
      const fetchBin = async (url: string): Promise<Uint8Array> => {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${url}`);
        return new Uint8Array(await res.arrayBuffer());
      };

      const [latinRegular, latinBold, arabicRegular, arabicBold, devanagariRegular, devanagariBold] =
        await Promise.all([
          fetchBin(paths.latinRegular),
          fetchBin(paths.latinBold),
          fetchBin(paths.arabicRegular),
          fetchBin(paths.arabicBold),
          fetchBin(paths.devanagariRegular),
          fetchBin(paths.devanagariBold),
        ]);

      cachedFontBytes = {
        latinRegular,
        latinBold,
        arabicRegular,
        arabicBold,
        devanagariRegular,
        devanagariBold,
      };
      return cachedFontBytes;
    } catch {
      return null;
    }
  }

  // Node.js SSR / CLI Verification environment
  try {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const resolveFont = (rel: string) =>
      new Uint8Array(fs.readFileSync(path.resolve(process.cwd(), 'public', rel.replace(/^\/+/, ''))));

    cachedFontBytes = {
      latinRegular: resolveFont(paths.latinRegular),
      latinBold: resolveFont(paths.latinBold),
      arabicRegular: resolveFont(paths.arabicRegular),
      arabicBold: resolveFont(paths.arabicBold),
      devanagariRegular: resolveFont(paths.devanagariRegular),
      devanagariBold: resolveFont(paths.devanagariBold),
    };
    return cachedFontBytes;
  } catch {
    return null;
  }
}

export async function embedMultilingualPdfFonts(
  pdfDoc: PDFDocument,
  customBytes?: PdfFontByteBundle | null
): Promise<EmbeddedPdfFonts> {
  const bundle = customBytes ?? (await loadNotoFontBytes());

  if (bundle) {
    try {
      pdfDoc.registerFontkit(fontkit as any);
      const [latinRegular, latinBold, arabicRegular, arabicBold, devanagariRegular, devanagariBold] =
        await Promise.all([
          pdfDoc.embedFont(bundle.latinRegular, { subset: true }),
          pdfDoc.embedFont(bundle.latinBold, { subset: true }),
          pdfDoc.embedFont(bundle.arabicRegular, { subset: true }),
          pdfDoc.embedFont(bundle.arabicBold, { subset: true }),
          bundle.devanagariRegular
            ? pdfDoc.embedFont(bundle.devanagariRegular, { subset: true })
            : Promise.resolve(null),
          bundle.devanagariBold
            ? pdfDoc.embedFont(bundle.devanagariBold, { subset: true })
            : Promise.resolve(null),
        ]);

      return {
        latinRegular,
        latinBold,
        arabicRegular,
        arabicBold,
        devanagariRegular,
        devanagariBold,
        arabicSet: new Set(arabicRegular.getCharacterSet()),
        devanagariSet: devanagariRegular ? new Set(devanagariRegular.getCharacterSet()) : new Set(),
        latinSet: new Set(latinRegular.getCharacterSet()),
        hasUnicodeFonts: true,
      };
    } catch {
      // Fallback safely below
    }
  }

  const [latinRegular, latinBold] = await Promise.all([
    pdfDoc.embedFont(StandardFonts.Helvetica),
    pdfDoc.embedFont(StandardFonts.HelveticaBold),
  ]);
  return {
    latinRegular,
    latinBold,
    arabicRegular: null,
    arabicBold: null,
    devanagariRegular: null,
    devanagariBold: null,
    arabicSet: new Set(),
    devanagariSet: new Set(),
    latinSet: new Set(latinRegular.getCharacterSet()),
    hasUnicodeFonts: false,
  };
}

/**
 * Filter characters unencodable by both Latin and Arabic TTF fonts cleanly without corrupting PDF streams.
 */
function filterEncodable(str: string, fonts: EmbeddedPdfFonts): string {
  if (!fonts.hasUnicodeFonts) {
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const code = str.charCodeAt(i);
      out += (code >= 32 && code <= 126) || (code >= 160 && code <= 255) ? str[i] : '?';
    }
    return out;
  }

  let out = '';
  for (const ch of str) {
    const cp = ch.codePointAt(0)!;
    if (isControlOrIsolate(cp)) continue;
    if (fonts.arabicSet.has(cp) || fonts.devanagariSet.has(cp) || fonts.latinSet.has(cp)) {
      out += ch;
    } else {
      out += ' ';
    }
  }
  return out;
}

/**
 * Shape Arabic contextual forms + Presentation Forms ligatures and reorder visually via UAX #9 BiDi.
 * Also isolates USD monetary tokens (-$1,234.56) in RTL lines so currency signs stay anchored left of numbers.
 */
export function shapeLogicalLineForPdf(
  logicalLine: string,
  baseDir: 'rtl' | 'ltr' | 'auto',
  fonts: EmbeddedPdfFonts
): string {
  const normalized = normalizePunctuation(logicalLine);
  if (!normalized.trim()) return '';

  const resolvedDir = baseDir === 'auto' ? detectTextDirection(normalized) : baseDir;
  if (!fonts.hasUnicodeFonts) {
    return filterEncodable(normalized, fonts);
  }

  const reshaped = shapeArabicContextualForms(normalized);
  const isolated =
    resolvedDir === 'rtl'
      ? reshaped.replace(/(-?\$[0-9,]+(?:\.[0-9]+)?)/g, '\u2066$1\u2069')
      : reshaped;

  const levels = bidi.getEmbeddingLevels(isolated, resolvedDir);
  const mirrored = bidi.getMirroredCharactersMap(isolated, levels);
  const indices = bidi.getReorderedIndices(isolated, levels);

  // When an odd (RTL) BiDi run reverses [baseIdx, mark1Idx, mark2Idx], bidi-js puts combining
  // diacritics BEFORE their base glyph. Restore cluster-internal [base, ...marks] order so
  // zero-width Tashkeel marks attach over their true Arabic letter in pdf-lib output.
  const orderedIndices: number[] = [];
  for (let p = 0; p < indices.length; p++) {
    const idx = indices[p];
    const cp = isolated.charCodeAt(idx);
    if (
      isTransparentArabicMark(cp) &&
      levels.levels[idx] % 2 === 1
    ) {
      const reversedMarks = [idx];
      let q = p + 1;
      while (q < indices.length && isTransparentArabicMark(isolated.charCodeAt(indices[q]))) {
        reversedMarks.push(indices[q]);
        q++;
      }
      if (q < indices.length && indices[q] === reversedMarks[reversedMarks.length - 1] - 1) {
        // Emit base glyph first, then marks in their original logical order
        orderedIndices.push(indices[q]);
        for (let m = reversedMarks.length - 1; m >= 0; m--) {
          orderedIndices.push(reversedMarks[m]);
        }
        p = q;
        continue;
      }
    }
    orderedIndices.push(idx);
  }

  let visual = '';
  for (const idx of orderedIndices) {
    const ch = mirrored.get(idx) ?? isolated[idx];
    const cp = ch.codePointAt(0)!;
    if (isControlOrIsolate(cp)) continue;
    visual += ch;
  }

  return filterEncodable(visual, fonts);
}

interface TextRun {
  text: string;
  font: PDFFont;
}

function splitIntoFontRuns(
  visualLine: string,
  bold: boolean,
  fonts: EmbeddedPdfFonts
): TextRun[] {
  const latinFont = bold ? fonts.latinBold : fonts.latinRegular;
  const arabicFont = (bold ? fonts.arabicBold : fonts.arabicRegular) ?? latinFont;
  const devanagariFont = (bold ? fonts.devanagariBold : fonts.devanagariRegular) ?? latinFont;

  if (!fonts.hasUnicodeFonts) {
    return [{ text: visualLine, font: latinFont }];
  }

  const runs: TextRun[] = [];
  let curText = '';
  let curScript: 'latin' | 'arabic' | 'devanagari' = 'latin';

  const flush = () => {
    if (!curText) return;
    const font =
      curScript === 'arabic'
        ? arabicFont
        : curScript === 'devanagari'
          ? devanagariFont
          : latinFont;
    runs.push({ text: curText, font });
    curText = '';
  };

  for (const ch of visualLine) {
    const cp = ch.codePointAt(0)!;
    const script: 'latin' | 'arabic' | 'devanagari' =
      isArabicCodePoint(cp) && fonts.arabicSet.has(cp)
        ? 'arabic'
        : isDevanagariCodePoint(cp) && fonts.devanagariSet.has(cp)
          ? 'devanagari'
          : 'latin';
    if (curText && script !== curScript) {
      flush();
    }
    curScript = script;
    curText += ch;
  }
  flush();

  return runs;
}

export function measureVisualLineWidth(
  visualLine: string,
  size: number,
  bold: boolean,
  fonts: EmbeddedPdfFonts
): number {
  const runs = splitIntoFontRuns(visualLine, bold, fonts);
  let total = 0;
  for (const run of runs) {
    total += run.font.widthOfTextAtSize(run.text, size);
  }
  return total;
}

export interface WrappedVisualLine {
  visual: string;
  dir: 'rtl' | 'ltr';
}

/**
 * Word-wrap logical paragraphs into visually shaped RTL/LTR lines fitting within maxWidth.
 */
export function wrapMultilingualText(
  logicalText: string,
  size: number,
  maxWidth: number,
  bold: boolean,
  fonts: EmbeddedPdfFonts,
  forcedDir: 'rtl' | 'ltr' | 'auto' = 'auto'
): WrappedVisualLine[] {
  const safeNormalized = normalizePunctuation(logicalText);
  const paragraphs = safeNormalized.split(/\r?\n/);
  const lines: WrappedVisualLine[] = [];

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim();
    const paraDir = forcedDir === 'auto' ? detectTextDirection(trimmed) : forcedDir;
    if (!trimmed) {
      lines.push({ visual: '', dir: paraDir });
      continue;
    }

    const words = trimmed.split(/\s+/);
    let currentLogical = '';

    for (const word of words) {
      const candidate = currentLogical ? `${currentLogical} ${word}` : word;
      const candidateVisual = shapeLogicalLineForPdf(candidate, paraDir, fonts);
      if (measureVisualLineWidth(candidateVisual, size, bold, fonts) <= maxWidth) {
        currentLogical = candidate;
      } else {
        if (currentLogical) {
          lines.push({
            visual: shapeLogicalLineForPdf(currentLogical, paraDir, fonts),
            dir: paraDir,
          });
          currentLogical = '';
        }

        const singleWordVisual = shapeLogicalLineForPdf(word, paraDir, fonts);
        if (measureVisualLineWidth(singleWordVisual, size, bold, fonts) > maxWidth) {
          let chunk = '';
          for (const ch of word) {
            const nextChunk = chunk + ch;
            const nextVisual = shapeLogicalLineForPdf(nextChunk, paraDir, fonts);
            if (measureVisualLineWidth(nextVisual, size, bold, fonts) <= maxWidth) {
              chunk = nextChunk;
            } else {
              if (chunk) {
                lines.push({
                  visual: shapeLogicalLineForPdf(chunk, paraDir, fonts),
                  dir: paraDir,
                });
              }
              chunk = ch;
            }
          }
          currentLogical = chunk;
        } else {
          currentLogical = word;
        }
      }
    }

    if (currentLogical) {
      lines.push({
        visual: shapeLogicalLineForPdf(currentLogical, paraDir, fonts),
        dir: paraDir,
      });
    }
  }

  return lines.length > 0 ? lines : [{ visual: '', dir: forcedDir === 'rtl' ? 'rtl' : 'ltr' }];
}

export interface DrawVisualLineOptions {
  x: number;
  y: number;
  maxWidth?: number;
  size: number;
  bold?: boolean;
  color: RGB;
  opacity?: number;
  align?: 'left' | 'right' | 'center' | 'auto';
  dir?: 'rtl' | 'ltr';
  rotateDeg?: number;
}

export function drawVisualPdfLine(
  page: PDFPage,
  visualLine: string,
  fonts: EmbeddedPdfFonts,
  opts: DrawVisualLineOptions
): void {
  if (!visualLine) return;
  const {
    x,
    y,
    maxWidth = 0,
    size,
    bold = false,
    color,
    opacity,
    align = 'left',
    dir = 'ltr',
    rotateDeg,
  } = opts;

  const runs = splitIntoFontRuns(visualLine, bold, fonts);
  const totalWidth = runs.reduce((acc, r) => acc + r.font.widthOfTextAtSize(r.text, size), 0);

  let effectiveAlign = align;
  if (effectiveAlign === 'auto') {
    effectiveAlign = dir === 'rtl' ? 'right' : 'left';
  }

  let drawX = x;
  if (!rotateDeg && effectiveAlign === 'right' && maxWidth > 0) {
    drawX = x + Math.max(0, maxWidth - totalWidth);
  } else if (!rotateDeg && effectiveAlign === 'center' && maxWidth > 0) {
    drawX = x + Math.max(0, (maxWidth - totalWidth) / 2);
  }

  const hasRotation = typeof rotateDeg === 'number' && rotateDeg !== 0;
  const rad = hasRotation ? (rotateDeg * Math.PI) / 180 : 0;
  const cos = hasRotation ? Math.cos(rad) : 1;
  const sin = hasRotation ? Math.sin(rad) : 0;
  let drawY = y;

  for (const run of runs) {
    page.drawText(run.text, {
      x: drawX,
      y: drawY,
      size,
      font: run.font,
      color,
      ...(typeof opacity === 'number' ? { opacity } : {}),
      ...(hasRotation ? { rotate: degrees(rotateDeg) } : {}),
    });
    const runWidth = run.font.widthOfTextAtSize(run.text, size);
    drawX += runWidth * cos;
    drawY += runWidth * sin;
  }
}
