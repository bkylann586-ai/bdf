import React from 'react';
import { ArrowRight, BookOpen } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { Link } from '../components/Link';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { PUBLISHED_GUIDES, countGuideWords } from '../lib/guidesCatalog';
import { useTranslation } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { toLocalizedPath } from '../lib/router';
import { NotFoundPage } from './NotFoundPage';

export const GuidesIndexPage: React.FC = () => {
  const { t, language } = useTranslation();

  if (language !== 'en' && language !== 'ar') {
    return <NotFoundPage />;
  }

  const isAr = language === 'ar';
  const langMeta = getLanguageMeta(language);
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/guides', language);
  const pageUrl = `${baseUrl}${localizedPath}`;

  const pageTitle = isAr
    ? 'الأدلة الإرشادية العملية لمعالجة ملفات PDF محلياً | PDFQuick'
    : 'Practical Browser PDF Guides & Honest Limits | PDFQuick';
  const pageDescription = isAr
    ? 'أدلة خطوة بخطوة لدمج وضغط وتحويل وحماية وطمس ملفات PDF داخل المتصفح مع اختبارات موثقة وحدود تقنية صريحة لكل أداة.'
    : 'Step-by-step browser PDF workflows covering local assembly, redaction, image conversion, and honest architectural trade-offs without server uploads.';

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${pageUrl}#collection`,
        name: pageTitle,
        url: pageUrl,
        inLanguage: langMeta.schemaInLanguage,
        description: pageDescription,
      },
      {
        '@type': 'ItemList',
        itemListElement: PUBLISHED_GUIDES.map((guide, index) => {
          const localized = isAr ? guide.ar : guide.en;
          return {
            '@type': 'ListItem',
            position: index + 1,
            name: localized.h1,
            url: `${baseUrl}${toLocalizedPath(`/guides/${guide.slug}`, language)}`,
          };
        }),
      },
      buildBreadcrumbSchema(
        [
          { name: t('breadcrumbs.home'), path: toLocalizedPath('/', language) },
          { name: isAr ? 'الأدلة الإرشادية' : 'Guides', path: localizedPath },
        ],
        baseUrl
      ),
    ],
  };

  const hasPublishedGuides = PUBLISHED_GUIDES.length > 0;

  return (
    <div className="flex-1 bg-[var(--pq-bg)] py-8 sm:py-12 px-4 sm:px-6 lg:px-8">
      <SeoMeta
        title={pageTitle}
        description={pageDescription}
        path="/guides"
        schema={hasPublishedGuides ? schema : undefined}
        noindex={!hasPublishedGuides}
        enArOnly
      />

      <div className="max-w-4xl mx-auto">
        <Breadcrumbs
          items={[
            {
              label: isAr ? 'الأدلة الإرشادية' : 'Guides',
            },
          ]}
        />

        <header className="mt-4 pb-8 border-b border-[var(--pq-border)]">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#2563EB] dark:text-[#60A5FA] mb-3">
            <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{isAr ? 'مكتبة الأدلة العملية' : 'Practical Field Guides'}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[var(--pq-text)] leading-tight mb-4">
            {isAr
              ? 'الأدلة الإرشادية العملية لمعالجة ملفات PDF داخل المتصفح'
              : 'Practical Guides for Local Browser PDF Workflows'}
          </h1>

          <p className="text-base sm:text-lg text-[var(--pq-text-muted)] leading-relaxed max-w-3xl">
            {isAr
              ? 'تشرح هذه الأدلة خطوات العمل الفعلية على مستنداتك داخل ذاكرة المتصفح دون رفعها للخوادم، مع توضيح ما لا تستطيع كل أداة فعله وخطوات التحقق التي اختبرناها.'
              : 'Each guide walks through a concrete document workflow in browser memory—spelling out real execution steps, explicit tool limitations, and verifiable local tests.'}
          </p>

          <p className="mt-4 text-xs font-medium text-[var(--pq-text-muted)]">
            <span>{isAr ? 'الكاتب: فريق PDFQuick' : 'Author: PDFQuick Team'}</span>
            <span aria-hidden="true"> · </span>
            <span>
              {isAr
                ? `${PUBLISHED_GUIDES.length} أدلة منشورة`
                : `${PUBLISHED_GUIDES.length} published guides`}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{isAr ? 'دون إعلانات داخل الأدوات' : 'Zero server document uploads'}</span>
          </p>
        </header>

        {hasPublishedGuides ? (
          <section
            aria-label={isAr ? 'قائمة الأدلة المنشورة' : 'Published guides'}
            className="divide-y divide-[var(--pq-border)] mt-2"
          >
            {PUBLISHED_GUIDES.map((guide) => {
              const localized = isAr ? guide.ar : guide.en;
              const targetPath = `/guides/${guide.slug}`;
              const words = countGuideWords(localized);

              return (
                <article
                  key={guide.slug}
                  data-guide-card={guide.slug}
                  className="py-7 sm:py-8 first:pt-6"
                >
                  <div className="text-xs font-medium text-[var(--pq-text-muted)] mb-2">
                    <span>{localized.categoryLabel}</span>
                    <span aria-hidden="true"> · </span>
                    <time dateTime={guide.updatedAt}>
                      {isAr ? `تحديث ${guide.updatedAt}` : `Updated ${guide.updatedAt}`}
                    </time>
                    <span aria-hidden="true"> · </span>
                    <span>{isAr ? `${words} كلمة` : `${words} words`}</span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-bold text-[var(--pq-text)] tracking-tight mb-2.5">
                    <Link
                      to={targetPath}
                      className="hover:text-[#2563EB] dark:hover:text-[#60A5FA] transition-colors"
                    >
                      {localized.h1}
                    </Link>
                  </h2>

                  <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed mb-4">
                    {localized.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                    <Link
                      to={targetPath}
                      className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
                    >
                      <span>{isAr ? 'قراءة الدليل الكامل' : 'Read full guide'}</span>
                      <ArrowRight className="w-4 h-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>

                    {guide.relatedTools[0] && (
                      <Link
                        to={guide.relatedTools[0].path}
                        className="text-xs font-medium text-[var(--pq-text-muted)] hover:text-[#2563EB] dark:hover:text-[#60A5FA] underline underline-offset-4 transition-colors"
                      >
                        {isAr ? guide.relatedTools[0].labelAr : guide.relatedTools[0].labelEn}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <section
            aria-label={isAr ? 'حالة المراجعة' : 'Review Status'}
            className="my-8 p-6 rounded-xl border border-[var(--pq-border)] bg-[var(--pq-surface)]"
          >
            <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
              {isAr
                ? 'تخضع الأدلة الإرشادية حالياً للمراجعة التحريرية قبل النشر، ولا تُفهرس أي مقالة في محركات البحث أو الفهرس العام قبل اعتمادها يدوياً.'
                : 'Practical PDF guides are currently undergoing editorial review prior to publication. Articles stay unindexed and hidden from public navigation until manually approved.'}
            </p>
          </section>
        )}

        <nav
          aria-label={isAr ? 'روابط سريعة' : 'Related quick links'}
          className="mt-6 pt-6 border-t border-[var(--pq-border)] flex flex-wrap items-center justify-between gap-4 text-sm"
        >
          <Link
            to="/tools"
            className="font-semibold text-[#2563EB] dark:text-[#60A5FA] hover:underline"
          >
            {isAr ? 'استعراض جميع أدوات PDF' : 'Browse all browser PDF tools'}
          </Link>
          <Link
            to="/verify"
            className="font-semibold text-[#059669] dark:text-[#34D399] hover:underline"
          >
            {isAr ? 'فحص حركة الشبكة مباشرة (/verify)' : 'Inspect zero-upload network monitor (/verify)'}
          </Link>
        </nav>
      </div>
    </div>
  );
};
