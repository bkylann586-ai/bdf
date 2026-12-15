import React, { createContext, useContext, useState, useEffect } from 'react';
import { trackLanguageSwitch } from './analytics';
import { ToolMeta } from '../types';
import { getPathLanguage, navigate, toLocalizedPath, usePathname } from './router';
import { enTranslations, type TranslationKey } from './locales/en';
import {
  ALL_LANGUAGE_CODES,
  LANGUAGE_METADATA,
  getEnabledLanguageOptions,
  getLanguageMeta,
  isLanguageEnabled,
  type AllLanguageCode,
} from './i18nConfig';

import type { LocalizedPageBundle } from './locales/pages/types';

export type { TranslationKey, LocalizedPageBundle };
export type SupportedLanguage = AllLanguageCode;
export type TranslationDict = Partial<Record<TranslationKey, string>> & Record<string, string>;

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  shortLabel: string;
  dir: 'ltr' | 'rtl';
  htmlLang: string;
  hreflang: string;
  ogLocale: string;
  tier: 'core' | 'tier1' | 'tier2';
  flag?: string;
}

const FLAG_MAP: Record<AllLanguageCode, string> = {
  en: '🇺🇸',
  ar: '🇸🇦',
  es: '🇪🇸',
  pt: '🇧🇷',
  id: '🇮🇩',
  de: '🇩🇪',
  hi: '🇮🇳',
  fr: '🇫🇷',
  ru: '🇷🇺',
  tr: '🇹🇷',
};

export const LANGUAGES: LanguageOption[] = ALL_LANGUAGE_CODES.map((code) => ({
  ...LANGUAGE_METADATA[code],
  flag: FLAG_MAP[code],
}));

export function getEnabledLanguages(): LanguageOption[] {
  return getEnabledLanguageOptions().map((meta) => ({
    ...meta,
    flag: FLAG_MAP[meta.code],
  }));
}

const localeCache: Partial<Record<SupportedLanguage, TranslationDict>> = {
  en: enTranslations,
};

const pageBundleCache: Partial<Record<SupportedLanguage, LocalizedPageBundle>> = {};

const pendingLocaleLoads: Partial<Record<SupportedLanguage, Promise<void>>> = {};
const pendingPageBundleLoads: Partial<Record<SupportedLanguage, Promise<void>>> = {};

const LOCALE_LOADERS: Partial<Record<SupportedLanguage, () => Promise<TranslationDict>>> = {
  ar: () => import('./locales/ar').then((mod) => mod.arTranslations as TranslationDict),
  es: () => import('./locales/es').then((mod) => mod.esTranslations as TranslationDict),
  pt: () => import('./locales/pt').then((mod) => mod.ptTranslations as TranslationDict),
  id: () => import('./locales/id').then((mod) => mod.idTranslations as TranslationDict),
  de: () => import('./locales/de').then((mod) => mod.deTranslations as TranslationDict),
  hi: () => import('./locales/hi').then((mod) => mod.hiTranslations as TranslationDict),
  fr: () => import('./locales/fr').then((mod) => mod.frTranslations as TranslationDict),
  ru: () => import('./locales/ru').then((mod) => mod.ruTranslations as TranslationDict),
  tr: () => import('./locales/tr').then((mod) => mod.trTranslations as TranslationDict),
};

const PAGE_BUNDLE_LOADERS: Partial<
  Record<SupportedLanguage, () => Promise<LocalizedPageBundle>>
> = {
  es: () => import('./locales/pages/es').then((mod) => mod.esPages),
  pt: () => import('./locales/pages/pt').then((mod) => mod.ptPages),
  id: () => import('./locales/pages/id').then((mod) => mod.idPages),
  de: () => import('./locales/pages/de').then((mod) => mod.dePages),
  hi: () => import('./locales/pages/hi').then((mod) => mod.hiPages),
};

/**
 * Synchronously register a locale dictionary (used by Node SSR prerendering).
 */
export function registerLocaleSync(lang: SupportedLanguage, dict: TranslationDict): void {
  localeCache[lang] = dict;
}

/**
 * Synchronously register a localized page bundle (used by Node SSR prerendering).
 */
export function registerLocalePagesSync(
  lang: SupportedLanguage,
  bundle: LocalizedPageBundle
): void {
  pageBundleCache[lang] = bundle;
}

/**
 * Lazily load a non-default locale chunk and its page bundle into memory before rendering or hydrating.
 */
export async function preloadLocale(lang: SupportedLanguage): Promise<void> {
  if (lang === 'en') return;

  const dictPromise = (() => {
    if (localeCache[lang]) return Promise.resolve();
    const loader = LOCALE_LOADERS[lang];
    if (!loader) return Promise.resolve();
    if (!pendingLocaleLoads[lang]) {
      pendingLocaleLoads[lang] = loader()
        .then((dict) => {
          localeCache[lang] = dict;
        })
        .catch((err) => {
          delete pendingLocaleLoads[lang];
          throw err;
        });
    }
    return pendingLocaleLoads[lang]!;
  })();

  const bundlePromise = (() => {
    if (pageBundleCache[lang]) return Promise.resolve();
    const loader = PAGE_BUNDLE_LOADERS[lang];
    if (!loader) return Promise.resolve();
    if (!pendingPageBundleLoads[lang]) {
      pendingPageBundleLoads[lang] = loader()
        .then((bundle) => {
          pageBundleCache[lang] = bundle;
        })
        .catch((err) => {
          delete pendingPageBundleLoads[lang];
          throw err;
        });
    }
    return pendingPageBundleLoads[lang]!;
  })();

  await Promise.all([dictPromise, bundlePromise]);
}

export function getLocalizedToolMeta(
  tool: Pick<ToolMeta, 'name' | 'shortDescription' | 'tagline'> & { id: string },
  t: (key: TranslationKey | string, params?: Record<string, string | number>) => string
) {
  const nameKey = `tool.meta.${tool.id}.name`;
  const descKey = `tool.meta.${tool.id}.desc`;
  const taglineKey = `tool.meta.${tool.id}.tagline`;
  const localizedName = t(nameKey);
  const localizedDesc = t(descKey);
  const localizedTagline = t(taglineKey);

  return {
    name: localizedName !== nameKey ? localizedName : tool.name,
    shortDescription: localizedDesc !== descKey ? localizedDesc : tool.shortDescription,
    tagline: localizedTagline !== taglineKey ? localizedTagline : tool.tagline,
  };
}

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: (key: TranslationKey | string, params?: Record<string, string | number>) => string;
  dir: 'ltr' | 'rtl';
  localizedPages: LocalizedPageBundle | null;
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
  dir: 'ltr',
  localizedPages: null,
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const routeLang = getPathLanguage(pathname);
  const [, setLocaleVersion] = useState(0);

  const activeLanguage: SupportedLanguage = routeLang;
  const currentMeta = getLanguageMeta(activeLanguage);
  const dir = currentMeta.dir;
  const needsDict = activeLanguage !== 'en' && !localeCache[activeLanguage];
  const needsPageBundle =
    Boolean(PAGE_BUNDLE_LOADERS[activeLanguage]) && !pageBundleCache[activeLanguage];

  // Lazily fetch locale + page chunks whenever navigating client-side to a non-English route
  useEffect(() => {
    let cancelled = false;
    if (needsDict || needsPageBundle) {
      void preloadLocale(activeLanguage).then(() => {
        if (!cancelled) {
          setLocaleVersion((v) => v + 1);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [activeLanguage, needsDict, needsPageBundle]);

  const setLanguage = (newLang: SupportedLanguage) => {
    if (
      (newLang !== 'en' && !localeCache[newLang]) ||
      (Boolean(PAGE_BUNDLE_LOADERS[newLang]) && !pageBundleCache[newLang])
    ) {
      void preloadLocale(newLang).then(() => {
        setLocaleVersion((v) => v + 1);
      });
    }

    const opt = getLanguageMeta(newLang);
    try {
      if (isLanguageEnabled(newLang)) {
        localStorage.setItem('pdfquick_lang', newLang);
      }
      if (typeof document !== 'undefined') {
        document.documentElement.lang = opt.htmlLang;
        document.documentElement.dir = opt.dir;
      }
      trackLanguageSwitch(newLang);
    } catch {
      // ignore
    }

    if (typeof window !== 'undefined' && newLang !== routeLang) {
      navigate(toLocalizedPath(pathname, newLang));
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = currentMeta.htmlLang;
      document.documentElement.dir = dir;
    }
  }, [currentMeta.htmlLang, dir]);

  const t = (key: TranslationKey | string, params?: Record<string, string | number>): string => {
    const langDict = (localeCache[activeLanguage] || enTranslations) as Record<string, string | undefined>;
    let text = langDict[key] || (enTranslations as Record<string, string | undefined>)[key] || key;

    if (params) {
      Object.entries(params).forEach(([paramKey, val]) => {
        text = text.replace(new RegExp(`\\{${paramKey}\\}`, 'g'), String(val));
      });
    }

    return text;
  };

  const localizedPages = pageBundleCache[activeLanguage] ?? null;

  return (
    <LanguageContext.Provider value={{ language: activeLanguage, setLanguage, t, dir, localizedPages }}>
      {children}
    </LanguageContext.Provider>
  );
};

export function useTranslation() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useTranslation must be used within a LanguageProvider');
  }
  return context;
}

export function useLocalizedPages(): LocalizedPageBundle | null {
  const context = useContext(LanguageContext);
  return context.localizedPages;
}
