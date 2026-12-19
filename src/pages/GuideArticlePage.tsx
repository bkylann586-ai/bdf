import React from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Link } from '../components/Link';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import {
  PUBLISHED_GUIDES,
  getGuideBySlug,
  isGuidePublishable,
  resolveGuideImageSrc,
} from '../lib/guidesCatalog';
import { useTranslation } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { toLocalizedPath } from '../lib/router';
import { NotFoundPage } from './NotFoundPage';

interface GuideArticlePageProps {
  slug: string;
}

export const GuideArticlePage: React.FC<GuideArticlePageProps> = ({ slug }) => {
  const { t, language } = useTranslation();

  if (language !== 'en' && language !== 'ar') {
    return <NotFoundPage />;
  }

  const guide = getGuideBySlug(slug);
  if (!guide) {
    return <NotFoundPage />;
  }

  const isAr = language === 'ar';
  const isPending = !isGuidePublishable(guide);
  const localized = isAr ? guide.ar : guide.en;
  const authorName = isAr ? guide.authorAr : guide.authorEn;
  const langMeta = getLanguageMeta(language);
  const baseUrl = getProductionBaseUrl();
  const basePath = `/guides/${guide.slug}`;
  const localizedPath = toLocalizedPath(basePath, language);
  const pageUrl = `${baseUrl}${localizedPath}`;

  const schema = isPending
    ? undefined
    : {
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Article',
            '@id': `${pageUrl}#article`,
            headline: localized.h1,
            description: localized.description,
            datePublished: guide.publishedAt,
            dateModified: guide.updatedAt,
            inLanguage: langMeta.schemaInLanguage,
            author: {
              '@type': 'Organization',
              name: authorName,
            },
            publisher: {
              '@id': `${baseUrl}/#organization`,
            },
            mainEntityOfPage: {
              '@type': 'WebPage',
              '@id': pageUrl,
            },
          },
          buildBreadcrumbSchema(
            [
              { name: t('breadcrumbs.home'), path: toLocalizedPath('/', language) },
              {
                name: isAr ? 'الأدلة الإرشادية' : 'Guides',
                path: toLocalizedPath('/guides', language),
              },
              { name: localized.h1, path: localizedPath },
            ],
            baseUrl
          ),
        ],
      };

  return (
    <div className="flex-1 bg-[var(--pq-bg)] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <SeoMeta
        title={localized.title}
        description={localized.description}
        path={basePath}
        schema={schema}
        faqs={isPending ? undefined : localized.faqs}
        noindex={isPending}
        enArOnly
      />

      <div className="max-w-3xl mx-auto">
        <Breadcrumbs
          items={[
            {
              label: isAr ? 'الأدلة الإرشادية' : 'Guides',
              href: '/guides',
            },
            {
              label: localized.h1,
            },
          ]}
        />

        <article
          data-guide-slug={guide.slug}
          data-guide-status={isPending ? 'pending' : 'published'}
          className="mt-4"
        >
          <header className="pb-6 border-b border-[var(--pq-border)]">
            <p className="text-xs font-medium text-[var(--pq-text-muted)] mb-3">
              <span className="font-semibold text-[#2563EB] dark:text-[#60A5FA]">
                {localized.categoryLabel}
              </span>
              <span aria-hidden="true"> · </span>
              <span>{authorName}</span>
              <span aria-hidden="true"> · </span>
              <time dateTime={guide.publishedAt}>
                {isAr ? `نُشر ${guide.publishedAt}` : `Published ${guide.publishedAt}`}
              </time>
              <span aria-hidden="true"> · </span>
              <time dateTime={guide.updatedAt}>
                {isAr ? `حُدِّث ${guide.updatedAt}` : `Updated ${guide.updatedAt}`}
              </time>
            </p>

            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--pq-text)] leading-tight">
              {localized.h1}
            </h1>
          </header>

          {/* Answer-first summary: direct response and immediate path to the relevant tool */}
          <section
            aria-label={isAr ? 'الإجابة المختصرة' : 'Quick answer'}
            className="mt-6 rounded-xl border border-[#BFDBFE] dark:border-[#1D4ED8] bg-[#EFF6FF] dark:bg-[#172554] p-5 sm:p-6 space-y-3"
          >
            <h2 className="text-sm font-bold text-[#1D4ED8] dark:text-[#BFDBFE]">
              {isAr ? 'الإجابة المختصرة' : 'Quick answer'}
            </h2>
            <p className="text-sm sm:text-base text-[#1E293B] dark:text-[#E2E8F0] leading-relaxed">
              {localized.directAnswer}
            </p>
            {guide.relatedTools[0] && (
              <Link
                to={guide.relatedTools[0].path}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1D4ED8] dark:text-[#93C5FD] hover:underline"
              >
                <span>{isAr ? guide.relatedTools[0].labelAr : guide.relatedTools[0].labelEn}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            )}
          </section>

          {/* Practical Opening Scenario */}
          <div className="mt-6 space-y-4 text-base sm:text-[17px] text-[var(--pq-text)] leading-relaxed">
            {localized.openingOutcome.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          {/* Core Sections & Internal Tool Links */}
          <div className="mt-8 space-y-8">
            {localized.sections.map((section, sectionIdx) => (
              <section
                key={sectionIdx}
                className="pt-6 border-t border-[var(--pq-border)] space-y-3.5"
              >
                <h2 className="text-xl sm:text-2xl font-bold text-[var(--pq-text)] tracking-tight">
                  {section.heading}
                </h2>

                {section.paragraphs.map((paragraph, pIdx) => (
                  <p
                    key={pIdx}
                    className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed"
                  >
                    {paragraph}
                  </p>
                ))}

                {section.bullets && section.bullets.length > 0 && (
                  <ul className="list-disc ps-5 space-y-2 text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
                    {section.bullets.map((bullet, bIdx) => (
                      <li key={bIdx}>{bullet}</li>
                    ))}
                  </ul>
                )}

                {section.image && section.image.filename && section.image.alt && (
                  <figure className="pt-2 space-y-2">
                    <img
                      src={resolveGuideImageSrc(guide.slug, section.image.filename)}
                      alt={section.image.alt}
                      width={section.image.width}
                      height={section.image.height}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-auto rounded-lg border border-[var(--pq-border)]"
                    />
                    {section.image.caption && (
                      <figcaption className="text-xs text-[var(--pq-text-muted)]">
                        {section.image.caption}
                      </figcaption>
                    )}
                  </figure>
                )}

                {section.toolLink && (
                  <div className="pt-1">
                    <Link
                      to={section.toolLink.to}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      <span>{section.toolLink.label}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Honest Tool Limitations */}
          <section className="mt-8 pt-6 border-t border-[var(--pq-border)] space-y-3.5">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--pq-text)] tracking-tight">
              {localized.cannotDoHeading}
            </h2>
            <ul className="list-disc ps-5 space-y-2 text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
              {localized.cannotDoItems.map((item, idx) => (
                <li key={idx}>{item}</li>
              ))}
            </ul>
          </section>

          {/* What We Tested */}
          <section className="mt-8 pt-6 border-t border-[var(--pq-border)] space-y-4">
            <h2 className="text-xl sm:text-2xl font-bold text-[var(--pq-text)] tracking-tight">
              {localized.testedHeading}
            </h2>

            <div className="space-y-2.5">
              <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
                {localized.testedSummary}
              </p>
              <ol className="list-decimal ps-5 space-y-2 text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
                {localized.testedSteps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            {localized.manualTested && localized.manualTested.steps.length > 0 && (
              <div className="pt-3 border-t border-[var(--pq-border)] space-y-2.5">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#059669] dark:text-[#34D399]">
                  {localized.manualTested.heading}
                </h3>
                <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
                  {localized.manualTested.summary}
                </p>
                <ol className="list-decimal ps-5 space-y-2 text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
                  {localized.manualTested.steps.map((step, idx) => (
                    <li key={idx}>{step}</li>
                  ))}
                </ol>
              </div>
            )}
          </section>

          {/* Guide FAQs (synced with FAQPage JSON-LD when indexed) */}
          <section
            id="faqs"
            aria-labelledby="guide-faqs-heading"
            className="mt-8 pt-6 border-t border-[var(--pq-border)] space-y-4"
          >
            <h2
              id="guide-faqs-heading"
              className="text-xl sm:text-2xl font-bold text-[var(--pq-text)] tracking-tight"
            >
              {isAr ? 'الأسئلة الشائعة' : 'Frequently Asked Questions'}
            </h2>

            <div className="divide-y divide-[var(--pq-border)] border-t border-b border-[var(--pq-border)]">
              {localized.faqs.map((faq, idx) => (
                <details
                  key={idx}
                  open={idx === 0}
                  className="group py-3.5"
                >
                  <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer flex items-start justify-between gap-4 text-start font-semibold text-sm sm:text-base text-[var(--pq-text)] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors">
                    <span data-faq-question="true">{faq.question}</span>
                    <ChevronDown
                      aria-hidden="true"
                      className="w-4 h-4 text-[var(--pq-text-muted)] shrink-0 mt-1 transition-transform duration-150 group-open:rotate-180"
                    />
                  </summary>
                  <div className="pt-2.5">
                    <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
                      {faq.answer}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        </article>

        {/* Related Tools & Index Navigation (outside <article> prose count) */}
        <aside
          aria-label={isAr ? 'أدوات مرتبطة بهذا الدليل' : 'Related tools for this guide'}
          className="mt-8 p-5 rounded-xl bg-[var(--pq-surface)] border border-[var(--pq-border)] space-y-3"
        >
          <p className="text-xs font-bold uppercase tracking-wider text-[var(--pq-text-muted)]">
            {isAr ? 'الأدوات المذكورة' : 'Referenced Local Tools'}
          </p>
          <div className="flex flex-wrap gap-3">
            {guide.relatedTools.map((tool) => (
              <Link
                key={tool.path}
                to={tool.path}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--pq-border)] bg-[var(--pq-bg)] text-xs font-semibold text-[var(--pq-text)] hover:border-[#2563EB] hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
              >
                <span>{isAr ? tool.labelAr : tool.labelEn}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" aria-hidden="true" />
              </Link>
            ))}
          </div>
          {PUBLISHED_GUIDES.length > 0 && (
            <div className="pt-2 border-t border-[var(--pq-border)] text-xs">
              <Link
                to="/guides"
                className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
              >
                {isAr ? 'العودة إلى فهرس الأدلة' : 'Back to all Practical PDF Guides'}
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
