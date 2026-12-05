import React, { createContext, useContext, useState, useEffect } from 'react';
import { trackLanguageSwitch } from './analytics';
import { ToolMeta } from '../types';
import { isArabicPath, navigate, toLocalizedPath, usePathname } from './router';
import { enTranslations, type TranslationKey } from './locales/en';

export type { TranslationKey };
export type SupportedLanguage = 'en' | 'ar';
export type TranslationDict = Partial<Record<TranslationKey, string>> & Record<string, string>;

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  flag: string;
  shortLabel: string;
  dir?: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', flag: '🇺🇸', shortLabel: 'EN', dir: 'ltr' },
  { code: 'ar', name: 'العربية', flag: '🇸🇦', shortLabel: 'AR', dir: 'rtl' },
];

const localeCache: Partial<Record<SupportedLanguage, TranslationDict>> = {
  en: enTranslations,
};

let arLoadPromise: Promise<void> | null = null;

/**
 * Synchronously register a locale dictionary (used by Node SSR prerendering for /ar/* routes).
 */
export function registerLocaleSync(lang: SupportedLanguage, dict: TranslationDict): void {
  localeCache[lang] = dict;
}

/**
 * Lazily load a non-default locale chunk into memory before rendering or hydrating.
 */
export async function preloadLocale(lang: SupportedLanguage): Promise<void> {
  if (localeCache[lang]) return;
  if (lang === 'ar') {
    if (!arLoadPromise) {
      arLoadPromise = import('./locales/ar')
        .then((mod) => {
          localeCache.ar = mod.arTranslations;
        })
        .catch((err) => {
          arLoadPromise = null;
          throw err;
        });
    }
    await arLoadPromise;
  }
}

export function getLocalizedToolMeta(
  tool: ToolMeta,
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
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'en',
  setLanguage: () => {},
  t: (key) => key,
  dir: 'ltr',
});

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const routeIsArabic = isArabicPath(pathname);
  const [, setLocaleVersion] = useState(0);

  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    if (isArabicPath(pathname)) return 'ar';
    if (typeof window === 'undefined') return 'en';
    const rootEl = typeof document !== 'undefined' ? document.getElementById('root') : null;
    if (rootEl && rootEl.hasAttribute('data-ssr-route')) {
      return 'en';
    }
    try {
      const saved = localStorage.getItem('pdfquick_lang') as SupportedLanguage;
      if (saved === 'en') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'en';
  });

  // Synchronize language state with URL (/ar vs non-/ar routes) during SPA navigation
  useEffect(() => {
    if (routeIsArabic && language !== 'ar') {
      setLanguageState('ar');
    } else if (!routeIsArabic && language === 'ar') {
      setLanguageState('en');
    }
  }, [routeIsArabic, language]);

  const activeLanguage: SupportedLanguage = routeIsArabic ? 'ar' : language;
  const currentOption = LANGUAGES.find((l) => l.code === activeLanguage) || LANGUAGES[0];
  const dir = currentOption.dir || 'ltr';

  // Ensure lazy locale chunk is fetched whenever switching to Arabic client-side
  useEffect(() => {
    let cancelled = false;
    if (activeLanguage === 'ar' && !localeCache.ar) {
      void preloadLocale('ar').then(() => {
        if (!cancelled) {
          setLocaleVersion((v) => v + 1);
        }
      });
    }
    return () => {
      cancelled = true;
    };
  }, [activeLanguage]);

  const setLanguage = (newLang: SupportedLanguage) => {
    if (newLang === 'ar' && !localeCache.ar) {
      void preloadLocale('ar').then(() => {
        setLocaleVersion((v) => v + 1);
      });
    }

    setLanguageState(newLang);
    try {
      localStorage.setItem('pdfquick_lang', newLang);
      const opt = LANGUAGES.find((l) => l.code === newLang);
      if (typeof document !== 'undefined') {
        document.documentElement.lang = newLang;
        document.documentElement.dir = opt?.dir || 'ltr';
      }
      trackLanguageSwitch(newLang);
    } catch {
      // ignore
    }

    if (typeof window !== 'undefined') {
      if (newLang === 'ar' && !isArabicPath(pathname)) {
        navigate(toLocalizedPath(pathname, 'ar'));
      } else if (newLang !== 'ar' && isArabicPath(pathname)) {
        navigate(toLocalizedPath(pathname, 'en'));
      }
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = activeLanguage;
      document.documentElement.dir = dir;
    }
  }, [activeLanguage, dir]);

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

  return (
    <LanguageContext.Provider value={{ language: activeLanguage, setLanguage, t, dir }}>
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
