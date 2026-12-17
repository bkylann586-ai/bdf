import React, { createContext, useContext, useEffect } from 'react';
import {
  buildFaqSchemaJsonLd,
  DEFAULT_FAQ_SCHEMA_SCRIPT_ID,
  FaqSchemaItem,
} from '../lib/faqSchema';
import {
  DEFAULT_PRODUCTION_URL,
  getSiteBaseUrl,
  getSiteConfig,
} from '../lib/siteConfig';
import {
  getEnabledLanguageCodes,
  getLanguageMeta,
  isLanguageEnabled,
  type AllLanguageCode,
} from '../lib/i18nConfig';
import { getSeoOverride } from '../lib/seoOverrides';
import {
  getPathLanguage,
  stripLocalePrefix,
  toLocalizedPath,
  usePathname,
} from '../lib/router';

interface SeoMetaProps {
  title: string;
  description: string;
  path: string;
  schema?: Record<string, any>;
  faqs?: FaqSchemaItem[];
  noindex?: boolean;
  enArOnly?: boolean;
}

export interface HreflangEntry {
  hreflang: string;
  href: string;
}

export interface SeoHeadSnapshot {
  title: string;
  description: string;
  canonicalHref: string | null;
  enHref: string | null;
  arHref: string | null;
  hreflangs: HreflangEntry[];
  locale: AllLanguageCode;
  htmlLang: string;
  ogLocale: string;
  dir: 'ltr' | 'rtl';
  noindex: boolean;
  schema: Record<string, any> | null;
  faqSchema: Record<string, any> | null;
}

export interface SeoHeadCollector {
  snapshot: SeoHeadSnapshot | null;
}

const SeoCollectorContext = createContext<SeoHeadCollector | null>(null);

export const SeoCollectorProvider: React.FC<{
  collector: SeoHeadCollector;
  children: React.ReactNode;
}> = ({ collector, children }) => {
  return <SeoCollectorContext.Provider value={collector}>{children}</SeoCollectorContext.Provider>;
};

export const VERIFIED_PRODUCTION_DOMAIN = DEFAULT_PRODUCTION_URL;

export function getProductionBaseUrl(): string {
  return getSiteBaseUrl();
}

export function buildCanonicalHref(path: string, baseUrl = getProductionBaseUrl()): string {
  const raw = (path || '/').split('?')[0].split('#')[0].trim();
  const normalized = raw.startsWith('/') ? raw : `/${raw.replace(/^#\/?/, '')}`;
  const trimmed = normalized.replace(/\/+$/, '') || '/';
  return trimmed === '/' ? `${baseUrl}/` : `${baseUrl}${trimmed}`;
}

const ORG_DESCRIPTIONS: Partial<Record<AllLanguageCode, string>> = {
  en: 'Independent browser-based PDF tools and financial document privacy utilities processed 100% locally inside browser memory.',
  ar: 'أدوات PDF مستقلة وأدوات خصوصية المستندات المالية تعمل 100% محلياً داخل ذاكرة المتصفح.',
  es: 'Herramientas PDF independientes en el navegador y utilidades de privacidad documental ejecutadas 100% en memoria local.',
  pt: 'Ferramentas de PDF independentes no navegador e utilitários de privacidade documental executados 100% na memória local.',
  id: 'Alat PDF independen berbasis browser dan utilitas privasi dokumen keuangan yang diproses 100% secara lokal di memori browser.',
  de: 'Unabhängige browserbasierte PDF-Tools und Datenschutzfunktionen mit lokaler Verarbeitung im Arbeitsspeicher des Browsers.',
  hi: 'स्वतंत्र ब्राउज़र-आधारित PDF टूल्स और वित्तीय दस्तावेज़ गोपनीयता उपयोगिताएँ जो 100% स्थानीय ब्राउज़र मेमोरी में चलती हैं।',
};

const OG_IMAGE_ALTS: Partial<Record<AllLanguageCode, string>> = {
  en: 'PDFQuick – Free, Private Online PDF and Financial Document Tools',
  ar: 'PDFQuick – أدوات PDF والمستندات المالية مجاناً وبخصوصية تامة داخل المتصفح',
  es: 'PDFQuick – Herramientas PDF gratuitas y privadas directo en tu navegador',
  pt: 'PDFQuick – Ferramentas de PDF gratuitas e privadas direto no navegador',
  id: 'PDFQuick – Alat PDF online gratis dan privat langsung di browser Anda',
  de: 'PDFQuick – Kostenlose, private PDF-Tools direkt im Browser',
  hi: 'PDFQuick – आपके ब्राउज़र में मुफ़्त और निजी ऑनलाइन PDF टूल्स',
};

export function buildOrganizationSchema(
  baseUrl = getProductionBaseUrl(),
  language: AllLanguageCode | boolean = false
): Record<string, any> {
  const { operator } = getSiteConfig();
  const langCode: AllLanguageCode =
    typeof language === 'boolean' ? (language ? 'ar' : 'en') : language;
  const org: Record<string, any> = {
    '@type': 'Organization',
    '@id': `${baseUrl}/#organization`,
    name: operator.legalName || 'PDFQuick',
    url: `${baseUrl}/`,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/icon.svg`,
    },
    description: ORG_DESCRIPTIONS[langCode] || ORG_DESCRIPTIONS.en,
  };
  if (operator.supportEmail) {
    org.email = operator.supportEmail;
  }
  return org;
}

export function buildBreadcrumbSchema(
  items: { name: string; path: string }[],
  baseUrl = getProductionBaseUrl()
): Record<string, any> {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonicalHref(item.path, baseUrl),
    })),
  };
}

export const SeoMeta: React.FC<SeoMetaProps> = ({
  title,
  description,
  path,
  schema,
  faqs,
  noindex = false,
  enArOnly = false,
}) => {
  const collector = useContext(SeoCollectorContext);
  const currentPathname = usePathname();
  const baseUrl = getProductionBaseUrl();
  const routeLang = getPathLanguage(currentPathname || path);
  const langMeta = getLanguageMeta(routeLang);
  const effectiveNoindex = Boolean(
    noindex || !isLanguageEnabled(routeLang) || (enArOnly && routeLang !== 'en' && routeLang !== 'ar')
  );
  const inArabicRoute = !effectiveNoindex && routeLang === 'ar';

  const enBasePath = stripLocalePrefix(path);
  const seoOverride = getSeoOverride(routeLang, enBasePath);
  const resolvedTitle = seoOverride ? seoOverride.title : title;
  const resolvedDescription = seoOverride ? seoOverride.description : description;
  const activePath = toLocalizedPath(enBasePath, routeLang);
  const enabledLangs = getEnabledLanguageCodes();
  const hreflangCandidates: AllLanguageCode[] = enArOnly
    ? enabledLangs.filter((code): code is 'en' | 'ar' => code === 'en' || code === 'ar')
    : enabledLangs;

  const canonicalHref = effectiveNoindex ? null : buildCanonicalHref(activePath, baseUrl);
  const enHref = effectiveNoindex ? null : buildCanonicalHref(enBasePath, baseUrl);
  const arHref = effectiveNoindex
    ? null
    : buildCanonicalHref(toLocalizedPath(enBasePath, 'ar'), baseUrl);

  const hreflangs: HreflangEntry[] = effectiveNoindex
    ? []
    : [
        ...hreflangCandidates.map((code) => ({
          hreflang: getLanguageMeta(code).hreflang,
          href: buildCanonicalHref(toLocalizedPath(enBasePath, code), baseUrl),
        })),
        {
          hreflang: 'x-default',
          href: buildCanonicalHref(enBasePath, baseUrl),
        },
      ];

  const resolvedSchema = effectiveNoindex
    ? null
    : schema || {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'PDFQuick',
        applicationCategory: 'UtilityApplication',
        operatingSystem: 'All modern web browsers',
        inLanguage: langMeta.schemaInLanguage,
        publisher: { '@id': `${baseUrl}/#organization` },
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        description: resolvedDescription,
        browserRequirements: 'Requires JavaScript and HTML5 Canvas support.',
        url: canonicalHref,
      };

  const resolvedFaqSchema =
    !effectiveNoindex && faqs && faqs.length > 0
      ? buildFaqSchemaJsonLd(faqs, canonicalHref || undefined)
      : null;

  // Record head metadata synchronously during SSR pre-rendering
  if (collector) {
    collector.snapshot = {
      title: resolvedTitle,
      description: resolvedDescription,
      canonicalHref,
      enHref,
      arHref,
      hreflangs,
      locale: routeLang,
      htmlLang: langMeta.htmlLang,
      ogLocale: langMeta.ogLocale,
      dir: langMeta.dir,
      noindex: effectiveNoindex,
      schema: resolvedSchema,
      faqSchema: resolvedFaqSchema,
    };
  }

  useEffect(() => {
    // 1. Page Title
    document.title = resolvedTitle;

    // 2. Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', resolvedDescription);

    // 3. Robots meta (noindex, nofollow for 404 or disabled language views)
    let robotsMeta = document.querySelector('meta[name="robots"]');
    if (!robotsMeta) {
      robotsMeta = document.createElement('meta');
      robotsMeta.setAttribute('name', 'robots');
      document.head.appendChild(robotsMeta);
    }
    robotsMeta.setAttribute('content', effectiveNoindex ? 'noindex, nofollow' : 'index, follow');

    // 4. OpenGraph Title, Description & Social Share Image (1200x630)
    const ogImageHref = `${baseUrl}/og-image.png`;
    const upsertMetaByProp = (prop: string, content: string) => {
      let tag = document.querySelector(`meta[property="${prop}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('property', prop);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };
    const upsertMetaByName = (name: string, content: string) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    upsertMetaByProp('og:type', 'website');
    upsertMetaByProp('og:locale', langMeta.ogLocale);
    upsertMetaByProp('og:title', resolvedTitle);
    upsertMetaByProp('og:description', resolvedDescription);
    upsertMetaByProp('og:image', ogImageHref);
    upsertMetaByProp('og:image:width', '1200');
    upsertMetaByProp('og:image:height', '630');
    upsertMetaByProp('og:image:type', 'image/png');
    const imageAltText = OG_IMAGE_ALTS[routeLang] || OG_IMAGE_ALTS.en!;
    upsertMetaByProp('og:image:alt', imageAltText);

    // 5. Canonical URL & OpenGraph URL (removed cleanly on 404/noindex/disabled-language pages)
    const canonicalLink = document.querySelector('link[rel="canonical"]');
    const ogUrl = document.querySelector('meta[property="og:url"]');

    if (canonicalHref) {
      if (canonicalLink) {
        canonicalLink.setAttribute('href', canonicalHref);
      } else {
        const newCanonical = document.createElement('link');
        newCanonical.setAttribute('rel', 'canonical');
        newCanonical.setAttribute('href', canonicalHref);
        document.head.appendChild(newCanonical);
      }

      if (ogUrl) {
        ogUrl.setAttribute('content', canonicalHref);
      } else {
        const newOgUrl = document.createElement('meta');
        newOgUrl.setAttribute('property', 'og:url');
        newOgUrl.setAttribute('content', canonicalHref);
        document.head.appendChild(newOgUrl);
      }
    } else {
      if (canonicalLink) canonicalLink.remove();
      if (ogUrl) ogUrl.remove();
    }

    // 6. Twitter Card Tags
    upsertMetaByName('twitter:title', resolvedTitle);
    upsertMetaByName('twitter:description', resolvedDescription);
    upsertMetaByName('twitter:image', ogImageHref);
    upsertMetaByName('twitter:image:alt', imageAltText);

    // 7. Hreflang Tags: exclusively enabled languages + x-default
    const allowedHreflangSet = new Set(hreflangs.map((h) => h.hreflang));
    document.querySelectorAll('link[rel="alternate"][hreflang]').forEach((el) => {
      const hl = el.getAttribute('hreflang') || '';
      if (effectiveNoindex || !allowedHreflangSet.has(hl)) {
        el.remove();
      }
    });

    if (!effectiveNoindex && hreflangs.length > 0) {
      for (const entry of hreflangs) {
        let tag = document.querySelector(
          `link[rel="alternate"][hreflang="${entry.hreflang}"]`
        ) as HTMLLinkElement | null;
        if (!tag) {
          tag = document.createElement('link');
          tag.id = `pdfquick-hreflang-${entry.hreflang}`;
          tag.rel = 'alternate';
          tag.hreflang = entry.hreflang;
          document.head.appendChild(tag);
        }
        tag.href = entry.href;
      }
    }

    // 8. Schema.org JSON-LD Structured Data
    const scriptId = 'pdfquick-seo-structured-data';
    let scriptElem = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!effectiveNoindex && resolvedSchema) {
      if (!scriptElem) {
        scriptElem = document.createElement('script');
        scriptElem.id = scriptId;
        scriptElem.type = 'application/ld+json';
        document.head.appendChild(scriptElem);
      }
      scriptElem.textContent = JSON.stringify(resolvedSchema);
    } else if (scriptElem) {
      scriptElem.remove();
    }

    // 9. Optional FAQPage JSON-LD synced with visible FAQ items
    const existingFaqScript = document.getElementById(
      DEFAULT_FAQ_SCHEMA_SCRIPT_ID
    ) as HTMLScriptElement | null;
    if (resolvedFaqSchema) {
      const faqScript = existingFaqScript ?? document.createElement('script');
      faqScript.id = DEFAULT_FAQ_SCHEMA_SCRIPT_ID;
      faqScript.type = 'application/ld+json';
      faqScript.setAttribute('data-tool', activePath.replace(/^\//, '') || 'home');
      faqScript.textContent = JSON.stringify(resolvedFaqSchema);
      if (!existingFaqScript) {
        document.head.appendChild(faqScript);
      }
    } else if (existingFaqScript) {
      existingFaqScript.remove();
    }
  }, [
    resolvedTitle,
    resolvedDescription,
    activePath,
    canonicalHref,
    langMeta.ogLocale,
    inArabicRoute,
    effectiveNoindex,
    resolvedSchema,
    resolvedFaqSchema,
    hreflangs,
  ]);

  return null;
};
