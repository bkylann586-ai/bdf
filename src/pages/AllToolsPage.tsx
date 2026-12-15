import React, { useState } from 'react';
import {
  ArrowRight,
  ShieldCheck,
  Search,
  X,
  Landmark,
  CheckCircle2,
} from 'lucide-react';
import { TOOLS, searchTools } from '../lib/toolsCatalog';
import { LANDING_CONVERTER_LINKS } from '../lib/landingConvertersMeta';
import { searchBankingServices } from '../lib/bankingCatalog';
import { SITE_COUNTS } from '../lib/siteCounts';
import { BankingServiceMeta, ToolCategory, ToolMeta } from '../types';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdPlaceholder } from '../components/AdPlaceholder';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { Link } from '../components/Link';
import {
  EmptySearchIllustration,
  ToolIcon,
  getToolAccentTone,
  ToolAccentTone,
} from '../components/illustrations/PdfIllustrations';
import { useTranslation, useLocalizedPages, getLocalizedToolMeta } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { toLocalizedPath } from '../lib/router';

const TONE_ACCENTS: Record<ToolAccentTone, { borderHover: string; linkText: string; stripe: string }> = {
  blue: { borderHover: 'hover:border-[#2563EB]', linkText: 'text-[#2563EB]', stripe: 'bg-[#2563EB]' },
  purple: { borderHover: 'hover:border-[#7C3AED]', linkText: 'text-[#7C3AED]', stripe: 'bg-[#7C3AED]' },
  emerald: { borderHover: 'hover:border-[#10B981]', linkText: 'text-[#047857]', stripe: 'bg-[#10B981]' },
  amber: { borderHover: 'hover:border-[#F59E0B]', linkText: 'text-[#B45309]', stripe: 'bg-[#F59E0B]' },
};

type ToolCardItem = Omit<ToolMeta, 'id'> & { id: string };

export const AllToolsPage: React.FC = () => {
  const { t, language } = useTranslation();
  const localizedPages = useLocalizedPages();
  const at = localizedPages?.allTools;
  const isAr = language === 'ar';
  const langMeta = getLanguageMeta(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all' | 'financial' | 'banking'>('all');

  const financialWorkflowTools: ToolCardItem[] = [
    {
      id: 'financial-pdf-form-filler',
      name: t('banking.formFillerTitle'),
      shortDescription: t('banking.formFillerDesc'),
      tagline: t('banking.formFillerDesc'),
      iconName: 'FormFiller',
      path: '/banking/financial-pdf-form-filler',
      category: 'edit',
      acceptTypes: 'US Letter / ISO A4 PDF Output',
      supportsMultiple: false,
      metaTitle: 'Financial PDF Form Filler – PDFQuick',
      metaDescription: t('banking.formFillerDesc'),
      schemaType: 'WebApplication',
      keywords: [
        'form filler',
        'financial pdf form filler',
        'personal financial',
        'income and expense',
        'monthly budget',
        'business financial',
        'beneficiary',
        'worksheet',
        'us letter',
        'a4',
      ],
    },
    {
      id: 'financial-document-privacy',
      name: t('banking.privacyTitle'),
      shortDescription: t('banking.privacyDesc'),
      tagline: t('banking.privacyDesc'),
      iconName: 'PrivacyRedact',
      path: '/redact-pdf',
      category: 'edit',
      acceptTypes: 'application/pdf,.pdf',
      supportsMultiple: false,
      metaTitle: 'Secure Redaction (pages are flattened to images) – PDFQuick',
      metaDescription: t('banking.privacyDesc'),
      schemaType: 'WebApplication',
      keywords: [
        'privacy redaction',
        'financial document privacy',
        'redact pdf',
        'true redaction',
        'scrub metadata',
        'xmp',
        'account number',
        'ssn',
      ],
    },
  ];

  const filteredTools =
    activeCategory === 'banking' || activeCategory === 'financial'
      ? []
      : searchTools(searchQuery, activeCategory);
  const organizeTools = filteredTools.filter((item) => item.category === 'organize');
  const optimizeTools = filteredTools.filter((item) => item.category === 'optimize');
  const convertTools = filteredTools.filter((item) => item.category === 'convert');
  const editTools = filteredTools.filter((item) => item.category === 'edit');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredLandingConverters: ToolCardItem[] =
    activeCategory === 'all' || activeCategory === 'convert'
      ? LANDING_CONVERTER_LINKS.filter((entry) => {
          if (!normalizedQuery) return true;
          const localizedMeta = getLocalizedToolMeta(entry.tool, t);
          const haystack = [
            entry.tool.name,
            entry.tool.shortDescription,
            entry.arMeta.name,
            entry.arMeta.shortDescription,
            localizedMeta.name,
            localizedMeta.shortDescription,
            ...entry.tool.keywords,
          ]
            .join(' ')
            .toLowerCase();
          return normalizedQuery.split(/\s+/).every((term) => haystack.includes(term));
        }).map((entry) => {
          const localizedMeta = getLocalizedToolMeta(entry.tool, t);
          return {
            ...entry.tool,
            name: isAr ? entry.arMeta.name : at ? localizedMeta.name : entry.tool.name,
            shortDescription: isAr
              ? entry.arMeta.shortDescription
              : at
                ? localizedMeta.shortDescription
                : entry.tool.shortDescription,
            tagline: isAr ? entry.arMeta.tagline : at ? localizedMeta.tagline : entry.tool.tagline,
          };
        })
      : [];
  const filteredFinancialWorkflows =
    activeCategory === 'all' || activeCategory === 'financial'
      ? financialWorkflowTools.filter((item) => {
          if (!normalizedQuery) return true;
          const haystack = [item.name, item.shortDescription, ...item.keywords]
            .join(' ')
            .toLowerCase();
          return normalizedQuery.split(/\s+/).every((term) => haystack.includes(term));
        })
      : [];

  const matchedBankingServices: BankingServiceMeta[] =
    activeCategory === 'banking'
      ? searchBankingServices(searchQuery)
      : activeCategory === 'all' && normalizedQuery.length > 0
        ? searchBankingServices(searchQuery).filter(
            (svc) =>
              svc.id !== 'financial-pdf-form-filler' &&
              svc.id !== 'financial-document-privacy'
          )
        : [];

  const categories: { id: ToolCategory | 'all' | 'financial' | 'banking'; label: string; count?: number }[] = [
    { id: 'all', label: t('tools.cat.all'), count: SITE_COUNTS.totalTools },
    {
      id: 'organize',
      label: t('tools.cat.organize'),
      count: TOOLS.filter((i) => i.category === 'organize').length,
    },
    {
      id: 'edit',
      label: t('tools.cat.edit'),
      count: TOOLS.filter((i) => i.category === 'edit').length,
    },
    {
      id: 'optimize',
      label: t('tools.cat.optimize'),
      count: TOOLS.filter((i) => i.category === 'optimize').length,
    },
    {
      id: 'convert',
      label: t('tools.cat.convert'),
      count: TOOLS.filter((i) => i.category === 'convert').length,
    },
    {
      id: 'financial',
      label: t('tools.cat.financial'),
      count: SITE_COUNTS.financialWorkflows,
    },
    { id: 'banking', label: t('tools.cat.bankingTab') },
  ];

  const renderCategorySection = (title: string, items: ToolCardItem[], accentColor: string) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-12">
        <div className="border-b border-[#E2E8F0] pb-2.5 mb-6 flex items-center justify-between">
          <h2 className={`font-bold uppercase tracking-wider text-xs ${accentColor}`}>
            {title}
          </h2>
          <span className="text-xs font-mono tabular-nums text-[#64748B]">{items.length}</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((tool) => {
            const localized = getLocalizedToolMeta(tool as ToolMeta, t);
            const tone = getToolAccentTone(tool.iconName);
            const accent = TONE_ACCENTS[tone];
            return (
              <Link
                key={tool.id}
                to={tool.path}
                className={`relative overflow-hidden pq-card pq-card-hover ${accent.borderHover} p-6 group flex flex-col justify-between text-start`}
              >
                <div
                  className={`absolute top-0 inset-x-0 h-1 ${accent.stripe} opacity-80 group-hover:opacity-100`}
                  aria-hidden="true"
                />
                <div>
                  <div className="flex items-center gap-3.5 mb-3 pt-1">
                    <ToolIcon name={tool.iconName} size="md" />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                        {localized.name}
                      </h3>
                      <span className="text-[11px] font-mono text-[#64748B] block truncate">
                        {tool.acceptTypes}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                    {localized.shortDescription}
                  </p>
                </div>
                <div className={`mt-4 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold ${accent.linkText}`}>
                  <span>{t('toolLayout.openTool')}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    );
  };

  const baseUrl = getProductionBaseUrl();
  const localizedToolsPath = toLocalizedPath('/tools', language);
  const localizedHomePath = toLocalizedPath('/', language);
  const pageUrl = `${baseUrl}${localizedToolsPath}`;
  const pageTitle =
    at?.pageTitle ||
    (isAr
      ? `كل أدوات PDF الـ ${SITE_COUNTS.totalTools} مجاناً – دمج وتقسيم وضغط وOCR | PDFQuick`
      : `All ${SITE_COUNTS.totalTools} Free PDF Tools – Merge, Split, OCR | PDFQuick`);
  const pageDescription =
    at?.pageDescription ||
    (isAr
      ? `استعرض جميع الأدوات الـ ${SITE_COUNTS.totalTools} المجانية في المتصفح: ${SITE_COUNTS.coreTools} أداة PDF أساسية (الدمج، التقسيم، الضغط، OCR، فتح القفل، البيانات الوصفية) ومسارا عمل ماليان.`
      : `Explore all ${SITE_COUNTS.totalTools} free client-side PDF tools: ${SITE_COUNTS.coreTools} Core PDF Tools (Merge, Split, Compress, OCR, Unlock, Metadata, Convert) plus ${SITE_COUNTS.financialWorkflows} Financial Workflows.`);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#webpage`,
        name:
          at?.seoH1 ||
          (isAr
            ? `جميع أدوات PDF الـ ${SITE_COUNTS.totalTools} – ${SITE_COUNTS.coreTools} أداة أساسية ومسارا عمل ماليان | PDFQuick`
            : `All ${SITE_COUNTS.totalTools} PDF Tools – ${SITE_COUNTS.coreTools} Core PDF Tools & ${SITE_COUNTS.financialWorkflows} Financial Workflows | PDFQuick`),
        url: pageUrl,
        inLanguage: langMeta.schemaInLanguage,
        description: pageDescription,
      },
      buildBreadcrumbSchema(
        at
          ? [
              { name: t('breadcrumbs.home'), path: localizedHomePath },
              { name: t('nav.allTools'), path: localizedToolsPath },
            ]
          : isAr
            ? [
                { name: t('breadcrumbs.home'), path: '/ar' },
                { name: t('nav.allTools'), path: '/ar/tools' },
              ]
            : [
                { name: 'Home', path: '/' },
                { name: 'All Tools', path: '/tools' },
              ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={pageTitle}
        description={pageDescription}
        path="/tools"
        schema={schema}
      />

      {/* Crisp Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs items={[{ label: t('nav.allTools') }]} />

          <div className="text-center pt-4 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] mb-3">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>{at ? at.badge : t('header.privacyBadge')}</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {at ? at.seoH1 : `${t('nav.allTools')} — PDFQuick`}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] mb-7">
              {at ? at.heroSubtitle : t('home.toolkitSubtitle')}
            </p>

            {/* Search Bar & Category Filter */}
            <div className="max-w-xl mx-auto space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('tools.searchPlaceholder')}
                  aria-label={t('tools.searchPlaceholder')}
                  className="w-full ps-10 pe-10 min-h-[44px] text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition-colors shadow-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label={t('tools.searchClear')}
                    className="p-1.5 text-[#64748B] hover:text-[#0F172A] absolute end-2 top-1/2 -translate-y-1/2 rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer tabular-nums ${
                      activeCategory === cat.id
                        ? 'bg-[#0F172A] text-white border-[#0F172A]'
                        : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB] hover:text-[#0F172A]'
                    }`}
                  >
                    {typeof cat.count === 'number' ? `${cat.label} (${cat.count})` : cat.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Concise AEO Overview Card */}
        <section className="pq-card p-5 sm:p-6 mb-8 text-start">
          <h2 className="text-sm sm:text-base font-bold text-[#0F172A] mb-1.5">
            {at
              ? at.aeoTitle
              : isAr
                ? 'أي أداة PDF مجانية تناسب مهمتك الآن؟'
                : 'Which Free Browser PDF Tool Should You Choose?'}
          </h2>
          {at ? (
            <div className="space-y-3">
              <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{at.aeoSubtitle}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
                {at.aeoCards.map((card) => (
                  <div
                    key={card.title}
                    className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
                  >
                    <div className="font-bold text-[#0F172A] mb-1">{card.title}</div>
                    <p className="text-xs text-[#475569] leading-relaxed">{card.body}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {isAr ? (
                <>
                  ينظّم PDFQuick {SITE_COUNTS.totalTools} أداة محلية ({SITE_COUNTS.coreTools} أداة أساسية + مسارا عمل ماليان): التنظيم (
                  <Link to="/merge-pdf" className="text-[#2563EB] font-semibold hover:underline">{t('nav.merge')}</Link>،{' '}
                  <Link to="/split-pdf" className="text-[#2563EB] font-semibold hover:underline">{t('nav.split')}</Link>،{' '}
                  <Link to="/rotate-pdf" className="text-[#2563EB] font-semibold hover:underline">{t('nav.rotate')}</Link>، حذف وترتيب الصفحات)، التحرير (
                  <Link to="/add-page-numbers" className="text-[#7C3AED] font-semibold hover:underline">{t('nav.pageNumbers')}</Link>،{' '}
                  <Link to="/watermark-pdf" className="text-[#7C3AED] font-semibold hover:underline">{t('nav.watermark')}</Link>،{' '}
                  <Link to="/edit-pdf-metadata" className="text-[#7C3AED] font-semibold hover:underline">{t('nav.editMetadata')}</Link>،{' '}
                  <Link to="/unlock-pdf" className="text-[#7C3AED] font-semibold hover:underline">{t('nav.unlockPdf')}</Link>)، التحسين (
                  <Link to="/compress-pdf" className="text-[#047857] font-semibold hover:underline">{t('nav.compress')}</Link>)، التحويل وOCR (
                  <Link to="/images-to-pdf" className="text-[#B45309] font-semibold hover:underline">{t('nav.imagesToPdf')}</Link>،{' '}
                  <Link to="/pdf-to-images" className="text-[#B45309] font-semibold hover:underline">{t('nav.pdfToImages')}</Link>،{' '}
                  <Link to="/ocr-pdf" className="text-[#B45309] font-semibold hover:underline">{t('nav.ocrPdf')}</Link>)، ومساري العمل الماليين (
                  <Link to="/banking/financial-pdf-form-filler" className="text-[#047857] font-semibold hover:underline">{t('banking.formFillerTitle')}</Link> و
                  <Link to="/redact-pdf" className="text-[#7C3AED] font-semibold hover:underline">{t('nav.redactPdf')}</Link>).
                </>
              ) : (
                <>
                  PDFQuick organizes {SITE_COUNTS.totalTools} local-only tools ({SITE_COUNTS.coreTools} Core PDF Tools + {SITE_COUNTS.financialWorkflows} Financial Workflows): Organize (<Link to="/merge-pdf" className="text-[#2563EB] font-semibold hover:underline">Merge</Link>, <Link to="/split-pdf" className="text-[#2563EB] font-semibold hover:underline">Split</Link>, <Link to="/rotate-pdf" className="text-[#2563EB] font-semibold hover:underline">Rotate</Link>, Delete, Reorder), Edit (<Link to="/add-page-numbers" className="text-[#7C3AED] font-semibold hover:underline">Page Numbers</Link>, <Link to="/watermark-pdf" className="text-[#7C3AED] font-semibold hover:underline">Watermark</Link>, <Link to="/edit-pdf-metadata" className="text-[#7C3AED] font-semibold hover:underline">Metadata</Link>, <Link to="/unlock-pdf" className="text-[#7C3AED] font-semibold hover:underline">Unlock</Link>), Optimize (<Link to="/compress-pdf" className="text-[#047857] font-semibold hover:underline">Compress</Link>), Convert &amp; OCR (<Link to="/images-to-pdf" className="text-[#B45309] font-semibold hover:underline">Images to PDF</Link>, <Link to="/pdf-to-images" className="text-[#B45309] font-semibold hover:underline">PDF to Images</Link>, <Link to="/ocr-pdf" className="text-[#B45309] font-semibold hover:underline">OCR PDF</Link>), and {SITE_COUNTS.financialWorkflows} Financial Workflows (<Link to="/banking/financial-pdf-form-filler" className="text-[#047857] font-semibold hover:underline">Form Filler</Link> &amp; <Link to="/redact-pdf" className="text-[#7C3AED] font-semibold hover:underline">Privacy Redaction</Link>).
                </>
              )}
            </p>
          )}
        </section>
        {filteredTools.length === 0 && filteredFinancialWorkflows.length === 0 && matchedBankingServices.length === 0 ? (
          <div className="pq-card p-10 text-center max-w-xl mx-auto mb-12">
            <EmptySearchIllustration className="mb-4" />
            <p className="text-sm text-[#64748B] mb-4">{t('tools.noResults')}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="px-5 min-h-[40px] text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
            >
              {t('tools.searchClear')}
            </button>
          </div>
        ) : (
          <>
            {matchedBankingServices.length > 0 && (
              <div className="mb-12">
                <div className="border-b border-[#E2E8F0] pb-2.5 mb-6 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#10B981]" />
                    <h2 className="font-bold text-[#0F172A] uppercase tracking-wider text-xs">
                      {t('tools.cat.bankingTab')}
                    </h2>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
                    <Link to="/banking-finance" className="text-[#2563EB] hover:underline">
                      {at ? t('home.bankingExplore') : isAr ? 'دخول قسم البنوك' : 'Open Banking Hub'}
                    </Link>
                    <Link to="/banking/us-banks" className="text-[#64748B] hover:text-[#2563EB]">
                      {at ? t('footer.usBankGuide') : isAr ? 'أدلة البنوك الأمريكية' : 'US Bank Guides'}
                    </Link>
                    <Link
                      to="/banking/financial-templates"
                      className="text-[#64748B] hover:text-[#2563EB]"
                    >
                      {at ? t('footer.financialTemplates') : isAr ? 'النماذج المالية' : 'Financial Templates'}
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {matchedBankingServices.map((service) => {
                    const isGuide = service.linkedToolIds.length > 0;
                    return (
                      <div
                        key={service.id}
                        className="pq-card p-6 flex flex-col justify-between text-start hover:border-[#2563EB] transition-colors"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-3">
                              <span className="w-8 h-8 rounded-lg bg-[#0F172A] text-[#38BDF8] text-xs font-bold font-mono tabular-nums flex items-center justify-center shrink-0">
                                {String(service.number).padStart(2, '0')}
                              </span>
                              <h3 className="text-base font-bold text-[#0F172A]">
                                {service.name}
                              </h3>
                            </div>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shrink-0 ${
                                isGuide
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {isGuide ? t('banking.guideBadge') : t('banking.statusActive')}
                            </span>
                          </div>

                          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed mb-3">
                            {service.shortDescription}
                          </p>

                          <ul className="space-y-1 text-[11px] text-[#64748B]">
                            {service.usUseCases.slice(0, 2).map((useCase) => (
                              <li key={useCase} className="flex items-start gap-1.5">
                                <span className="text-[#2563EB] font-bold">•</span>
                                <span>{useCase}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
                          <Link
                            to={service.primaryPath}
                            className="inline-flex items-center gap-1.5 text-[#2563EB] hover:underline"
                          >
                            <span>{t('toolLayout.openTool')}</span>
                            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                          </Link>

                          {service.secondaryLinks && service.secondaryLinks.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {service.secondaryLinks.map((sec) => (
                                <Link
                                  key={sec.path}
                                  to={sec.path}
                                  className="text-[11px] text-[#64748B] hover:text-[#2563EB] underline-offset-2 hover:underline"
                                >
                                  {sec.label}
                                </Link>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {renderCategorySection(t('tools.cat.organize'), organizeTools, 'text-[#2563EB]')}
            {renderCategorySection(t('tools.cat.edit'), editTools, 'text-[#7C3AED]')}
            {renderCategorySection(t('tools.cat.optimize'), optimizeTools, 'text-[#047857]')}
            {renderCategorySection(t('tools.cat.convert'), convertTools, 'text-[#B45309]')}
            {renderCategorySection(
              at
                ? at.convertersHeading
                : isAr
                  ? 'محولات الصيغ المخصصة'
                  : 'Dedicated Format Converters',
              filteredLandingConverters,
              'text-[#B45309]'
            )}
            {renderCategorySection(t('tools.cat.financial'), filteredFinancialWorkflows, 'text-[#047857]')}
          </>
        )}

        {/* Feature Comparison & Decision Matrix (All 17 Tools: 15 Core + 2 Financial Workflows) */}
        <section className="pq-card p-6 sm:p-8 my-10 text-start">
          <div className="mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-2">
              {at
                ? at.matrixTitle
                : isAr
                  ? `مقارنة أدوات PDFQuick الـ ${SITE_COUNTS.totalTools} وقدراتها التقنية`
                  : 'PDFQuick Tool Comparison & Technical Capabilities'}
            </h2>
            <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
              {at
                ? at.matrixSubtitle
                : isAr
                  ? `قارن بين جميع الأدوات الـ ${SITE_COUNTS.totalTools} داخل المتصفح (${SITE_COUNTS.coreTools} أداة أساسية + مسارَي العمل الماليين) والمقاسات والصيغ المدعومة:`
                  : `Compare all ${SITE_COUNTS.totalTools} client-side tools (${SITE_COUNTS.coreTools} Core PDF Tools and ${SITE_COUNTS.financialWorkflows} Financial PDF Workflows), supported US Letter & UK/CA/AU A4 paper geometries, and browser execution modes:`}
            </p>
          </div>

          {at ? (
            <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] bg-[#0F172A] text-white">
                    <th className="py-3 px-3.5 font-semibold">{at.matrixHeaders.tool}</th>
                    <th className="py-3 px-3.5 font-semibold">{at.matrixHeaders.purpose}</th>
                    <th className="py-3 px-3.5 font-semibold">{at.matrixHeaders.input}</th>
                    <th className="py-3 px-3.5 font-semibold">{at.matrixHeaders.privacy}</th>
                    <th className="py-3 px-3.5 font-semibold">{at.matrixHeaders.offline}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] text-[#64748B]">
                  {[...TOOLS, ...financialWorkflowTools].map((item) => {
                    const rowMeta = at.matrixRows[item.id];
                    const localizedMeta = getLocalizedToolMeta(item as ToolMeta, t);
                    const defaultPrivacy =
                      Object.values(at.matrixRows)[0]?.privacy || t('header.privacyBadge');
                    return (
                      <tr key={item.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="py-3 px-3.5 font-semibold text-[#0F172A]">
                          <Link to={item.path} className="text-[#2563EB] hover:underline">
                            {localizedMeta.name}
                          </Link>
                        </td>
                        <td className="py-3 px-3.5">
                          {rowMeta?.purpose || localizedMeta.shortDescription}
                        </td>
                        <td className="py-3 px-3.5 font-mono text-[11px]">
                          {rowMeta?.input || item.acceptTypes}
                        </td>
                        <td className="py-3 px-3.5">{rowMeta?.privacy || defaultPrivacy}</td>
                        <td className="py-3 px-3.5 font-medium text-[#047857]">
                          {at.matrixOfflineYes}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#E2E8F0]">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#0F172A] text-white">
                  <th className="py-3 px-3.5 font-semibold">{isAr ? 'الأداة' : 'Tool'}</th>
                  <th className="py-3 px-3.5 font-semibold">{isAr ? 'الاستخدام الأساسي' : 'Primary Use Case'}</th>
                  <th className="py-3 px-3.5 font-semibold">{isAr ? 'المدخلات' : 'Supported Inputs'}</th>
                  <th className="py-3 px-3.5 font-semibold">{isAr ? 'المخرجات' : 'Output Format'}</th>
                  <th className="py-3 px-3.5 font-semibold">{isAr ? 'آلية التنفيذ المحلي' : 'Browser Execution Mechanics'}</th>
                  <th className="py-3 px-3.5 font-semibold">{isAr ? 'الحدود والضوابط' : 'Key Constraints'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0] text-[#64748B]">
                {[
                  {
                    to: '/merge-pdf',
                    accent: 'text-[#2563EB]',
                    name: isAr ? 'دمج ملفات PDF' : 'Merge PDF',
                    useCase: isAr
                      ? 'جمع التقارير والفواتير والملاحق القانونية والملفات الضريبية في مستند واحد.'
                      : 'Combining reports, invoices, legal exhibits, and tax packets into one document.',
                    inputs: isAr ? '.pdf (ملفان فأكثر)' : '.pdf (2+ files)',
                    output: isAr ? 'ملف .pdf موحد' : 'Unified .pdf',
                    mechanics: isAr
                      ? 'نسخ قواميس الصفحات دون فقدان جودة عبر pdf-lib.'
                      : 'Lossless page dictionary copy via pdf-lib.',
                    constraints: isAr
                      ? 'سقف ذاكرة تكيفي حسب الجهاز؛ ملفات غير مقفلة فقط.'
                      : 'Device-aware RAM cap; unlocked files only.',
                  },
                  {
                    to: '/split-pdf',
                    accent: 'text-[#2563EB]',
                    name: isAr ? 'تقسيم ملف PDF' : 'Split PDF',
                    useCase: isAr
                      ? 'استخراج نطاق صفحات محدد أو تفكيك المستند إلى ملفات مستقلة.'
                      : 'Extracting specific ranges or bursting full packets into standalone PDFs.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: '.pdf / .zip',
                    mechanics: isAr
                      ? 'اقتطاع شجرة الصفحات وحزم أرشيف ZIP عبر JSZip.'
                      : 'Page tree pruning & asynchronous JSZip packaging.',
                    constraints: isAr
                      ? 'يجب أن تقع النطاقات ضمن حدود صفحات المستند.'
                      : 'Intervals must fall inside valid document bounds.',
                  },
                  {
                    to: '/extract-pdf-pages',
                    accent: 'text-[#2563EB]',
                    name: isAr ? 'استخراج صفحات PDF' : 'Extract PDF Pages',
                    useCase: isAr
                      ? 'تحديد صفحات متفرقة من المصغرات وتصديرها كملف واحد أو ZIP.'
                      : 'Visually picking non-adjacent pages into 1 PDF or separate ZIP PDFs.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: '.pdf / .zip',
                    mechanics: isAr
                      ? 'تحديد بصري متزامن مع النطاق ونسخ الصفحات داخل Web Worker.'
                      : 'Visual thumbnail grid + range sync with lossless copyPages in Worker.',
                    constraints: isAr
                      ? 'تعمل ضمن حدود ذاكرة المتصفح للملفات غير المشفرة.'
                      : 'Enforces 4× memory guard; unlocked PDFs only.',
                  },
                  {
                    to: '/crop-pdf',
                    accent: 'text-[#2563EB]',
                    name: isAr ? 'قص PDF' : 'Crop PDF',
                    useCase: isAr
                      ? 'قص الهوامش البيضاء الزائدة أو تأطير الصفحات بالنقاط أو النسبة المئوية.'
                      : 'Trimming blank margins or framing page borders in pt or percent.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf مقصوص' : 'Cropped .pdf',
                    mechanics: isAr
                      ? 'إطار قص تفاعلي وتحديث CropBox وMediaBox متجهياً داخل Web Worker.'
                      : 'Interactive visual frame + lossless CropBox/MediaBox update in Worker.',
                    constraints: isAr
                      ? 'يترك 24 نقطة كحد أدنى؛ ملفات غير مشفرة فقط.'
                      : 'Minimum 24 pt remaining bounds; unlocked PDFs only.',
                  },
                  {
                    to: '/header-footer-pdf',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'الرأس والتذييل' : 'Header & Footer',
                    useCase: isAr
                      ? 'إضافة نصوص مخصصة ومتغيرات {page} و{total} و{date} و{filename} أعلى وأسفل الصفحات.'
                      : 'Stamping custom top/bottom labels with {page}, {total}, {date}, and {filename}.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf مختوم' : 'Stamped .pdf',
                    mechanics: isAr
                      ? 'معاينة حية بالـ Canvas وتشكيل عربي أصيل بخط Noto Sans Arabic في Worker.'
                      : 'Live Canvas preview + bilingual Arabic/Latin font shaping in Web Worker.',
                    constraints: isAr
                      ? 'لا يزيح نصوص الصفحة؛ ملفات غير مشفرة فقط.'
                      : 'Fixed-margin overlay; unlocked PDFs only.',
                  },
                  {
                    to: '/fill-pdf-form',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'تعبئة نموذج PDF' : 'Fill PDF Form',
                    useCase: isAr
                      ? 'تعبئة حقول AcroForm التفاعلية (نصوص وخانات اختيار وقوائم) وتسطيحها.'
                      : 'Filling interactive AcroForm inputs, checkboxes, dropdowns, and radios.',
                    inputs: isAr ? '.pdf (نموذج AcroForm)' : '.pdf (AcroForm)',
                    output: isAr ? '.pdf معبأ / مسطح' : 'Filled / Flattened .pdf',
                    mechanics: isAr
                      ? 'قراءة وكتابة الحقول مع خط عربي وتسطيح اختياري داخل Web Worker.'
                      : 'pdf-lib AcroForm discovery, Unicode shaping & optional flattening in Worker.',
                    constraints: isAr
                      ? 'يبلغ بصدق عند خلو الملف من حقول AcroForm؛ غير مشفرة فقط.'
                      : 'Requires AcroForm fields (flags zero-field scans); unlocked PDFs only.',
                  },
                  {
                    to: '/compare-pdfs',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'مقارنة ملفات PDF' : 'Compare PDFs',
                    useCase: isAr
                      ? 'كشف التعديلات النصية (+ / -) والفروقات البصرية بالبكسل بين نسختين.'
                      : 'Side-by-side LCS line diff and Canvas visual pixel comparison between two versions.',
                    inputs: isAr ? '.pdf (نسختان A و B)' : '.pdf (2 versions: A & B)',
                    output: isAr ? 'معاينة + تقرير .txt' : 'Visual diff + .txt report',
                    mechanics: isAr
                      ? 'تحليل السطور via PDF.js في Worker ومقارنة البكسل على Canvas.'
                      : 'PDF.js line extraction & LCS diff in Worker plus Canvas pixel overlay.',
                    constraints: isAr
                      ? 'المسوحات بلا طبقة نص تستخدم وضع المقارنة البصرية بالبكسل.'
                      : 'Image-only scans lack digital text lines (use Visual Pixel Diff mode).',
                  },
                  {
                    to: '/repair-pdf',
                    accent: 'text-[#047857]',
                    name: isAr ? 'إصلاح PDF' : 'Repair PDF',
                    useCase: isAr
                      ? 'إعادة بناء جداول XRef المكسورة واسترداد ملفات PDF التالفة.'
                      : 'Reconstructing broken XRef tables, missing trailers, and recoverable streams.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf مصلح' : 'Repaired .pdf',
                    mechanics: isAr
                      ? 'استرداد qpdf WebAssembly وإعادة بناء شجرة الصفحات عبر Worker.'
                      : 'qpdf-wasm structure recovery & Worker clean page-tree rebuild.',
                    constraints: isAr
                      ? 'يتطلب سلامة الترويسة %PDF-؛ التلف البالغ للبيانات لا يُسترد.'
                      : 'Requires %PDF- header; missing truncated stream bytes cannot be recovered.',
                  },
                  {
                    to: '/rotate-pdf',
                    accent: 'text-[#2563EB]',
                    name: isAr ? 'تدوير PDF' : 'Rotate PDF',
                    useCase: isAr
                      ? 'تصحيح المسوحات الضوئية الأفقية أو الصفحات الموقعة المقلوبة نهائياً.'
                      : 'Permanently fixing sideways landscape scans or upside-down signed pages.',
                    inputs: isAr ? '.pdf (فردي / دفعة)' : '.pdf (Single / Batch)',
                    output: isAr ? '.pdf مدور / .zip' : 'Rotated .pdf / .zip',
                    mechanics: isAr
                      ? 'تحديث وسم /Rotate بمقدار 90° أو 180° أو 270° دون فقدان جودة.'
                      : 'Updates /Rotate catalog flag by 90°, 180°, or 270° losslessly.',
                    constraints: isAr
                      ? 'بمضاعفات 90°؛ للملفات غير المشفرة فقط.'
                      : 'Angle steps in 90° increments; unlocked files only.',
                  },
                  {
                    to: '/delete-pdf-pages',
                    accent: 'text-[#2563EB]',
                    name: isAr ? 'حذف صفحات PDF' : 'Delete PDF Pages',
                    useCase: isAr
                      ? 'إزالة الأوراق الفارغة وصفحات الغلاف والملاحق غير المطلوبة بدقة.'
                      : 'Removing blank scanner sheets, cover pages, or outdated appendices cleanly.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf منقح' : 'Pruned .pdf',
                    mechanics: isAr
                      ? 'ينسخ الصفحات المحتفظ بها فقط إلى فهرس PDF جديد ونظيف.'
                      : 'Copies only kept page nodes into a clean fresh PDF catalog.',
                    constraints: isAr
                      ? 'يجب بقاء صفحة واحدة على الأقل في الملف النهائي.'
                      : 'At least 1 page must remain in the final PDF.',
                  },
                  {
                    to: '/reorder-pdf-pages',
                    accent: 'text-[#2563EB]',
                    name: isAr ? 'إعادة ترتيب صفحات PDF' : 'Reorder PDF Pages',
                    useCase: isAr
                      ? 'تبديل مواضع الصفحات أو عكس الملفات الممسوحة من الخلف للأمام.'
                      : 'Swapping page positions or reversing back-to-front duplex scanner stacks.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf مرتب' : 'Reordered .pdf',
                    mechanics: isAr
                      ? 'إعادة ربط فهارس الصفحات دون إعادة تصيير عبر copyPages.'
                      : 'Direct 1-based index remapping via lossless copyPages.',
                    constraints: isAr
                      ? 'أزرار تحريك وبدائل وصول كاملة تحفظ الرسوم المتجهة.'
                      : 'Accessible Up/Down controls preserve all vectors.',
                  },
                  {
                    to: '/add-page-numbers',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'ترقيم صفحات PDF' : 'Add Page Numbers',
                    useCase: isAr
                      ? 'ترقيم المذكرات القانونية والأبحاث وحزم المستندات بمقاس A4 وLetter.'
                      : 'Paginating US Letter/UK A4 legal briefs, theses, and exhibit packets.',
                    inputs: isAr ? '.pdf (فردي / دفعة)' : '.pdf (Single / Batch)',
                    output: isAr ? '.pdf مرقم / .zip' : 'Numbered .pdf / .zip',
                    mechanics: isAr
                      ? 'تحديد الموضع وفق CropBox مع تضمين خط Helvetica القياسي.'
                      : 'CropBox-aware positioning embedding Standard Helvetica fonts.',
                    constraints: isAr
                      ? 'يدعم تخطي صفحة الغلاف وتحديد رقم البداية.'
                      : 'Optional cover-page skip & custom start integer.',
                  },
                  {
                    to: '/watermark-pdf',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'علامة مائية PDF' : 'Watermark PDF',
                    useCase: isAr
                      ? 'ختم العقود والمسودات بعبارات مثل «سري» أو «مسودة» أو «نسخة».'
                      : 'Stamping CONFIDENTIAL, DRAFT, or COPY notices across contracts and proofs.',
                    inputs: isAr ? '.pdf (فردي / دفعة)' : '.pdf (Single / Batch)',
                    output: isAr ? '.pdf مختوم / .zip' : 'Stamped .pdf / .zip',
                    mechanics: isAr
                      ? 'دمج نص متجه بشفافية مخصصة وتحجيم تلقائي لعرض الصفحة.'
                      : 'Vector HelveticaBold alpha compositing with auto-fit width scaling.',
                    constraints: isAr
                      ? 'يدعم حتى 80 حرفاً بوضع مائل أو مركزي أو متكرر.'
                      : 'Supports up to 80 characters; diagonal, center, or tiled.',
                  },
                  {
                    to: '/compress-pdf',
                    accent: 'text-[#047857]',
                    name: isAr ? 'ضغط ملف PDF' : 'Compress PDF',
                    useCase: isAr
                      ? 'تصغير ملفات المسح الضوئي لتناسب حدود البريد وبوابات الرفع الرسمية.'
                      : 'Shrinking scanner files for email limits and US/UK e-filing portals.',
                    inputs: isAr ? '.pdf (فردي / دفعة)' : '.pdf (Single / Batch)',
                    output: isAr ? '.pdf مضغوط / .zip' : 'Optimized .pdf / .zip',
                    mechanics: isAr
                      ? 'تنظيف التدفقات دون فقدان أو ضغط الصور بدقة 140/100 DPI.'
                      : 'Lossless stream deduplication or 140/100 DPI canvas raster downsampling.',
                    constraints: isAr
                      ? 'ملفات النصوص المتجهة النقية توفر مساحة أقل من المسوحات المصورة.'
                      : 'Pure vector text PDFs see smaller gains than raw scans.',
                  },
                  {
                    to: '/images-to-pdf',
                    accent: 'text-[#B45309]',
                    name: isAr ? 'الصور إلى PDF' : 'Images to PDF',
                    useCase: isAr
                      ? 'تحويل صور الإيصالات والهويات والملاحظات إلى مستند A4 أو US Letter.'
                      : 'Turning photos of receipts, IDs, or whiteboards into US Letter / A4 PDFs.',
                    inputs: '.jpg, .png, .webp',
                    output: isAr ? 'ملف .pdf متعدد الصفحات' : 'Multi-page .pdf',
                    mechanics: isAr
                      ? 'توحيد أبعاد الصور عبر HTML5 Canvas وإخراجها في صفحات PDF نظيفة.'
                      : 'Off-screen HTML5 canvas buffer normalization into clean PDF pages.',
                    constraints: isAr
                      ? 'تراعي حدود ذاكرة الجهاز التكيفية عبر الصور المجمعة.'
                      : 'Device-aware cumulative memory cap across queued photos.',
                  },
                  {
                    to: '/pdf-to-images',
                    accent: 'text-[#B45309]',
                    name: isAr ? 'PDF إلى صور' : 'PDF to Images',
                    useCase: isAr
                      ? 'تصدير صفحات PDF أو الشرائح كصور PNG أو JPEG عالية الوضوح.'
                      : 'Rendering PDF pages or slides as high-DPI PNG or JPEG pictures.',
                    inputs: isAr ? '.pdf (فردي / دفعة)' : '.pdf (Single / Batch)',
                    output: '.png / .jpg / .zip',
                    mechanics: isAr
                      ? 'تصيير صفحات PDF.js داخل Web Worker إلى Canvas (1.5x–3.0x).'
                      : 'PDF.js Web Worker rasterization onto HTML5 Canvas (1.5x–3.0x).',
                    constraints: isAr
                      ? 'تحرر ذاكرة التصيير فوراً بعد كل صفحة للحفاظ على ثبات الجهاز.'
                      : 'High-DPI rendering buffers are released immediately per page.',
                  },
                  {
                    to: '/markdown-to-pdf',
                    accent: 'text-[#B45309]',
                    name: isAr ? 'النص / HTML / Markdown إلى PDF' : 'Text / HTML / Markdown to PDF',
                    useCase: isAr
                      ? 'تحويل الملاحظات النصية وملفات Markdown وHTML الآمن إلى PDF متعدد الصفحات.'
                      : 'Converting Markdown notes, sanitized HTML, or plain text into paginated PDFs.',
                    inputs: '.md, .html, .txt',
                    output: isAr ? '.pdf متجهي قابل للبحث' : 'Searchable .pdf',
                    mechanics: isAr
                      ? 'محلل بنية نقي دون innerHTML وتضمين خطوط عربية وإنجليزية داخل Worker.'
                      : 'XSS-safe AST tokenizer + Noto Sans/Arabic layout inside Web Worker.',
                    constraints: isAr
                      ? 'يجرّد <script> و<style> و<iframe>؛ بلا تخطيط CSS خارجي.'
                      : 'Strips <script>, <style>, <iframe>; static subset without remote CSS.',
                  },
                  {
                    to: '/edit-pdf',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'تعديل PDF (طبقات)' : 'Edit PDF',
                    useCase: isAr
                      ? 'إضافة مربعات نص، تظليل، مستطيلات، دوائر، رسم حر، وصور كطبقات فوق الصفحات.'
                      : 'Adding overlay text boxes, highlights, shapes, freehand ink, and images.',
                    inputs: isAr ? '.pdf + نصوص / صور / أشكال' : '.pdf + Text/Shapes/Images',
                    output: isAr ? '.pdf بطبقات مدمجة' : 'Edited .pdf',
                    mechanics: isAr
                      ? 'معاينة لوحتي Canvas ودمج الطبقات بخط عربي أصيل via pdf-lib داخل Worker.'
                      : 'Dual-canvas studio + CropBox/Arabic RTL pdf-lib embedding in Web Worker.',
                    constraints: isAr
                      ? 'تضيف طبقات فوق الصفحة فقط ولا تعدّل فقرات النص الأصلية المدمجة.'
                      : 'Overlay layers only (does not reflow existing embedded PDF text runs).',
                  },
                  {
                    to: '/ocr-pdf',
                    accent: 'text-[#B45309]',
                    name: isAr ? 'التعرف الضوئي على النص OCR' : 'OCR PDF',
                    useCase: isAr
                      ? 'استخراج النصوص من ملفات PDF المصورة وإضافة طبقة نص قابلة للبحث.'
                      : 'Recognizing text in scanned PDFs and embedding searchable layers.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf قابل للبحث / .txt' : 'Searchable .pdf / .txt',
                    mechanics: isAr
                      ? 'محرك Tesseract.js WASM محمّل كسولاً مع فحص هجين لطبقات النص.'
                      : 'Lazy single-worker Tesseract.js LSTM WASM + hybrid text-layer check.',
                    constraints: isAr
                      ? 'تُخزن حزم بيانات اللغة محلياً في IndexedDB بعد التشغيل الأول.'
                      : 'Language traineddata cached locally in IndexedDB on first run.',
                  },
                  {
                    to: '/edit-pdf-metadata',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'تعديل البيانات الوصفية' : 'Edit PDF Metadata',
                    useCase: isAr
                      ? 'تحديث أو مسح العنوان والمؤلف وتاريخ الإنشاء وخصائص الملف.'
                      : 'Updating or clearing Title, Author, Creation Date, and document properties.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf محدث' : 'Updated .pdf',
                    mechanics: isAr
                      ? 'إعادة كتابة قاموس Info في pdf-lib مع خيار إزالة حزمة XMP.'
                      : 'pdf-lib Info dictionary rewriting + optional XMP catalog removal.',
                    constraints: isAr
                      ? 'يحفظ النصوص المتجهة بالكامل ويرفض الملفات المشفرة.'
                      : 'Preserves vector pages & layout losslessly; rejects encrypted PDFs.',
                  },
                  {
                    to: '/unlock-pdf',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'فتح قفل PDF' : 'Unlock PDF',
                    useCase: isAr
                      ? 'إزالة كلمة مرور الفتح أو قيود الطباعة والنسخ من ملفاتك المصرح بها محلياً.'
                      : 'Removing open passwords and owner printing/copying restrictions locally.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf مفتوح' : 'Unlocked .pdf',
                    mechanics: isAr
                      ? 'فك تشفير qpdf عبر WebAssembly داخل Web Worker معزول في المتصفح.'
                      : 'WebAssembly qpdf decryption inside isolated browser Web Worker.',
                    constraints: isAr
                      ? 'يتطلب كلمة المرور الصحيحة إذا كان مقفلاً للفتح؛ يدعم AES-256 وRC4.'
                      : 'Requires valid user/owner password if open-locked; supports AES-256/128 & RC4.',
                  },
                  {
                    to: '/protect-pdf',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'حماية PDF بكلمة مرور' : 'Protect PDF',
                    useCase: isAr
                      ? 'قفل العقود وكشوف الحسابات بكلمة مرور AES-256 وتقييد الطباعة ونسخ النص.'
                      : 'Locking sensitive contracts and tax PDFs with AES-256 open passwords and print/copy rules.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf مشفر' : 'Encrypted .pdf',
                    mechanics: isAr
                      ? 'تشفير qpdf WebAssembly بمفتاح AES-256 داخل المتصفح.'
                      : 'qpdf WebAssembly AES-256 encryption inside isolated browser Web Worker.',
                    constraints: isAr
                      ? 'لا يمكن استعادة كلمة المرور عند نسيانها؛ يرفض الملفات المشفرة مسبقاً.'
                      : 'Lost passwords cannot be recovered; source PDF must be unlocked first.',
                  },
                  {
                    to: '/sign-pdf',
                    accent: 'text-[#7C3AED]',
                    name: isAr ? 'توقيع PDF' : 'Sign PDF',
                    useCase: isAr
                      ? 'رسم أو كتابة أو رفع توقيع إلكتروني وسحبه لأي صفحة في المستند.'
                      : 'Drawing, typing, or uploading an e-signature and placing it on any PDF page.',
                    inputs: isAr ? '.pdf + صورة توقيع' : '.pdf + PNG/JPG/Canvas',
                    output: isAr ? '.pdf موقّع' : 'Signed .pdf',
                    mechanics: isAr
                      ? 'معاينة PDF.js وتضمين صورة التوقيع بدقة الدوران داخل Web Worker عبر pdf-lib.'
                      : 'PDF.js preview + CropBox/rotation-aware pdf-lib embedding in Web Worker.',
                    constraints: isAr
                      ? 'توقيع رسومي مدمج بدون شهادة PKI؛ يدعم الملفات غير المشفرة.'
                      : 'Visual signature stamp (non-PKI); unlocked PDF files only.',
                  },
                  {
                    to: '/banking/financial-pdf-form-filler',
                    accent: 'text-[#047857]',
                    name: isAr ? 'تعبئة النماذج المالية PDF' : 'Financial PDF Form Filler',
                    useCase: isAr
                      ? 'توليد أوراق الوضع المالي والميزانية والدخل والأعمال والمستفيدين للطباعة.'
                      : 'Generating print-ready Personal Financial, Budget, Income, Business, and Beneficiary PDFs.',
                    inputs: isAr ? '5 قوالب منظمة' : '5 Structured Schemas',
                    output: isAr ? '.pdf بمقاس Letter / A4' : 'US Letter / A4 .pdf',
                    mechanics: isAr
                      ? 'توليد PDF محلي عبر pdf-lib مع معاينة حية ومجاميع مساعدة بالدولار.'
                      : 'Local pdf-lib form synthesis with live browser preview and USD helper totals.',
                    constraints: isAr
                      ? 'أوراق عمل مساعدة للتنظيم فقط وليست نماذج بنكية أو ضريبية رسمية.'
                      : 'Helper preparation worksheets only; not official bank or IRS forms.',
                  },
                  {
                    to: '/redact-pdf',
                    accent: 'text-[#7C3AED]',
                    name: isAr
                      ? 'الطمس الآمن (يتم تسطيح الصفحات إلى صور)'
                      : 'Secure Redaction (pages are flattened to images)',
                    useCase: isAr
                      ? 'طمس أرقام الحسابات والبيانات الشخصية نهائياً بتسطيح الصفحات المتأثرة إلى صور ومسح Metadata وXMP.'
                      : 'Permanently blacking out account numbers, SSNs, or addresses by flattening affected pages to images and scrubbing Metadata/XMP.',
                    inputs: isAr ? '.pdf (ملف واحد)' : '.pdf (Single)',
                    output: isAr ? '.pdf محجوب مسطح' : 'Flattened Redacted .pdf',
                    mechanics: isAr
                      ? 'دمج حرق البكسلات عبر Canvas + مسح Info/XMP مع تحقق من خلو النص.'
                      : 'Destructive pixel-flattened canvas burn-in + Info/XMP scrubbing with text verification.',
                    constraints: isAr
                      ? 'تصبح الصفحات المحجوبة صوراً مسطحة لإزالة أي نص مخفي تحتها نهائياً.'
                      : 'Redacted pages become flattened raster images to eliminate hidden text layers.',
                  },
                ].map((row) => (
                  <tr key={row.to} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-3.5 font-semibold text-[#0F172A]">
                      <Link to={row.to} className={`${row.accent} hover:underline`}>
                        {row.name}
                      </Link>
                    </td>
                    <td className="py-3.5 px-3.5">{row.useCase}</td>
                    <td className="py-3.5 px-3.5 font-mono text-[11px]">{row.inputs}</td>
                    <td className="py-3.5 px-3.5 font-mono text-[11px]">{row.output}</td>
                    <td className="py-3.5 px-3.5">{row.mechanics}</td>
                    <td className="py-3.5 px-3.5">{row.constraints}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          )}
        </section>

        {/* Advertising Placement - Between Catalog Table and Workflow Guides */}
        <div className="px-2 sm:px-10">
          <AdPlaceholder placement="home-between-groups" />
        </div>

        {/* Practical Workflow & Decision Guides */}
        {at ? (
          <section className="pq-card p-6 sm:p-8 my-10 text-start space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-1">
                  {at.bankingGuidesBannerTitle}
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                  {at.bankingGuidesBannerDesc}
                </p>
                <p className="text-xs text-[#64748B] mt-1">{at.financialWorkflowsSubtitle}</p>
              </div>
              <Link
                to="/banking/us-banks"
                className="inline-flex items-center gap-2 px-4 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors shrink-0"
              >
                <span>{at.bankingGuidesBannerCta}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-semibold pt-2 border-t border-[#E2E8F0]">
              <Link to="/merge-pdf" className="text-[#2563EB] hover:underline">
                {t('nav.merge')}
              </Link>
              <Link to="/split-pdf" className="text-[#2563EB] hover:underline">
                {t('nav.split')}
              </Link>
              <Link to="/compress-pdf" className="text-[#047857] hover:underline">
                {t('nav.compress')}
              </Link>
              <Link to="/images-to-pdf" className="text-[#B45309] hover:underline">
                {t('nav.imagesToPdf')}
              </Link>
              <Link to="/pdf-to-images" className="text-[#B45309] hover:underline">
                {t('nav.pdfToImages')}
              </Link>
              <Link to="/redact-pdf" className="text-[#7C3AED] hover:underline">
                {t('nav.redactPdf')}
              </Link>
            </div>
          </section>
        ) : (
        <section className="pq-card p-6 sm:p-8 my-10 text-start">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-5">
            {isAr
              ? 'مسارات عمل عملية لمستندات A4 وUS Letter محلياً'
              : 'Practical PDF Workflows for US, UK, Canada & Australia Teams'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-sm text-[#64748B] leading-relaxed">
            <div className="p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <h3 className="font-bold text-[#0F172A] text-sm mb-2">
                {isAr ? 'تجميع الملفات بمقاس A4 وLetter' : 'US Letter, A4 & Court Packet Assembly'}
              </h3>
              <p>
                {isAr ? (
                  <>
                    ادمج الأوراق الممسوحة عبر{' '}
                    <Link to="/merge-pdf" className="font-bold text-[#2563EB] hover:underline">{t('nav.merge')}</Link>،
                    أصلح الصفحات المائلة عبر{' '}
                    <Link to="/rotate-pdf" className="font-bold text-[#2563EB] hover:underline">{t('nav.rotate')}</Link>،
                    احذف الصفحات الفارغة عبر{' '}
                    <Link to="/delete-pdf-pages" className="font-bold text-[#2563EB] hover:underline">{t('nav.deletePages')}</Link>،
                    ثم أضف الترقيم عبر{' '}
                    <Link to="/add-page-numbers" className="font-bold text-[#7C3AED] hover:underline">{t('nav.pageNumbers')}</Link>.
                  </>
                ) : (
                  <>
                    Assemble loose scans with{' '}
                    <Link to="/merge-pdf" className="font-bold text-[#2563EB] hover:underline">Merge PDF</Link>,
                    fix sideways forms with{' '}
                    <Link to="/rotate-pdf" className="font-bold text-[#2563EB] hover:underline">Rotate PDF</Link>,
                    strip blank separator sheets via{' '}
                    <Link to="/delete-pdf-pages" className="font-bold text-[#2563EB] hover:underline">Delete PDF Pages</Link>,
                    and apply court-ready headers or footers with{' '}
                    <Link to="/add-page-numbers" className="font-bold text-[#7C3AED] hover:underline">Add Page Numbers</Link>{' '}
                    before filing.
                  </>
                )}
              </p>
            </div>

            <div className="p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <h3 className="font-bold text-[#0F172A] text-sm mb-2">
                {isAr ? 'حماية المسودات وحجب البيانات السرية' : 'Draft Review & Confidentiality Stamping'}
              </h3>
              <p>
                {isAr ? (
                  <>
                    قبل مشاركة العقود أو كشوف الحسابات، أضف{' '}
                    <Link to="/watermark-pdf" className="font-bold text-[#7C3AED] hover:underline">{t('nav.watermark')}</Link>{' '}
                    أو اطمس أرقام الحسابات نهائياً عبر{' '}
                    <Link to="/redact-pdf" className="font-bold text-[#7C3AED] hover:underline">{t('nav.redactPdf')}</Link>{' '}
                    دون مرور ملفاتك بأي خادم.
                  </>
                ) : (
                  <>
                    Before circulating contracts, financial statements, or board decks externally, apply a{' '}
                    <Link to="/watermark-pdf" className="font-bold text-[#7C3AED] hover:underline">Watermark PDF</Link>{' '}
                    overlay (&ldquo;CONFIDENTIAL&rdquo; or &ldquo;DRAFT&rdquo;) or black out private account numbers via{' '}
                    <Link to="/redact-pdf" className="font-bold text-[#7C3AED] hover:underline">PDF Redaction</Link>{' '}
                    so sensitive copies never pass through remote servers.
                  </>
                )}
              </p>
            </div>

            <div className="p-5 bg-[#F8FAFC] rounded-xl border border-[#E2E8F0]">
              <h3 className="font-bold text-[#0F172A] text-sm mb-2">
                {isAr ? 'معالجة المسوحات وتصغير الأحجام' : 'Scanner Cleanup & Size Optimization'}
              </h3>
              <p>
                {isAr ? (
                  <>
                    أصلح تسلسل الصفحات المقلوب عبر{' '}
                    <Link to="/reorder-pdf-pages" className="font-bold text-[#2563EB] hover:underline">{t('nav.reorderPages')}</Link>،
                    اجعل النصوص المصورة قابلة للبحث عبر{' '}
                    <Link to="/ocr-pdf" className="font-bold text-[#B45309] hover:underline">{t('nav.ocrPdf')}</Link>،
                    ثم صغّر حجم الملف عبر{' '}
                    <Link to="/compress-pdf" className="font-bold text-[#047857] hover:underline">{t('nav.compress')}</Link>.
                  </>
                ) : (
                  <>
                    Fix backward batch-feeder scans with one-click reversal in{' '}
                    <Link to="/reorder-pdf-pages" className="font-bold text-[#2563EB] hover:underline">Reorder PDF Pages</Link>,
                    make scanned text searchable with{' '}
                    <Link to="/ocr-pdf" className="font-bold text-[#B45309] hover:underline">OCR PDF</Link>,
                    then shrink scanned images with{' '}
                    <Link to="/compress-pdf" className="font-bold text-[#047857] hover:underline">Compress PDF</Link>{' '}
                    to fit email limits and government portal upload caps.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>
        )}
      </div>
    </div>
  );
};
