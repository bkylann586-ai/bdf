import React, { Suspense, lazy, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ErrorBoundary } from './components/ErrorBoundary';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SwUpdatePrompt } from './components/SwUpdatePrompt';
import { ConsentBanner } from './components/ConsentBanner';
import { AdPlaceholder } from './components/AdPlaceholder';
import { SsrRouterProvider, getPathLanguage, stripLocalePrefix, toLocalizedPath, usePathname } from './lib/router';
import { SeoCollectorProvider, SeoHeadCollector } from './components/SeoMeta';
import { LanguageProvider, useTranslation } from './lib/i18n';
import { isLanguageEnabled } from './lib/i18nConfig';
import { trackPageView } from './lib/analytics';
import { GlobalDropProvider } from './lib/globalDrop';
import { PerformanceMonitorProvider, usePerformanceMonitor } from './lib/performanceMonitor';
import { getSavedConsentState, initConsentDefaults, type ConsentState } from './lib/consent';
import {
  isAdEligibleRoute,
  syncAdSenseAndCmpForRoute,
} from './lib/ads/adsense';

// Lazy-loaded page chunk loaders (shared with preloadRouteComponent for zero-flash hydration)
const routeLoaders = {
  '/': () => import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
  '/home': () => import('./pages/HomePage').then((m) => ({ default: m.HomePage })),
  '/tools': () => import('./pages/AllToolsPage').then((m) => ({ default: m.AllToolsPage })),
  '/about': () => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })),
  '/contact': () => import('./pages/ContactPage').then((m) => ({ default: m.ContactPage })),
  '/privacy': () => import('./pages/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
  '/terms': () => import('./pages/TermsPage').then((m) => ({ default: m.TermsPage })),
  '/dmca': () => import('./pages/DmcaPage').then((m) => ({ default: m.DmcaPage })),
  '/licenses': () => import('./pages/LicensesPage').then((m) => ({ default: m.LicensesPage })),
  '/merge-pdf': () => import('./pages/MergePdfPage').then((m) => ({ default: m.MergePdfPage })),
  '/split-pdf': () => import('./pages/SplitPdfPage').then((m) => ({ default: m.SplitPdfPage })),
  '/extract-pdf-pages': () =>
    import('./pages/ExtractPdfPagesPage').then((m) => ({ default: m.ExtractPdfPagesPage })),
  '/crop-pdf': () =>
    import('./pages/CropPdfPage').then((m) => ({ default: m.CropPdfPage })),
  '/compress-pdf': () => import('./pages/CompressPdfPage').then((m) => ({ default: m.CompressPdfPage })),
  '/images-to-pdf': () => import('./pages/ImagesToPdfPage').then((m) => ({ default: m.ImagesToPdfPage })),
  '/pdf-to-images': () => import('./pages/PdfToImagesPage').then((m) => ({ default: m.PdfToImagesPage })),
  '/rotate-pdf': () => import('./pages/RotatePdfPage').then((m) => ({ default: m.RotatePdfPage })),
  '/delete-pdf-pages': () =>
    import('./pages/DeletePdfPagesPage').then((m) => ({ default: m.DeletePdfPagesPage })),
  '/reorder-pdf-pages': () =>
    import('./pages/ReorderPdfPagesPage').then((m) => ({ default: m.ReorderPdfPagesPage })),
  '/add-page-numbers': () =>
    import('./pages/AddPageNumbersPage').then((m) => ({ default: m.AddPageNumbersPage })),
  '/header-footer-pdf': () =>
    import('./pages/HeaderFooterPdfPage').then((m) => ({ default: m.HeaderFooterPdfPage })),
  '/fill-pdf-form': () =>
    import('./pages/FillPdfFormPage').then((m) => ({ default: m.FillPdfFormPage })),
  '/compare-pdfs': () =>
    import('./pages/ComparePdfsPage').then((m) => ({ default: m.ComparePdfsPage })),
  '/repair-pdf': () =>
    import('./pages/RepairPdfPage').then((m) => ({ default: m.RepairPdfPage })),
  '/markdown-to-pdf': () =>
    import('./pages/MarkdownToPdfPage').then((m) => ({ default: m.MarkdownToPdfPage })),
  '/edit-pdf': () =>
    import('./pages/EditPdfPage').then((m) => ({ default: m.EditPdfPage })),
  '/watermark-pdf': () =>
    import('./pages/WatermarkPdfPage').then((m) => ({ default: m.WatermarkPdfPage })),
  '/ocr-pdf': () => import('./pages/OcrPdfPage').then((m) => ({ default: m.OcrPdfPage })),
  '/edit-pdf-metadata': () =>
    import('./pages/EditPdfMetadataPage').then((m) => ({ default: m.EditPdfMetadataPage })),
  '/unlock-pdf': () => import('./pages/UnlockPdfPage').then((m) => ({ default: m.UnlockPdfPage })),
  '/protect-pdf': () => import('./pages/ProtectPdfPage').then((m) => ({ default: m.ProtectPdfPage })),
  '/sign-pdf': () => import('./pages/SignPdfPage').then((m) => ({ default: m.SignPdfPage })),
  '/verify': () => import('./pages/VerifyPrivacyPage').then((m) => ({ default: m.VerifyPrivacyPage })),
  '/how-we-protect-privacy': () =>
    import('./pages/PrivacyArchitecturePage').then((m) => ({ default: m.PrivacyArchitecturePage })),
  '/compare/pdfquick-vs-ilovepdf': () =>
    import('./pages/CompareCompetitorPage').then((m) => ({ default: m.CompareCompetitorPage })),
  '/compare/pdfquick-vs-smallpdf': () =>
    import('./pages/CompareCompetitorPage').then((m) => ({ default: m.CompareCompetitorPage })),
  '/compare/pdfquick-vs-pdf24': () =>
    import('./pages/CompareCompetitorPage').then((m) => ({ default: m.CompareCompetitorPage })),
  '/banking-finance': () =>
    import('./pages/BankingFinanceHubPage').then((m) => ({ default: m.BankingFinanceHubPage })),
  '/banking/us-banks': () =>
    import('./pages/UsBanksIndexPage').then((m) => ({ default: m.UsBanksIndexPage })),
  '/banking/financial-templates': () =>
    import('./pages/FinancialTemplatesPage').then((m) => ({ default: m.FinancialTemplatesPage })),
  '/banking/financial-pdf-form-filler': () =>
    import('./pages/FinancialFormFillerPage').then((m) => ({
      default: m.FinancialFormFillerPage,
    })),
  '/banking/financial-document-privacy': () =>
    import('./pages/FinancialPrivacyRedactionPage').then((m) => ({
      default: m.FinancialPrivacyRedactionPage,
    })),
  '/redact-pdf': () =>
    import('./pages/RedactPdfPage').then((m) => ({
      default: m.RedactPdfPage,
    })),
  '/jpg-to-pdf': () =>
    import('./pages/LandingConverterPage').then((m) => ({ default: m.LandingConverterPage })),
  '/png-to-pdf': () =>
    import('./pages/LandingConverterPage').then((m) => ({ default: m.LandingConverterPage })),
  '/image-to-pdf': () =>
    import('./pages/LandingConverterPage').then((m) => ({ default: m.LandingConverterPage })),
  '/pdf-to-jpg': () =>
    import('./pages/LandingConverterPage').then((m) => ({ default: m.LandingConverterPage })),
  '/pdf-to-png': () =>
    import('./pages/LandingConverterPage').then((m) => ({ default: m.LandingConverterPage })),
  '/guides': () =>
    import('./pages/GuidesIndexPage').then((m) => ({ default: m.GuidesIndexPage })),
  '/guides/:slug': () =>
    import('./pages/GuideArticlePage').then((m) => ({ default: m.GuideArticlePage })),
} as const;

type LoadedPageComponent = React.ComponentType<any>;
const preloadedComponents: Partial<Record<keyof typeof routeLoaders, LoadedPageComponent>> = {};

export async function preloadRouteComponent(path: string): Promise<void> {
  const stripped = stripLocalePrefix(path);
  const key = (stripped.startsWith('/guides/') ? '/guides/:slug' : stripped) as keyof typeof routeLoaders;
  const loader = routeLoaders[key];
  if (loader) {
    const mod = await loader();
    preloadedComponents[key] = mod.default;
  }
}

// Lazy-loaded pages (code-split to reduce initial bundle size)
const HomePage = lazy(routeLoaders['/']);
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage }))
);
const AllToolsPage = lazy(routeLoaders['/tools']);
const AboutPage = lazy(routeLoaders['/about']);
const ContactPage = lazy(routeLoaders['/contact']);
const PrivacyPage = lazy(routeLoaders['/privacy']);
const TermsPage = lazy(routeLoaders['/terms']);
const DmcaPage = lazy(routeLoaders['/dmca']);
const LicensesPage = lazy(routeLoaders['/licenses']);
const MergePdfPage = lazy(routeLoaders['/merge-pdf']);
const SplitPdfPage = lazy(routeLoaders['/split-pdf']);
const ExtractPdfPagesPage = lazy(routeLoaders['/extract-pdf-pages']);
const CropPdfPage = lazy(routeLoaders['/crop-pdf']);
const CompressPdfPage = lazy(routeLoaders['/compress-pdf']);
const ImagesToPdfPage = lazy(routeLoaders['/images-to-pdf']);
const PdfToImagesPage = lazy(routeLoaders['/pdf-to-images']);
const RotatePdfPage = lazy(routeLoaders['/rotate-pdf']);
const DeletePdfPagesPage = lazy(routeLoaders['/delete-pdf-pages']);
const ReorderPdfPagesPage = lazy(routeLoaders['/reorder-pdf-pages']);
const AddPageNumbersPage = lazy(routeLoaders['/add-page-numbers']);
const HeaderFooterPdfPage = lazy(routeLoaders['/header-footer-pdf']);
const FillPdfFormPage = lazy(routeLoaders['/fill-pdf-form']);
const ComparePdfsPage = lazy(routeLoaders['/compare-pdfs']);
const RepairPdfPage = lazy(routeLoaders['/repair-pdf']);
const MarkdownToPdfPage = lazy(routeLoaders['/markdown-to-pdf']);
const EditPdfPage = lazy(routeLoaders['/edit-pdf']);
const WatermarkPdfPage = lazy(routeLoaders['/watermark-pdf']);
const OcrPdfPage = lazy(routeLoaders['/ocr-pdf']);
const EditPdfMetadataPage = lazy(routeLoaders['/edit-pdf-metadata']);
const UnlockPdfPage = lazy(routeLoaders['/unlock-pdf']);
const ProtectPdfPage = lazy(routeLoaders['/protect-pdf']);
const SignPdfPage = lazy(routeLoaders['/sign-pdf']);
const VerifyPrivacyPage = lazy(routeLoaders['/verify']);
const PrivacyArchitecturePage = lazy(routeLoaders['/how-we-protect-privacy']);
const CompareCompetitorPage = lazy(routeLoaders['/compare/pdfquick-vs-ilovepdf']);
const BankingFinanceHubPage = lazy(routeLoaders['/banking-finance']);
const UsBanksIndexPage = lazy(routeLoaders['/banking/us-banks']);
const FinancialTemplatesPage = lazy(routeLoaders['/banking/financial-templates']);
const FinancialFormFillerPage = lazy(routeLoaders['/banking/financial-pdf-form-filler']);
const FinancialPrivacyRedactionPage = lazy(routeLoaders['/banking/financial-document-privacy']);
const RedactPdfPage = lazy(routeLoaders['/redact-pdf']);
const LandingConverterPage = lazy(routeLoaders['/jpg-to-pdf']);
const GuidesIndexPage = lazy(routeLoaders['/guides']);
const GuideArticlePage = lazy(routeLoaders['/guides/:slug']);

const LOADING_TOOL_LABEL: Record<string, string> = {
  en: 'Loading PDF tool...',
  ar: 'جارٍ تحميل الأداة...',
  es: 'Cargando herramienta PDF...',
  pt: 'Carregando ferramenta PDF...',
  id: 'Memuat alat PDF...',
  de: 'PDF-Werkzeug wird geladen...',
  hi: 'PDF टूल लोड हो रहा है...',
  fr: 'Chargement de l’outil PDF...',
  ru: 'Загрузка PDF-инструмента...',
  tr: 'PDF aracı yükleniyor...',
};

const ToolPageFallback: React.FC = () => {
  const { language } = useTranslation();
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex-1 flex flex-col items-center justify-center py-24 px-4 bg-[#F8FAFC]"
    >
      <Loader2 className="w-8 h-8 text-[#2563EB] animate-spin mb-3" />
      <p className="text-sm font-medium text-[#64748B]">
        {LOADING_TOOL_LABEL[language] || LOADING_TOOL_LABEL.en}
      </p>
    </div>
  );
};

interface AppContentProps {
  ssrPageElement?: React.ReactNode;
}

function AppContent({ ssrPageElement }: AppContentProps) {
  const currentPath = usePathname();
  const { resetRun } = usePerformanceMonitor();

  useEffect(() => {
    initConsentDefaults();
  }, []);

  useEffect(() => {
    // Canonicalize /home -> / and legacy bank detail pages across locales
    const stripped = stripLocalePrefix(currentPath);
    const pathLang = getPathLanguage(currentPath);
    if (typeof window !== 'undefined') {
      if (stripped === '/home') {
        window.history.replaceState(null, '', toLocalizedPath('/', pathLang));
      } else if (
        /^\/banking\/us-banks\/(chase|bank-of-america|wells-fargo|citi|us-bank)$/.test(stripped)
      ) {
        window.history.replaceState(null, '', toLocalizedPath('/banking/us-banks', pathLang));
      }
    }
    trackPageView(currentPath);
    resetRun();
    syncAdSenseAndCmpForRoute(currentPath, getSavedConsentState());
  }, [currentPath, resetRun]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleConsentUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<ConsentState>).detail || getSavedConsentState();
      syncAdSenseAndCmpForRoute(currentPath, detail);
    };
    window.addEventListener('pdfquick:consent-updated', handleConsentUpdate);
    return () => {
      window.removeEventListener('pdfquick:consent-updated', handleConsentUpdate);
    };
  }, [currentPath]);

  const renderCurrentPage = () => {
    if (ssrPageElement) {
      return ssrPageElement;
    }

    const pathLang = getPathLanguage(currentPath);
    if (!isLanguageEnabled(pathLang)) {
      return <NotFoundPage />;
    }

    const baseRoutePath = stripLocalePrefix(currentPath);
    if ((baseRoutePath === '/guides' || baseRoutePath.startsWith('/guides/')) && pathLang !== 'en' && pathLang !== 'ar') {
      return <NotFoundPage />;
    }

    if (baseRoutePath === '/guides') {
      const PreloadedGuides = preloadedComponents['/guides'];
      return PreloadedGuides ? <PreloadedGuides /> : <GuidesIndexPage />;
    }

    if (baseRoutePath.startsWith('/guides/')) {
      const slug = baseRoutePath.slice('/guides/'.length).replace(/\/+$/, '');
      if (!slug || slug.includes('/')) {
        return <NotFoundPage />;
      }
      const PreloadedArticle = preloadedComponents['/guides/:slug'];
      return PreloadedArticle ? <PreloadedArticle slug={slug} /> : <GuideArticlePage slug={slug} />;
    }

    const normalized = baseRoutePath as keyof typeof routeLoaders;
    const PreloadedPage = preloadedComponents[normalized];
    if (PreloadedPage) {
      if (
        normalized === '/compare/pdfquick-vs-ilovepdf' ||
        normalized === '/compare/pdfquick-vs-smallpdf' ||
        normalized === '/compare/pdfquick-vs-pdf24'
      ) {
        return <PreloadedPage comparisonId={normalized.replace('/compare/', '')} />;
      }
      if (
        normalized === '/jpg-to-pdf' ||
        normalized === '/png-to-pdf' ||
        normalized === '/image-to-pdf' ||
        normalized === '/pdf-to-jpg' ||
        normalized === '/pdf-to-png'
      ) {
        return <PreloadedPage converterId={normalized.slice(1)} />;
      }
      return <PreloadedPage />;
    }

    switch (baseRoutePath) {
      case '/':
      case '/home':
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
      case '/banking/us-banks/chase':
      case '/banking/us-banks/bank-of-america':
      case '/banking/us-banks/wells-fargo':
      case '/banking/us-banks/citi':
      case '/banking/us-banks/us-bank':
        return <UsBanksIndexPage />;
      case '/banking/financial-templates':
        return <FinancialTemplatesPage />;
      case '/banking/financial-pdf-form-filler':
        return <FinancialFormFillerPage />;
      case '/banking/financial-document-privacy':
        return <FinancialPrivacyRedactionPage />;
      case '/redact-pdf':
        return <RedactPdfPage />;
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
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--pq-bg)] text-[var(--pq-text)] font-sans selection:bg-blue-100 selection:text-blue-900 dark:selection:bg-blue-900 dark:selection:text-blue-100">
      <Header currentPath={currentPath} />
      <main className="flex-1 flex flex-col">
        <ErrorBoundary resetKey={currentPath}>
          <Suspense fallback={<ToolPageFallback />}>
            {renderCurrentPage()}
          </Suspense>
        </ErrorBoundary>
      </main>
      {isAdEligibleRoute(currentPath) && (
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <AdPlaceholder placement="pre-footer" className="my-6" />
        </div>
      )}
      <Footer />
      <OfflineIndicator />
      <SwUpdatePrompt />
      <ConsentBanner />
    </div>
  );
}

export interface AppProps {
  ssrPath?: string;
  ssrPageElement?: React.ReactNode;
  seoCollector?: SeoHeadCollector;
}

export default function App({ ssrPath, ssrPageElement, seoCollector }: AppProps = {}) {
  const tree = (
    <LanguageProvider>
      <GlobalDropProvider>
        <PerformanceMonitorProvider>
          <ErrorBoundary>
            <AppContent ssrPageElement={ssrPageElement} />
          </ErrorBoundary>
        </PerformanceMonitorProvider>
      </GlobalDropProvider>
    </LanguageProvider>
  );

  const wrappedWithSeo = seoCollector ? (
    <SeoCollectorProvider collector={seoCollector}>{tree}</SeoCollectorProvider>
  ) : (
    tree
  );

  return ssrPath ? (
    <SsrRouterProvider path={ssrPath}>{wrappedWithSeo}</SsrRouterProvider>
  ) : (
    wrappedWithSeo
  );
}
