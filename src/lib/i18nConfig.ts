export type CoreLanguageCode = 'en' | 'ar';
export type Tier1LanguageCode = 'es' | 'pt' | 'id' | 'de' | 'hi';
export type Tier2LanguageCode = 'fr' | 'ru' | 'tr';
export type AllLanguageCode = CoreLanguageCode | Tier1LanguageCode | Tier2LanguageCode;

export interface LanguageMetadata {
  code: AllLanguageCode;
  /** Standard BCP-47 tag used in <html lang="..."> */
  htmlLang: string;
  /** Hreflang attribute value (Brazil uses pt-BR) */
  hreflang: string;
  /** OpenGraph locale identifier */
  ogLocale: string;
  name: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  tier: 'core' | 'tier1' | 'tier2';
  /** InLanguage entries for Schema.org JSON-LD */
  schemaInLanguage: string[];
}

export const ALL_LANGUAGE_CODES: readonly AllLanguageCode[] = [
  'en',
  'ar',
  'es',
  'pt',
  'id',
  'de',
  'hi',
  'fr',
  'ru',
  'tr',
] as const;

export const DEFAULT_ENABLED_LANGUAGES: readonly CoreLanguageCode[] = ['en', 'ar'] as const;
export const TIER1_LANGUAGES: readonly Tier1LanguageCode[] = ['es', 'pt', 'id', 'de', 'hi'] as const;
export const TIER2_LANGUAGES: readonly Tier2LanguageCode[] = ['fr', 'ru', 'tr'] as const;

export const LANGUAGE_METADATA: Record<AllLanguageCode, LanguageMetadata> = {
  en: {
    code: 'en',
    htmlLang: 'en',
    hreflang: 'en',
    ogLocale: 'en_US',
    name: 'English',
    shortLabel: 'EN',
    dir: 'ltr',
    tier: 'core',
    schemaInLanguage: ['en-US', 'en-GB', 'en-CA', 'en-AU'],
  },
  ar: {
    code: 'ar',
    htmlLang: 'ar',
    hreflang: 'ar',
    ogLocale: 'ar_SA',
    name: 'العربية',
    shortLabel: 'AR',
    dir: 'rtl',
    tier: 'core',
    schemaInLanguage: ['ar', 'ar-SA'],
  },
  es: {
    code: 'es',
    htmlLang: 'es',
    hreflang: 'es',
    ogLocale: 'es_ES',
    name: 'Español',
    shortLabel: 'ES',
    dir: 'ltr',
    tier: 'tier1',
    schemaInLanguage: ['es', 'es-ES', 'es-419'],
  },
  pt: {
    code: 'pt',
    htmlLang: 'pt-BR',
    hreflang: 'pt-BR',
    ogLocale: 'pt_BR',
    name: 'Português (BR)',
    shortLabel: 'PT-BR',
    dir: 'ltr',
    tier: 'tier1',
    schemaInLanguage: ['pt-BR', 'pt'],
  },
  id: {
    code: 'id',
    htmlLang: 'id',
    hreflang: 'id',
    ogLocale: 'id_ID',
    name: 'Bahasa Indonesia',
    shortLabel: 'ID',
    dir: 'ltr',
    tier: 'tier1',
    schemaInLanguage: ['id', 'id-ID'],
  },
  de: {
    code: 'de',
    htmlLang: 'de',
    hreflang: 'de',
    ogLocale: 'de_DE',
    name: 'Deutsch',
    shortLabel: 'DE',
    dir: 'ltr',
    tier: 'tier1',
    schemaInLanguage: ['de', 'de-DE'],
  },
  hi: {
    code: 'hi',
    htmlLang: 'hi',
    hreflang: 'hi',
    ogLocale: 'hi_IN',
    name: 'हिन्दी',
    shortLabel: 'HI',
    dir: 'ltr',
    tier: 'tier1',
    schemaInLanguage: ['hi', 'hi-IN'],
  },
  fr: {
    code: 'fr',
    htmlLang: 'fr',
    hreflang: 'fr',
    ogLocale: 'fr_FR',
    name: 'Français',
    shortLabel: 'FR',
    dir: 'ltr',
    tier: 'tier2',
    schemaInLanguage: ['fr', 'fr-FR'],
  },
  ru: {
    code: 'ru',
    htmlLang: 'ru',
    hreflang: 'ru',
    ogLocale: 'ru_RU',
    name: 'Русский',
    shortLabel: 'RU',
    dir: 'ltr',
    tier: 'tier2',
    schemaInLanguage: ['ru', 'ru-RU'],
  },
  tr: {
    code: 'tr',
    htmlLang: 'tr',
    hreflang: 'tr',
    ogLocale: 'tr_TR',
    name: 'Türkçe',
    shortLabel: 'TR',
    dir: 'ltr',
    tier: 'tier2',
    schemaInLanguage: ['tr', 'tr-TR'],
  },
};

function readEnvFlag(key: string): string | undefined {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> })?.env;
    if (metaEnv && typeof metaEnv[key] === 'string') {
      return metaEnv[key];
    }
  } catch {
    // ignore
  }
  try {
    const procEnv = typeof process !== 'undefined' && process.env ? process.env : undefined;
    if (procEnv && typeof procEnv[key] === 'string') {
      return procEnv[key];
    }
  } catch {
    // ignore
  }
  return undefined;
}

export function normalizeLanguageCode(raw: string): AllLanguageCode | null {
  const cleaned = raw.trim().toLowerCase();
  if (!cleaned) return null;
  if (cleaned === 'pt-br' || cleaned === 'pt_br') return 'pt';
  if ((ALL_LANGUAGE_CODES as readonly string[]).includes(cleaned)) {
    return cleaned as AllLanguageCode;
  }
  return null;
}

export function parseEnabledLangs(raw?: string): AllLanguageCode[] {
  const result = new Set<AllLanguageCode>(DEFAULT_ENABLED_LANGUAGES);

  if (raw && typeof raw === 'string') {
    for (const token of raw.split(/[\s,;]+/)) {
      const normalized = normalizeLanguageCode(token);
      if (normalized) {
        result.add(normalized);
      }
    }
  }

  for (const code of [...TIER1_LANGUAGES, ...TIER2_LANGUAGES]) {
    const perLangFlag =
      readEnvFlag(`VITE_ENABLE_LANG_${code.toUpperCase()}`) ??
      readEnvFlag(`ENABLE_LANG_${code.toUpperCase()}`);
    if (perLangFlag === 'true' || perLangFlag === '1') {
      result.add(code);
    } else if (perLangFlag === 'false' || perLangFlag === '0') {
      result.delete(code);
    }
  }

  return ALL_LANGUAGE_CODES.filter((code) => result.has(code));
}

export function getEnabledLanguageCodes(): AllLanguageCode[] {
  const raw = readEnvFlag('VITE_ENABLED_LANGS') ?? readEnvFlag('ENABLED_LANGS') ?? '';
  return parseEnabledLangs(raw);
}

export function isLanguageEnabled(lang: AllLanguageCode): boolean {
  return getEnabledLanguageCodes().includes(lang);
}

export function getLanguageMeta(lang: AllLanguageCode): LanguageMetadata {
  return LANGUAGE_METADATA[lang] || LANGUAGE_METADATA.en;
}

export function getEnabledLanguageOptions(): LanguageMetadata[] {
  const enabled = getEnabledLanguageCodes();
  return enabled.map((code) => LANGUAGE_METADATA[code]);
}
