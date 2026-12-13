import React from 'react';
import { CalendarClock, ExternalLink, Scale, ShieldCheck } from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { Link } from '../components/Link';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import {
  COMPETITOR_COMPARISONS,
  COMPETITOR_COMPARISON_LIST,
  type CompetitorComparisonId,
} from '../lib/competitorComparisons';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

export interface CompareCompetitorPageProps {
  comparisonId: CompetitorComparisonId;
}

export const CompareCompetitorPage: React.FC<CompareCompetitorPageProps> = ({ comparisonId }) => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const spec = COMPETITOR_COMPARISONS[comparisonId];
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath(spec.path, isAr ? 'ar' : 'en');
  const pageUrl = `${baseUrl}${localizedPath}`;

  const pageTitle = isAr ? spec.titleAr : spec.titleEn;
  const pageDescription = isAr ? spec.descriptionAr : spec.descriptionEn;
  const hasTodo = spec.rows.some((row) =>
    [row.pdfQuickEn, row.pdfQuickAr, row.competitorEn, row.competitorAr].some((cell) =>
      /\bTODO\b/i.test(cell)
    )
  );
  const rawFaqs = isAr ? spec.faqsAr : spec.faqsEn;
  const faqs = hasTodo
    ? rawFaqs.filter(
        (item) =>
          !/last reviewed|آخر مراجعة/i.test(item.question) &&
          !/last reviewed|آخر مراجعة/i.test(item.answer)
      )
    : rawFaqs;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: pageTitle,
        url: pageUrl,
        ...(hasTodo ? {} : { dateModified: spec.lastReviewedDate }),
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        description: pageDescription,
      },
      buildBreadcrumbSchema(
        isAr
          ? [
              { name: 'الرئيسية', path: '/ar' },
              { name: 'كيف نحمي خصوصيتك', path: '/ar/how-we-protect-privacy' },
              { name: `PDFQuick مقابل ${spec.competitorName}`, path: localizedPath },
            ]
          : [
              { name: 'Home', path: '/' },
              { name: 'How We Protect Privacy', path: '/how-we-protect-privacy' },
              { name: `PDFQuick vs ${spec.competitorName}`, path: localizedPath },
            ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="bg-[var(--pq-bg-subtle)] min-h-screen py-10 sm:py-14">
      <SeoMeta
        title={pageTitle}
        description={pageDescription}
        path={spec.path}
        noindex
        schema={schema}
        faqs={faqs}
      />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Breadcrumbs
          items={[
            { label: isAr ? 'الرئيسية' : 'Home', href: '/' },
            { label: isAr ? 'حماية الخصوصية' : 'Privacy Architecture', href: '/how-we-protect-privacy' },
            { label: isAr ? `PDFQuick مقابل ${spec.competitorName}` : `PDFQuick vs ${spec.competitorName}` },
          ]}
        />

        <header className="pq-card p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-[#1D4ED8] dark:text-blue-300 text-xs font-semibold">
              <Scale className="w-3.5 h-3.5" />
              <span>{isAr ? 'مقارنة محايدة' : 'Neutral Comparison'}</span>
            </span>

            {!hasTodo && (
              <span
                data-testid="compare-last-reviewed"
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] text-[var(--pq-text)] text-xs font-mono"
              >
                <CalendarClock className="w-3.5 h-3.5 text-[var(--pq-text-muted)]" />
                <span>
                  {isAr ? `آخر مراجعة: ${spec.lastReviewedDate}` : `Last reviewed: ${spec.lastReviewedDate}`}
                </span>
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--pq-text)] tracking-tight">
            {isAr ? spec.h1Ar : spec.h1En}
          </h1>

          <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
            {isAr ? spec.introAr : spec.introEn}
          </p>

          <div
            data-testid="compare-official-verify-notice"
            className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs sm:text-sm text-amber-950 dark:text-amber-200 flex items-start gap-2.5"
          >
            <ExternalLink className="w-4 h-4 shrink-0 mt-0.5 text-amber-700 dark:text-amber-300" />
            <p className="leading-relaxed">
              {isAr
                ? `ملاحظة دقة البيانات: جميع الخانات الموسومة بـ TODO لم تُفترض أو تُخمَّن. تحقق من الموقع الرسمي للمنافس (${spec.officialDomainLabel}) للاطلاع على أحدث الحدود والأسعار وسياسات الخصوصية.`
                : `Verification notice: Cells marked TODO are intentionally left unassumed rather than guessed. Verify on the competitor's official website (${spec.officialDomainLabel}) for live quotas, pricing, and server retention policies.`}
            </p>
          </div>
        </header>

        {/* Neutral Comparison Table */}
        <section className="pq-card p-6 sm:p-8 space-y-4">
          <h2 className="text-lg sm:text-xl font-bold text-[var(--pq-text)]">
            {isAr
              ? `جدول المقارنة المحايدة: PDFQuick مقابل ${spec.competitorName}`
              : `Side-by-Side Comparison Table: PDFQuick vs ${spec.competitorName}`}
          </h2>

          <div className="overflow-x-auto border border-[var(--pq-border)] rounded-xl">
            <table className="w-full text-xs sm:text-sm text-start border-collapse">
              <thead className="bg-[var(--pq-bg-subtle)] border-b border-[var(--pq-border)]">
                <tr>
                  <th className="py-3 px-4 font-bold text-[var(--pq-text)] w-1/5">
                    {isAr ? 'المعيار' : 'Criterion'}
                  </th>
                  <th className="py-3 px-4 font-bold text-[#047857] dark:text-emerald-300 w-2/5">
                    PDFQuick
                  </th>
                  <th className="py-3 px-4 font-bold text-[var(--pq-text)] w-2/5">
                    {spec.competitorName}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--pq-border)]">
                {spec.rows.map((row) => (
                  <tr key={row.id} className="align-top">
                    <th scope="row" className="py-3.5 px-4 font-semibold text-[var(--pq-text)]">
                      {isAr ? row.labelAr : row.labelEn}
                    </th>
                    <td className="py-3.5 px-4 text-[var(--pq-text-muted)] leading-relaxed">
                      {isAr ? row.pdfQuickAr : row.pdfQuickEn}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--pq-text-muted)] leading-relaxed font-normal">
                      {isAr ? row.competitorAr : row.competitorEn}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Neutral Decision Guidance + Links */}
        <section className="pq-card p-6 sm:p-8 space-y-4">
          <h2 className="text-lg font-bold text-[var(--pq-text)]">
            {isAr ? 'كيف تختار الأنسب لاحتياجك؟' : 'How to Decide Which Fits Your Workflow'}
          </h2>

          <ul className="space-y-2.5 text-xs sm:text-sm text-[var(--pq-text-muted)] list-disc list-inside leading-relaxed">
            {(isAr ? spec.whenToCheckAr : spec.whenToCheckEn).map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>

          <div className="pt-2 flex flex-wrap gap-3">
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{isAr ? 'تحقق من الشبكة محلياً (/verify)' : 'Verify Network Calls Live (/verify)'}</span>
            </Link>
            <Link
              to="/how-we-protect-privacy"
              className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[var(--pq-bg-subtle)] hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-[var(--pq-border)] text-xs sm:text-sm font-semibold text-[var(--pq-text)] transition-colors"
            >
              <span>{isAr ? 'كيف نحمي خصوصيتك' : 'How We Protect Your Privacy'}</span>
            </Link>
            <Link
              to="/tools"
              className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[var(--pq-bg-subtle)] hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-[var(--pq-border)] text-xs sm:text-sm font-semibold text-[var(--pq-text)] transition-colors"
            >
              <span>{isAr ? 'استعراض جميع الأدوات' : 'Browse All Tools'}</span>
            </Link>
          </div>
        </section>

        {/* Cross-links to other comparisons */}
        <section className="pq-card p-6 sm:p-8 space-y-3">
          <h2 className="text-base font-bold text-[var(--pq-text)]">
            {isAr ? 'مقارنات محايدة أخرى' : 'Other Neutral Comparisons'}
          </h2>
          <div className="flex flex-wrap gap-3">
            {COMPETITOR_COMPARISON_LIST.map((other) => (
              <Link
                key={other.id}
                to={other.path}
                className={`px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  other.id === spec.id
                    ? 'bg-[#2563EB] text-white border-[#2563EB]'
                    : 'bg-[var(--pq-bg-subtle)] border-[var(--pq-border)] text-[var(--pq-text)] hover:border-[#2563EB]'
                }`}
              >
                {isAr ? `PDFQuick مقابل ${other.competitorName}` : `PDFQuick vs ${other.competitorName}`}
              </Link>
            ))}
          </div>
        </section>

        <FrequentlyAskedQuestions
          faqs={faqs}
          title={
            isAr
              ? `الأسئلة الشائعة: PDFQuick مقابل ${spec.competitorName}`
              : `FAQ: PDFQuick vs ${spec.competitorName}`
          }
          idPrefix={`compare-${spec.id}`}
          resetKey={`${spec.id}-${language}`}
        />
      </div>
    </div>
  );
};
