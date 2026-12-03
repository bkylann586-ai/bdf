import React from 'react';
import { Landmark, ShieldCheck, ArrowRight, CheckCircle2, Info } from 'lucide-react';
import { getLocalizedUsBankGuide, getLocalizedUsBankGuides } from '../lib/bankingCatalogAr';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdPlaceholder } from '../components/AdPlaceholder';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { Link } from '../components/Link';
import { UsBankSlug } from '../types';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

interface UsBankDetailPageProps {
  bankSlug: UsBankSlug;
}

export const UsBankDetailPage: React.FC<UsBankDetailPageProps> = ({ bankSlug }) => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const guide = getLocalizedUsBankGuide(bankSlug, isAr);
  const otherBanks = getLocalizedUsBankGuides(isAr).filter((b) => b.slug !== guide.slug);

  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath(guide.path, isAr ? 'ar' : 'en');
  const canonicalUrl = `${baseUrl}${localizedPath}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${canonicalUrl}#webpage`,
        name: guide.metaTitle,
        url: canonicalUrl,
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        description: guide.metaDescription,
      },
      buildBreadcrumbSchema(
        [
          { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
          { name: isAr ? 'البنوك والمالية' : 'Banking & Finance', path: isAr ? '/ar/banking-finance' : '/banking-finance' },
          { name: isAr ? 'البنوك الأمريكية' : 'US Banks', path: isAr ? '/ar/banking/us-banks' : '/banking/us-banks' },
          { name: guide.bankName, path: localizedPath },
        ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={guide.metaTitle}
        description={guide.metaDescription}
        path={guide.path}
        schema={schema}
        faqs={guide.faqs}
      />

      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs
            items={[
              { label: t('nav.bankingFinance'), href: '/banking-finance' },
              { label: isAr ? 'البنوك الأمريكية' : 'US Banks', href: '/banking/us-banks' },
              { label: guide.bankName },
            ]}
          />

          <section className="pt-5 max-w-3xl text-start">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] mb-3">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>
                {isAr
                  ? 'معالجة محلية 100% داخل المتصفح · دليل مستقل'
                  : '100% Client-Side Workflow · Independent Guide'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {guide.headline}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              {guide.overview}
            </p>
          </section>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 mb-6 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] mb-2">
            {isAr
              ? `كيف تنظّم كشوف ${guide.bankName} بصيغة PDF بخصوصية تامة؟`
              : `How Do You Organize ${guide.bankName} PDF Statements Privately?`}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-3">
            {isAr
              ? `نزّل كشوف ${guide.bankName} الشهرية إلى جهازك، ثم نظّمها داخل ذاكرة المتصفح باستخدام أدوات الدمج والتقسيم والضغط والحجب في PDFQuick دون إدخال أي بيانات بنكية أو رفع للملفات أو تغيير للأرصدة.`
              : `Download your monthly ${guide.bankName} statement PDFs to your device, then process them locally in browser RAM using PDFQuick Merge PDF, Split PDF, Compress PDF, or Financial Document Privacy Redaction—with zero bank credentials, zero cloud uploads, and zero modifications to underlying ledger numbers.`}
          </p>
          <Link
            to="/redact-pdf"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C3AED] hover:underline"
          >
            <span>
              {isAr
                ? 'طمس أرقام الحسابات بأمان دون اتصال (حجب بيانات PDF)'
                : 'Remove Account Numbers Safely Offline (PDF Redaction)'}
            </span>
            <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
          </Link>
        </section>

        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 sm:p-5 mb-8 flex items-start gap-3">
          <Info className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-amber-900 leading-relaxed">{guide.legalEntityNote}</p>
        </div>

        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 mb-8 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center">
              <Landmark className="w-4 h-4" />
            </div>
            <h2 className="text-lg font-bold text-[#102A56]">
              {isAr
                ? `أبرز مهام تجهيز كشوف ${guide.bankName} بصيغة PDF`
                : `What Are the Most Common ${guide.bankName} Statement PDF Tasks?`}
            </h2>
          </div>
          <ul className="space-y-3 text-xs sm:text-sm text-[#64748B]">
            {guide.commonStatementTasks.map((task, idx) => (
              <li key={idx} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span>{task}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-bold text-[#102A56] mb-4">
            {isAr
              ? `أدوات PDFQuick الموصى بها لملفات ${guide.bankName}`
              : `Recommended In-Browser Tools for ${guide.bankName} PDFs`}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {guide.recommendedWorkflows.map((wf, idx) => (
              <Link
                key={idx}
                to={wf.toolPath}
                className="pq-card pq-card-hover hover:border-[#2563EB] p-5 flex flex-col justify-between group"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB] mb-2">
                    {wf.title}
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed mb-4">
                    {wf.description}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB]">
                  <span>{wf.toolLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        <div className="my-10 py-2 px-2 sm:px-10">
          <AdPlaceholder />
        </div>

        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <h2 className="text-base sm:text-lg font-bold text-[#102A56] mb-2">
            {isAr
              ? `كيف تتعامل مع ملفات ${guide.bankName} المقيّدة بكلمة مرور أو صلاحيات؟`
              : `How Should You Handle Permission-Locked ${guide.bankName} PDFs?`}
          </h2>
          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
            {guide.viewerUnlockTip}
          </p>
        </section>

        <FrequentlyAskedQuestions
          faqs={guide.faqs}
          idPrefix={`bank-${guide.slug}-faq`}
          resetKey={`${guide.slug}-${language}`}
          title={
            isAr
              ? `الأسئلة الشائعة حول كشوف ${guide.bankName} بصيغة PDF`
              : `${guide.bankName} Statement PDF FAQs`
          }
        />

        <section className="my-10">
          <h2 className="text-xs font-bold uppercase tracking-wider text-[#64748B] mb-3">
            {isAr ? 'أدلة البنوك الأمريكية الأخرى' : 'Other US Bank Statement Guides'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {otherBanks.map((b) => (
              <Link
                key={b.slug}
                to={b.path}
                className="p-3.5 bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-xl text-xs font-semibold text-[#0F172A] hover:text-[#2563EB] flex items-center justify-between transition-colors"
              >
                <span>{b.bankName}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
