import React from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import type { SeoHeadCollector, SeoHeadSnapshot } from './components/SeoMeta';
import {
  ALL_LANGUAGE_CODES,
  getEnabledLanguageCodes,
  isLanguageEnabled,
  type AllLanguageCode,
} from './lib/i18nConfig';
import {
  BASE_CANONICAL_ROUTES,
  BASE_NOINDEX_ROUTES,
  buildFullLocalizedPath,
} from './lib/localizedSlugs';
import { getPathLanguage, stripLocalePrefix } from './lib/router';
import { registerLocaleSync, registerLocalePagesSync } from './lib/i18n';
import { arTranslations } from './lib/locales/ar';
import { esTranslations } from './lib/locales/es';
import { ptTranslations } from './lib/locales/pt';
import { idTranslations } from './lib/locales/id';
import { deTranslations } from './lib/locales/de';
import { hiTranslations } from './lib/locales/hi';
import { frTranslations } from './lib/locales/fr';
import { ruTranslations } from './lib/locales/ru';
import { trTranslations } from './lib/locales/tr';
import { esPages } from './lib/locales/pages/es';
import { ptPages } from './lib/locales/pages/pt';
import { idPages } from './lib/locales/pages/id';
import { dePages } from './lib/locales/pages/de';
import { hiPages } from './lib/locales/pages/hi';
export { SITE_COUNTS } from './lib/siteCounts';

registerLocaleSync('ar', arTranslations);
registerLocaleSync('es', esTranslations);
registerLocaleSync('pt', ptTranslations);
registerLocaleSync('id', idTranslations);
registerLocaleSync('de', deTranslations);
registerLocaleSync('hi', hiTranslations);
registerLocaleSync('fr', frTranslations);
registerLocaleSync('ru', ruTranslations);
registerLocaleSync('tr', trTranslations);
registerLocalePagesSync('es', esPages);
registerLocalePagesSync('pt', ptPages);
registerLocalePagesSync('id', idPages);
registerLocalePagesSync('de', dePages);
registerLocalePagesSync('hi', hiPages);

import { HomePage } from './pages/HomePage';
import { AllToolsPage } from './pages/AllToolsPage';
import { MergePdfPage } from './pages/MergePdfPage';
import { SplitPdfPage } from './pages/SplitPdfPage';
import { ExtractPdfPagesPage } from './pages/ExtractPdfPagesPage';
import { CropPdfPage } from './pages/CropPdfPage';
import { CompressPdfPage } from './pages/CompressPdfPage';
import { ImagesToPdfPage } from './pages/ImagesToPdfPage';
import { PdfToImagesPage } from './pages/PdfToImagesPage';
import { RotatePdfPage } from './pages/RotatePdfPage';
import { DeletePdfPagesPage } from './pages/DeletePdfPagesPage';
import { ReorderPdfPagesPage } from './pages/ReorderPdfPagesPage';
import { AddPageNumbersPage } from './pages/AddPageNumbersPage';
import { HeaderFooterPdfPage } from './pages/HeaderFooterPdfPage';
import { FillPdfFormPage } from './pages/FillPdfFormPage';
import { ComparePdfsPage } from './pages/ComparePdfsPage';
import { RepairPdfPage } from './pages/RepairPdfPage';
import { MarkdownToPdfPage } from './pages/MarkdownToPdfPage';
import { EditPdfPage } from './pages/EditPdfPage';
import { WatermarkPdfPage } from './pages/WatermarkPdfPage';
import { OcrPdfPage } from './pages/OcrPdfPage';
import { EditPdfMetadataPage } from './pages/EditPdfMetadataPage';
import { UnlockPdfPage } from './pages/UnlockPdfPage';
import { ProtectPdfPage } from './pages/ProtectPdfPage';
import { SignPdfPage } from './pages/SignPdfPage';
import { VerifyPrivacyPage } from './pages/VerifyPrivacyPage';
import { PrivacyArchitecturePage } from './pages/PrivacyArchitecturePage';
import { CompareCompetitorPage } from './pages/CompareCompetitorPage';
import { BankingFinanceHubPage } from './pages/BankingFinanceHubPage';
import { UsBanksIndexPage } from './pages/UsBanksIndexPage';
import { FinancialTemplatesPage } from './pages/FinancialTemplatesPage';
import { FinancialFormFillerPage } from './pages/FinancialFormFillerPage';
import { FinancialPrivacyRedactionPage } from './pages/FinancialPrivacyRedactionPage';
import { RedactPdfPage } from './pages/RedactPdfPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { TermsPage } from './pages/TermsPage';
import { DmcaPage } from './pages/DmcaPage';
import { LicensesPage } from './pages/LicensesPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { LandingConverterPage } from './pages/LandingConverterPage';
import { GuidesIndexPage } from './pages/GuidesIndexPage';
import { GuideArticlePage } from './pages/GuideArticlePage';
import {
  ALL_GUIDES,
  PENDING_GUIDES,
  PUBLISHED_GUIDES,
  getGuidesBuildReport,
} from './lib/guidesCatalog';

export { ALL_GUIDES, getGuidesBuildReport, BASE_CANONICAL_ROUTES };

export const ENABLED_LANGUAGE_CODES: AllLanguageCode[] = getEnabledLanguageCodes();
export const DISABLED_LANGUAGE_CODES: AllLanguageCode[] = ALL_LANGUAGE_CODES.filter(
  (lang) => !ENABLED_LANGUAGE_CODES.includes(lang)
);

const GUIDE_INDEX_AND_PUBLISHED_ROUTES: string[] =
  PUBLISHED_GUIDES.length > 0
    ? ['/guides', ...PUBLISHED_GUIDES.map((g) => `/guides/${g.slug}`)]
    : [];

const GUIDE_PENDING_ROUTES: string[] = [
  ...(PUBLISHED_GUIDES.length === 0 ? ['/guides'] : []),
  ...PENDING_GUIDES.map((g) => `/guides/${g.slug}`),
];

const EN_AR_ENABLED_LANGS: AllLanguageCode[] = ENABLED_LANGUAGE_CODES.filter(
  (lang): lang is 'en' | 'ar' => lang === 'en' || lang === 'ar'
);

export const BASE_PRERENDER_ROUTES: string[] = [
  ...BASE_CANONICAL_ROUTES,
  ...GUIDE_INDEX_AND_PUBLISHED_ROUTES,
];

export const CANONICAL_PRERENDER_ROUTES: string[] = [
  ...ENABLED_LANGUAGE_CODES.flatMap((lang) =>
    BASE_CANONICAL_ROUTES.map((route) => buildFullLocalizedPath(route, lang))
  ),
  ...EN_AR_ENABLED_LANGS.flatMap((lang) =>
    GUIDE_INDEX_AND_PUBLISHED_ROUTES.map((route) =>
      lang === 'ar' ? `/ar${route}` : route
    )
  ),
];

export const NOINDEX_PRERENDER_ROUTES: string[] = [
  ...ENABLED_LANGUAGE_CODES.flatMap((lang) =>
    BASE_NOINDEX_ROUTES.map((route) => buildFullLocalizedPath(route, lang))
  ),
  ...EN_AR_ENABLED_LANGS.flatMap((lang) =>
    GUIDE_PENDING_ROUTES.map((route) => (lang === 'ar' ? `/ar${route}` : route))
  ),
];

export function getSitemapRoutesByLang(): Record<string, { canonicalBase: string; localizedPath: string }[]> {
  const byLang: Record<string, { canonicalBase: string; localizedPath: string }[]> = {};
  for (const lang of ENABLED_LANGUAGE_CODES) {
    const baseEntries = BASE_CANONICAL_ROUTES.map((baseRoute) => ({
      canonicalBase: baseRoute,
      localizedPath: buildFullLocalizedPath(baseRoute, lang),
    }));
    if (lang === 'en' || lang === 'ar') {
      const guideEntries = GUIDE_INDEX_AND_PUBLISHED_ROUTES.map((baseRoute) => ({
        canonicalBase: baseRoute,
        localizedPath: lang === 'ar' ? `/ar${baseRoute}` : baseRoute,
      }));
      byLang[lang] = [...baseEntries, ...guideEntries];
    } else {
      byLang[lang] = baseEntries;
    }
  }
  return byLang;
}

function getServerPageElement(routePath: string): React.ReactNode {
  const pathLang = getPathLanguage(routePath);
  if (!isLanguageEnabled(pathLang)) {
    return <NotFoundPage />;
  }
  const normalizedPath = stripLocalePrefix(routePath);
  if (normalizedPath === '/guides' || normalizedPath.startsWith('/guides/')) {
    if (pathLang !== 'en' && pathLang !== 'ar') {
      return <NotFoundPage />;
    }
    if (normalizedPath === '/guides') {
      return <GuidesIndexPage />;
    }
    const slug = normalizedPath.slice('/guides/'.length).replace(/\/+$/, '');
    if (!slug || slug.includes('/')) {
      return <NotFoundPage />;
    }
    return <GuideArticlePage slug={slug} />;
  }
  switch (normalizedPath) {
    case '/':
      return <HomePage />;
    case '/tools':
      return <AllToolsPage />;
    case '/merge-pdf':
      return <MergePdfPage />;
    case '/split-pdf':
      return <SplitPdfPage />;
    case '/extract-pdf-pages':
      return <ExtractPdfPagesPage />;
    case '/crop-pdf':
      return <CropPdfPage />;
    case '/compress-pdf':
      return <CompressPdfPage />;
    case '/images-to-pdf':
      return <ImagesToPdfPage />;
    case '/pdf-to-images':
      return <PdfToImagesPage />;
    case '/jpg-to-pdf':
      return <LandingConverterPage converterId="jpg-to-pdf" />;
    case '/png-to-pdf':
      return <LandingConverterPage converterId="png-to-pdf" />;
    case '/image-to-pdf':
      return <LandingConverterPage converterId="image-to-pdf" />;
    case '/pdf-to-jpg':
      return <LandingConverterPage converterId="pdf-to-jpg" />;
    case '/pdf-to-png':
      return <LandingConverterPage converterId="pdf-to-png" />;
    case '/rotate-pdf':
      return <RotatePdfPage />;
    case '/delete-pdf-pages':
      return <DeletePdfPagesPage />;
    case '/reorder-pdf-pages':
      return <ReorderPdfPagesPage />;
    case '/add-page-numbers':
      return <AddPageNumbersPage />;
    case '/header-footer-pdf':
      return <HeaderFooterPdfPage />;
    case '/fill-pdf-form':
      return <FillPdfFormPage />;
    case '/compare-pdfs':
      return <ComparePdfsPage />;
    case '/repair-pdf':
      return <RepairPdfPage />;
    case '/markdown-to-pdf':
      return <MarkdownToPdfPage />;
    case '/edit-pdf':
      return <EditPdfPage />;
    case '/watermark-pdf':
      return <WatermarkPdfPage />;
    case '/ocr-pdf':
      return <OcrPdfPage />;
    case '/edit-pdf-metadata':
      return <EditPdfMetadataPage />;
    case '/unlock-pdf':
      return <UnlockPdfPage />;
    case '/protect-pdf':
      return <ProtectPdfPage />;
    case '/sign-pdf':
      return <SignPdfPage />;
    case '/verify':
      return <VerifyPrivacyPage />;
    case '/how-we-protect-privacy':
      return <PrivacyArchitecturePage />;
    case '/compare/pdfquick-vs-ilovepdf':
      return <CompareCompetitorPage comparisonId="pdfquick-vs-ilovepdf" />;
    case '/compare/pdfquick-vs-smallpdf':
      return <CompareCompetitorPage comparisonId="pdfquick-vs-smallpdf" />;
    case '/compare/pdfquick-vs-pdf24':
      return <CompareCompetitorPage comparisonId="pdfquick-vs-pdf24" />;
    case '/banking-finance':
      return <BankingFinanceHubPage />;
    case '/banking/us-banks':
      return <UsBanksIndexPage />;
    case '/banking/financial-templates':
      return <FinancialTemplatesPage />;
    case '/banking/financial-pdf-form-filler':
      return <FinancialFormFillerPage />;
    case '/banking/financial-document-privacy':
      return <FinancialPrivacyRedactionPage />;
    case '/redact-pdf':
      return <RedactPdfPage />;
    case '/about':
      return <AboutPage />;
    case '/contact':
      return <ContactPage />;
    case '/privacy':
      return <PrivacyPage />;
    case '/terms':
      return <TermsPage />;
    case '/dmca':
      return <DmcaPage />;
    case '/licenses':
      return <LicensesPage />;
    default:
      return <NotFoundPage />;
  }
}

export function renderRouteToHtml(routePath: string): {
  appHtml: string;
  head: SeoHeadSnapshot;
} {
  const collector: SeoHeadCollector = { snapshot: null };
  const pageElement = getServerPageElement(routePath);

  const appHtml = renderToString(
    <App ssrPath={routePath} ssrPageElement={pageElement} seoCollector={collector} />
  );

  if (!collector.snapshot) {
    throw new Error(`No <SeoMeta> rendered for route: ${routePath}`);
  }

  return {
    appHtml,
    head: collector.snapshot,
  };
}
