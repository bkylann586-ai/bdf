/**
 * Internal Unicode-compliant Arabic contextual shaper (MIT / PDFQuick first-party).
 * Implements Unicode Standard Arabic Joining rules (U, R, D, C, T), mandatory Lam-Alef
 * ligatures, Presentation Forms-B (U+FE80..U+FEFC) + common Presentation Forms-A
 * extensions, and non-breaking transparent diacritic (Tashkeel) handling.
 */

// Tuple order: [isolated, final, initial | null, medial | null]
type ContextualFormTuple = readonly [number, number | null, number | null, number | null];

const ARABIC_CONTEXTUAL_FORMS: ReadonlyMap<number, ContextualFormTuple> = new Map<number, ContextualFormTuple>([
  // Standard Arabic block (U+0621 .. U+064A)
  [0x0621, [0xfe80, null, null, null]], // HAMZA (U)
  [0x0622, [0xfe81, 0xfe82, null, null]], // ALEF WITH MADDA ABOVE (R)
  [0x0623, [0xfe83, 0xfe84, null, null]], // ALEF WITH HAMZA ABOVE (R)
  [0x0624, [0xfe85, 0xfe86, null, null]], // WAW WITH HAMZA ABOVE (R)
  [0x0625, [0xfe87, 0xfe88, null, null]], // ALEF WITH HAMZA BELOW (R)
  [0x0626, [0xfe89, 0xfe8a, 0xfe8b, 0xfe8c]], // YEH WITH HAMZA ABOVE (D)
  [0x0627, [0xfe8d, 0xfe8e, null, null]], // ALEF (R)
  [0x0628, [0xfe8f, 0xfe90, 0xfe91, 0xfe92]], // BEH (D)
  [0x0629, [0xfe93, 0xfe94, null, null]], // TEH MARBUTA (R)
  [0x062a, [0xfe95, 0xfe96, 0xfe97, 0xfe98]], // TEH (D)
  [0x062b, [0xfe99, 0xfe9a, 0xfe9b, 0xfe9c]], // THEH (D)
  [0x062c, [0xfe9d, 0xfe9e, 0xfe9f, 0xfea0]], // JEEM (D)
  [0x062d, [0xfea1, 0xfea2, 0xfea3, 0xfea4]], // HAH (D)
  [0x062e, [0xfea5, 0xfea6, 0xfea7, 0xfea8]], // KHAH (D)
  [0x062f, [0xfea9, 0xfeaa, null, null]], // DAL (R)
  [0x0630, [0xfeab, 0xfeac, null, null]], // THAL (R)
  [0x0631, [0xfead, 0xfeae, null, null]], // REH (R)
  [0x0632, [0xfeaf, 0xfeb0, null, null]], // ZAIN (R)
  [0x0633, [0xfeb1, 0xfeb2, 0xfeb3, 0xfeb4]], // SEEN (D)
  [0x0634, [0xfeb5, 0xfeb6, 0xfeb7, 0xfeb8]], // SHEEN (D)
  [0x0635, [0xfeb9, 0xfeba, 0xfebb, 0xfebc]], // SAD (D)
  [0x0636, [0xfebd, 0xfebe, 0xfebf, 0xfec0]], // DAD (D)
  [0x0637, [0xfec1, 0xfec2, 0xfec3, 0xfec4]], // TAH (D)
  [0x0638, [0xfec5, 0xfec6, 0xfec7, 0xfec8]], // ZAH (D)
  [0x0639, [0xfec9, 0xfeca, 0xfecb, 0xfecc]], // AIN (D)
  [0x063a, [0xfecd, 0xfece, 0xfecf, 0xfed0]], // GHAIN (D)
  [0x0640, [0x0640, 0x0640, 0x0640, 0x0640]], // TATWEEL / KASHIDA (C/D)
  [0x0641, [0xfed1, 0xfed2, 0xfed3, 0xfed4]], // FEH (D)
  [0x0642, [0xfed5, 0xfed6, 0xfed7, 0xfed8]], // QAF (D)
  [0x0643, [0xfed9, 0xfeda, 0xfedb, 0xfedc]], // KAF (D)
  [0x0644, [0xfedd, 0xfede, 0xfedf, 0xfee0]], // LAM (D)
  [0x0645, [0xfee1, 0xfee2, 0xfee3, 0xfee4]], // MEEM (D)
  [0x0646, [0xfee5, 0xfee6, 0xfee7, 0xfee8]], // NOON (D)
  [0x0647, [0xfee9, 0xfeea, 0xfeeb, 0xfeec]], // HEH (D)
  [0x0648, [0xfeed, 0xfeee, null, null]], // WAW (R)
  [0x0649, [0xfeef, 0xfef0, null, null]], // ALEF MAKSURA (R)
  [0x064a, [0xfef1, 0xfef2, 0xfef3, 0xfef4]], // YEH (D)

  // Extended Arabic / Persian / Maghrebi letters supported in Presentation Forms-A
  [0x0671, [0xfb50, 0xfb51, null, null]], // ALEF WASLA (R)
  [0x067e, [0xfb56, 0xfb57, 0xfb58, 0xfb59]], // PEH (D)
  [0x0686, [0xfb7a, 0xfb7b, 0xfb7c, 0xfb7d]], // TCHEH (D)
  [0x0698, [0xfb8a, 0xfb8b, null, null]], // JEH (R)
  [0x06a4, [0xfb6a, 0xfb6b, 0xfb6c, 0xfb6d]], // VEH (D)
  [0x06a9, [0xfb8e, 0xfb8f, 0xfb90, 0xfb91]], // KEHEH (D)
  [0x06af, [0xfb92, 0xfb93, 0xfb94, 0xfb95]], // GAF (D)
  [0x06cc, [0xfbfc, 0xfbfd, 0xfbfe, 0xfbff]], // FARSI YEH (D)
]);

// Lam (0x0644) + Alef variants -> Right-joining mandatory ligatures [isolated, final]
const LAM_ALEF_LIGATURES: ReadonlyMap<number, readonly [number, number]> = new Map([
  [0x0622, [0xfef5, 0xfef6]], // لآ
  [0x0623, [0xfef7, 0xfef8]], // لأ
  [0x0625, [0xfef9, 0xfefa]], // لإ
  [0x0627, [0xfefb, 0xfefc]], // لا
]);

const CODE_LAM = 0x0644;
const CODE_ZWJ = 0x200d;

/**
 * Unicode Transparent joining class (T): Tashkeel, diacritics, and non-spacing marks
 * that attach to a base character without breaking cursive joining between neighbors.
 */
export function isTransparentArabicMark(cp: number): boolean {
  if (cp >= 0x0610 && cp <= 0x061a) return true;
  if (cp >= 0x064b && cp <= 0x065f) return true; // Fathatan..Wavy Hamza Below (includes Fatha/Damma/Kasra/Shadda/Sukun)
  if (cp === 0x0670) return true; // Superscript Alef
  if (cp >= 0x06d6 && cp <= 0x06dc) return true;
  if (cp >= 0x06df && cp <= 0x06e4) return true;
  if (cp === 0x06e7 || cp === 0x06e8) return true;
  if (cp >= 0x06ea && cp <= 0x06ed) return true;
  return false;
}

interface ShaperToken {
  kind: 'glyph' | 'mark' | 'other';
  cp: number;
  forms?: ContextualFormTuple;
  trailingMarks?: number[];
}

function canJoinNext(tok: ShaperToken | undefined): boolean {
  if (!tok || tok.kind !== 'glyph') return false;
  if (tok.cp === CODE_ZWJ) return true;
  return Boolean(tok.forms && tok.forms[2] !== null);
}

function canJoinPrev(tok: ShaperToken | undefined): boolean {
  if (!tok || tok.kind !== 'glyph') return false;
  if (tok.cp === CODE_ZWJ) return true;
  return Boolean(tok.forms && tok.forms[1] !== null);
}

/**
 * Convert logical Unicode Arabic text into contextual Presentation Forms-B/A glyphs
 * with mandatory Lam-Alef ligatures while keeping Tashkeel attached to base glyphs
 * and preserving Arabic-Indic (٠-٩ / ۰-۹) and ASCII numerals intact.
 */
export function shapeArabicContextualForms(input: string): string {
  if (!input) return '';

  const chars = Array.from(input);
  const tokens: ShaperToken[] = [];

  for (let i = 0; i < chars.length; i++) {
    const cp = chars[i].codePointAt(0)!;

    // Detect mandatory Lam + optional transparent marks + Alef variant ligature
    if (cp === CODE_LAM) {
      let probe = i + 1;
      const betweenMarks: number[] = [];
      while (probe < chars.length) {
        const nextCp = chars[probe].codePointAt(0)!;
        if (isTransparentArabicMark(nextCp)) {
          betweenMarks.push(nextCp);
          probe++;
        } else {
          break;
        }
      }

      if (probe < chars.length) {
        const targetCp = chars[probe].codePointAt(0)!;
        const lig = LAM_ALEF_LIGATURES.get(targetCp);
        if (lig) {
          tokens.push({
            kind: 'glyph',
            cp: lig[0],
            forms: [lig[0], lig[1], null, null], // Right-joining ligature
            trailingMarks: betweenMarks.length > 0 ? betweenMarks : undefined,
          });
          i = probe;
          continue;
        }
      }
    }

    if (isTransparentArabicMark(cp)) {
      tokens.push({ kind: 'mark', cp });
      continue;
    }

    if (cp === CODE_ZWJ) {
      tokens.push({ kind: 'glyph', cp: CODE_ZWJ });
      continue;
    }

    const forms = ARABIC_CONTEXTUAL_FORMS.get(cp);
    if (forms) {
      tokens.push({ kind: 'glyph', cp, forms });
      continue;
    }

    // Numbers, Latin letters, punctuation, ZWNJ (U+200C), spaces -> break joining
    tokens.push({ kind: 'other', cp });
  }

  // Helper to locate nearest non-transparent token before/after index
  const findPrevBase = (idx: number): ShaperToken | undefined => {
    for (let j = idx - 1; j >= 0; j--) {
      if (tokens[j].kind !== 'mark') return tokens[j];
    }
    return undefined;
  };

  const findNextBase = (idx: number): ShaperToken | undefined => {
    for (let j = idx + 1; j < tokens.length; j++) {
      if (tokens[j].kind !== 'mark') return tokens[j];
    }
    return undefined;
  };

  let output = '';
  for (let i = 0; i < tokens.length; i++) {
    const tok = tokens[i];
    if (tok.kind === 'mark' || tok.kind === 'other') {
      output += String.fromCodePoint(tok.cp);
      continue;
    }

    if (tok.cp === CODE_ZWJ || !tok.forms) {
      continue;
    }

    const prevTok = findPrevBase(i);
    const nextTok = findNextBase(i);

    const joinPrev = tok.forms[1] !== null && canJoinNext(prevTok);
    const joinNext = tok.forms[2] !== null && canJoinPrev(nextTok);

    let chosenCp = tok.forms[0]; // isolated
    if (joinPrev && joinNext && tok.forms[3] !== null) {
      chosenCp = tok.forms[3]; // medial
    } else if (joinPrev && tok.forms[1] !== null) {
      chosenCp = tok.forms[1]; // final
    } else if (joinNext && tok.forms[2] !== null) {
      chosenCp = tok.forms[2]; // initial
    }

    output += String.fromCodePoint(chosenCp);

    if (tok.trailingMarks) {
      for (const markCp of tok.trailingMarks) {
        output += String.fromCodePoint(markCp);
      }
    }
  }

  return output;
}
