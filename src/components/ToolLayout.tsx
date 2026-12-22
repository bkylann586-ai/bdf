import React, { useMemo } from 'react';
import {
  ShieldCheck,
  ChevronRight,
  BookOpen,
  Cpu,
  Globe2,
  Wrench,
  CheckCircle2,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { ToolMeta } from '../types';
import { Breadcrumbs } from './Breadcrumbs';
import { SeoMeta, getProductionBaseUrl } from './SeoMeta';
import { FrequentlyAskedQuestions } from './FrequentlyAskedQuestions';
import { mergePrivacySafetyFaqs } from '../lib/faqSchema';
import { TOOLS } from '../lib/toolsCatalog';
import { EXTRA_RELATED_AR, TOOLS_AR, type ArabicToolPageContent } from '../lib/toolsCatalogAr';
import { Link } from './Link';
import { ToolIcon } from './illustrations/PdfIllustrations';
import { getLocalizedToolMeta, useLocalizedPages, useTranslation } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { getSeoOverride } from '../lib/seoOverrides';
import { toLocalizedPath } from '../lib/router';

export interface ToolUseCase {
  region: 'US' | 'UK' | 'Canada' | 'Australia' | 'Global';
  title: string;
  description: string;
}

export interface ToolSpecsSummary {
  supportedInputs: string;
  sizeAndMemoryLimit: string;
  privacyGuarantee: string;
}

export interface ToolCapabilitiesSummary {
  canDo: string[];
  limitations: string[];
}

export interface ToolTroubleshootingItem {
  mistake: string;
  fix: string;
}

export interface ExtraRelatedToolLink {
  id: string;
  name: string;
  shortDescription: string;
  path: string;
  iconName: string;
}

export type ToolLayoutMeta = Omit<ToolMeta, 'id'> & { id: string };

interface ToolLayoutProps {
  tool: ToolLayoutMeta;
  children: React.ReactNode;
  howToSteps: { step: string; title: string; description: string }[];
  technicalDetails: { title: string; content: string }[];
  faqs: { question: string; answer: string }[];
  technicalIntro?: string;
  directAnswerHeading?: string;
  directAnswer?: string;
  capabilities?: ToolCapabilitiesSummary;
  useCases?: ToolUseCase[];
  specsSummary?: ToolSpecsSummary;
  troubleshooting?: ToolTroubleshootingItem[];
  extraRelatedTools?: ExtraRelatedToolLink[];
  arOverride?: ArabicToolPageContent;
  localizedOverride?: { name: string; shortDescription: string; tagline: string };
  exactFaqsOnly?: boolean;
}

const STEP_BADGE_CLASSES = [
  'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white',
  'bg-gradient-to-br from-[#7C3AED] to-[#6D28D9] text-white',
  'bg-gradient-to-br from-[#047857] to-[#065F46] text-white',
];

const REGION_BADGE_CLASSES: Record<ToolUseCase['region'], string> = {
  US: 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
  UK: 'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]',
  Canada: 'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
  Australia: 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
  Global: 'bg-[#F8FAFC] text-[#475569] border-[#E2E8F0]',
};



export const ToolLayout: React.FC<ToolLayoutProps> = ({
  tool,
  children,
  howToSteps,
  technicalDetails,
  faqs,
  technicalIntro,
  directAnswerHeading,
  directAnswer,
  capabilities,
  useCases,
  specsSummary,
  troubleshooting,
  extraRelatedTools,
  arOverride,
  localizedOverride,
  exactFaqsOnly = false,
}) => {
  const { t, language } = useTranslation();
  const localizedPages = useLocalizedPages();
  const isAr = language === 'ar';
  const arData = isAr
    ? arOverride ?? (TOOLS_AR as Record<string, ArabicToolPageContent | undefined>)[tool.id]
    : undefined;
  const lpTool = !isAr ? localizedPages?.toolPages?.[tool.id] : undefined;
  const contentData = arData ?? lpTool;
  const localizedTool = localizedOverride ?? getLocalizedToolMeta(tool as ToolMeta, t);

  const effectiveSteps = contentData ? contentData.howToSteps : howToSteps;
  const effectiveTechDetails = contentData ? contentData.technicalDetails : technicalDetails;
  const effectiveTechIntro = contentData ? contentData.technicalIntro : technicalIntro;
  const effectiveDirectHeading = contentData ? contentData.directAnswerHeading : directAnswerHeading;
  const effectiveDirectAnswer = contentData ? contentData.directAnswer : directAnswer;
  const effectiveCapabilities = contentData ? contentData.capabilities : capabilities;
  const effectiveUseCases = contentData ? contentData.useCases : useCases;
  const effectiveSpecsSummary = contentData ? contentData.specsSummary : specsSummary;
  const effectiveTroubleshooting = contentData ? contentData.troubleshooting : troubleshooting;
  const rawFaqs = contentData ? contentData.faqs : faqs;
  const skipPrivacyFaqMerge = exactFaqsOnly || Boolean(lpTool) || !isAr;

  const resolvedFaqs = useMemo(
    () =>
      skipPrivacyFaqMerge
        ? rawFaqs
        : mergePrivacySafetyFaqs(rawFaqs, {
            subject: isAr ? localizedTool.name : tool.name,
            scope: 'tool',
            language,
          }),
    [skipPrivacyFaqMerge, rawFaqs, isAr, localizedTool.name, tool.name, language]
  );

  const others = TOOLS.filter((item) => item.id !== tool.id);
  const sameCategory = others.filter((item) => item.category === tool.category);
  const otherCategories = others.filter((item) => item.category !== tool.category);
  const extraCount = extraRelatedTools ? Math.min(extraRelatedTools.length, 2) : 0;
  const relatedCoreCount = extraCount > 0 ? 6 - extraCount : 4;
  const relatedCoreTools = [...sameCategory, ...otherCategories].slice(0, relatedCoreCount);
  const relatedCards = [
    ...relatedCoreTools.map((relTool) => {
      const relLocalized = getLocalizedToolMeta(relTool, t);
      return {
        id: relTool.id,
        name: relLocalized.name,
        shortDescription: relLocalized.shortDescription,
        path: relTool.path,
        iconName: relTool.iconName,
      };
    }),
    ...(extraRelatedTools
      ? extraRelatedTools.slice(0, 2).map((extra) => {
          const arExtra = isAr ? EXTRA_RELATED_AR[extra.id] : undefined;
          if (arExtra) {
            return { ...extra, name: arExtra.name, shortDescription: arExtra.shortDescription };
          }
          if (language !== 'en' && !isAr) {
            if (extra.id === 'redact-pdf') {
              return {
                ...extra,
                name: t('tool.meta.redact-pdf.name'),
                shortDescription: t('tool.meta.redact-pdf.desc'),
              };
            }
            if (extra.id === 'financial-pdf-form-filler') {
              return {
                ...extra,
                name: t('banking.formFillerTitle'),
                shortDescription: t('banking.formFillerDesc'),
              };
            }
          }
          return extra;
        })
      : []),
  ];

  const baseUrl = getProductionBaseUrl();
  const langMeta = getLanguageMeta(language);
  const resolvedToolPath = toLocalizedPath(tool.path || `/${tool.id}`, language);
  const toolCanonicalUrl = `${baseUrl}${resolvedToolPath}`;
  const seoOverride = getSeoOverride(language, tool.path || `/${tool.id}`);
  const seoTitle = seoOverride
    ? seoOverride.title
    : contentData?.seoTitle
      ? contentData.seoTitle
      : tool.metaTitle;
  const seoDescription = seoOverride
    ? seoOverride.description
    : contentData?.seoDescription
      ? contentData.seoDescription
      : tool.metaDescription;

  const schemaGraph: any[] = [
    {
      '@type': 'WebApplication',
      '@id': `${toolCanonicalUrl}#webapp`,
      name: `${localizedTool.name} – PDFQuick`,
      url: toolCanonicalUrl,
      applicationCategory: 'UtilityApplication',
      operatingSystem: 'All web browsers',
      inLanguage: langMeta.schemaInLanguage,
      publisher: { '@id': `${baseUrl}/#organization` },
      browserRequirements: 'Requires modern web browser with HTML5 and JavaScript enabled.',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      description: seoDescription,
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${toolCanonicalUrl}#breadcrumbs`,
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: t('breadcrumbs.home'),
          item: language === 'en' ? `${baseUrl}/` : `${baseUrl}${toLocalizedPath('/', language)}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: t('breadcrumbs.tools'),
          item: `${baseUrl}${toLocalizedPath('/tools', language)}`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: localizedTool.name,
          item: toolCanonicalUrl,
        },
      ],
    },
  ];

  if (effectiveSteps && effectiveSteps.length > 0) {
    schemaGraph.push({
      '@type': 'HowTo',
      '@id': `${toolCanonicalUrl}#howto`,
      name:
        language === 'en'
          ? `How to Use ${tool.name}`
          : t('toolLayout.howTo', { tool: localizedTool.name }),
      description: localizedTool.tagline,
      step: effectiveSteps.map((s, idx) => ({
        '@type': 'HowToStep',
        position: idx + 1,
        name: s.title,
        text: s.description,
        url: `${toolCanonicalUrl}#step-${idx + 1}`,
      })),
    });
  }

  const schema = {
    '@context': 'https://schema.org',
    '@graph': schemaGraph,
  };

  const displayH1 = isAr
    ? arData?.seoH1 || localizedTool.name
    : lpTool?.seoH1
      ? lpTool.seoH1
      : language === 'en' && tool.seoH1
        ? tool.seoH1
        : localizedTool.name;

  return (
    <div className="min-h-screen bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={seoTitle}
        description={seoDescription}
        path={`/${tool.id}`}
        schema={schema}
        faqs={resolvedFaqs}
      />

      {/* Unified Light Gradient Header Band with 3D Tool Icon */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-7 sm:pb-9">
          <Breadcrumbs
            items={[
              { label: t('breadcrumbs.tools'), href: '/tools' },
              { label: localizedTool.name },
            ]}
          />

          <div className="text-center pt-3 sm:pt-5 max-w-3xl mx-auto">
            <div className="flex flex-wrap items-center justify-center gap-3 mb-3.5">
              <ToolIcon name={tool.iconName} size="xl" />
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#065F46]">
                <ShieldCheck className="w-4 h-4 text-[#10B981]" />
                <span>{t('header.privacyBadge')}</span>
              </div>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {displayH1}
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl mx-auto">
              {localizedTool.tagline}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* Interactive Tool Container */}
        <div className="max-w-4xl mx-auto mb-10">{children}</div>

        {/* Concise AEO Direct Answer Card */}
        {effectiveDirectAnswer && (
          <section
            aria-label={t('toolLayout.directAnswerAria')}
            className="pq-card p-6 sm:p-7 my-8 max-w-4xl mx-auto text-start border-s-4 border-s-[#2563EB]"
          >
            <div className="flex items-center gap-2.5 mb-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#0F172A]">
                {effectiveDirectHeading ||
                  (language === 'en'
                    ? `What Does ${tool.name} Do Online Without Uploading Files?`
                    : t('toolLayout.directAnswerFallback', { tool: localizedTool.name }))}
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-[#334155] leading-relaxed">
              {effectiveDirectAnswer}
            </p>
          </section>
        )}

        {/* Step-by-Step Guide (Separates Tool Controls from Ad Area) */}
        <section className="pq-card p-6 sm:p-8 my-8 max-w-4xl mx-auto">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              {language === 'en'
                ? `How Do I Use ${tool.name} Locally in 3 Steps?`
                : t('toolLayout.howToSteps', { tool: localizedTool.name })}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {effectiveSteps.map((s, idx) => (
              <div
                key={idx}
                className="flex flex-col p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]"
              >
                <span
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3 shadow-xs ${
                    STEP_BADGE_CLASSES[idx % STEP_BADGE_CLASSES.length]
                  }`}
                >
                  {idx + 1}
                </span>
                <h3 className="text-sm font-bold text-[#0F172A] mb-1">{s.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{s.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Practical Use Cases across US, UK, Canada & Australia */}
        {effectiveUseCases && effectiveUseCases.length > 0 && (
          <section className="pq-card p-6 sm:p-8 my-8 max-w-4xl mx-auto text-start">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center">
                <Globe2 className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                {language === 'en'
                  ? `Where Is ${tool.name} Used Across the US, UK, Canada & Australia?`
                  : t('toolLayout.useCasesToolHeading', { tool: localizedTool.name })}
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {effectiveUseCases.map((uc, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl"
                >
                  <div className="flex items-center gap-2 mb-1.5">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border ${
                        REGION_BADGE_CLASSES[uc.region]
                      }`}
                    >
                      {t(`region.${uc.region}`)}
                    </span>
                    <h3 className="text-xs sm:text-sm font-bold text-[#0F172A]">{uc.title}</h3>
                  </div>
                  <p className="text-xs text-[#64748B] leading-relaxed">{uc.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Technical Details & Honest Capabilities / Limitations */}
        <section className="pq-card p-6 sm:p-8 my-8 max-w-4xl mx-auto text-start">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-[#F5F3FF] border border-[#EDE9FE] text-[#7C3AED] flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
              {language === 'en'
                ? `How Does ${tool.name} Work Technically & What Are Its Limits?`
                : t('toolLayout.techTitleTool', { tool: localizedTool.name })}
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#475569] mb-6 leading-relaxed">
            {effectiveTechIntro || t('toolLayout.techIntro', { tool: localizedTool.name })}
          </p>

          {effectiveSpecsSummary && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5 p-4 rounded-xl bg-[#EFF6FF]/60 border border-[#DBEAFE]">
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                  {t('toolLayout.supportedInputs')}
                </h3>
                <p className="text-xs text-[#0F172A] leading-relaxed">
                  {effectiveSpecsSummary.supportedInputs}
                </p>
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                  {t('toolLayout.sizeMemoryLimit')}
                </h3>
                <p className="text-xs text-[#0F172A] leading-relaxed">
                  {effectiveSpecsSummary.sizeAndMemoryLimit}
                </p>
              </div>
              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#047857] mb-1">
                  {t('toolLayout.privacyGuarantee')}
                </h3>
                <p className="text-xs text-[#0F172A] leading-relaxed">
                  {effectiveSpecsSummary.privacyGuarantee}
                </p>
              </div>
            </div>
          )}

          {effectiveCapabilities && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
              <div className="p-4 rounded-xl bg-[#ECFDF5]/60 border border-[#A7F3D0]">
                <h3 className="text-xs font-bold text-[#065F46] mb-2 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                  <span>
                    {language === 'en'
                      ? `What ${tool.name} Supports`
                      : t('toolLayout.whatSupportsTool', { tool: localizedTool.name })}
                  </span>
                </h3>
                <ul className="space-y-1.5 text-xs text-[#0F172A] leading-relaxed">
                  {effectiveCapabilities.canDo.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#10B981] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-4 rounded-xl bg-[#FFFBEB]/70 border border-[#FDE68A]">
                <h3 className="text-xs font-bold text-[#92400E] mb-2 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-[#D97706] shrink-0" />
                  <span>{t('toolLayout.limitations')}</span>
                </h3>
                <ul className="space-y-1.5 text-xs text-[#0F172A] leading-relaxed">
                  {effectiveCapabilities.limitations.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <span className="text-[#D97706] font-bold">•</span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {effectiveTechDetails.map((item, idx) => (
              <div
                key={idx}
                className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl"
              >
                <h3 className="text-xs font-bold text-[#0F172A] mb-1.5">{item.title}</h3>
                <p className="text-xs text-[#64748B] leading-relaxed">{item.content}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Common Mistakes & Troubleshooting */}
        {effectiveTroubleshooting && effectiveTroubleshooting.length > 0 && (
          <section className="pq-card p-6 sm:p-8 my-8 max-w-4xl mx-auto text-start">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] flex items-center justify-center">
                <Wrench className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#0F172A]">
                {language === 'en'
                  ? `How Can I Fix Common ${tool.name} Mistakes?`
                  : t('toolLayout.troubleshootingTool', { tool: localizedTool.name })}
              </h2>
            </div>

            <div className="space-y-3.5">
              {effectiveTroubleshooting.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl"
                >
                  <h3 className="text-xs sm:text-sm font-bold text-[#0F172A] mb-1">
                    {item.mistake}
                  </h3>
                  <p className="text-xs text-[#475569] leading-relaxed">{item.fix}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Frequently Asked Questions */}
        <FrequentlyAskedQuestions
          faqs={resolvedFaqs}
          idPrefix="faq"
          resetKey={`${tool.id}-${language}`}
          title={
            language === 'en'
              ? `Frequently Asked Questions About ${tool.name}`
              : t('toolLayout.faqsAboutTool', { tool: localizedTool.name })
          }
        />

        {/* Related Tools Navigation */}
        <section className="my-10 max-w-4xl mx-auto">
          <h2 className="text-base font-bold text-[#0F172A] mb-4">{t('toolLayout.relatedTitle')}</h2>
          <div
            className={`grid grid-cols-1 sm:grid-cols-2 ${
              relatedCards.length > 4 ? 'lg:grid-cols-3' : 'md:grid-cols-4'
            } gap-4`}
          >
            {relatedCards.map((relTool) => (
              <Link
                key={relTool.id}
                to={relTool.path}
                className="p-4 bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-2xl pq-card-hover group flex flex-col justify-between text-start"
              >
                <div>
                  <ToolIcon name={relTool.iconName} size="md" className="mb-3" />
                  <h3 className="text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors mb-1">
                    {relTool.name}
                  </h3>
                  <p className="text-xs text-[#64748B] line-clamp-2 leading-relaxed">
                    {relTool.shortDescription}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] mt-3">
                  <span>{t('toolLayout.openTool')}</span>
                  <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
