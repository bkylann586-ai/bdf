import React, { useState } from 'react';
import {
  Landmark,
  ShieldCheck,
  Search,
  X,
  ArrowRight,
  Clock,
  CheckCircle2,
  FileSpreadsheet,
  Lock,
  AlertTriangle,
} from 'lucide-react';
import { searchBankingServices } from '../lib/bankingCatalog';
import {
  getLocalizedBankingServices,
  getLocalizedUsBankGuides,
} from '../lib/bankingCatalogAr';
import { SITE_COUNTS } from '../lib/siteCounts';
import { FINANCIAL_TEMPLATES } from '../lib/financialTemplates';
import { FINANCIAL_TEMPLATES_AR } from '../lib/financialTemplatesAr';
import {
  clearAnalyticsData,
  getAnalyticsSummary,
  isAnalyticsEnabled,
  setAnalyticsEnabled,
} from '../lib/analytics';
import { FaqSchemaItem } from '../lib/faqSchema';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdPlaceholder } from '../components/AdPlaceholder';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { Link } from '../components/Link';
import { EmptySearchIllustration, ToolIcon } from '../components/illustrations/PdfIllustrations';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

const BANKING_HUB_FAQS_EN: FaqSchemaItem[] = [
  {
    question: 'Do Banking & Finance PDF tools upload my bank statements to any server?',
    answer: 'Never. All active PDF merging, splitting, compression, rotation, page numbering, conversion, and watermarking run strictly inside your browser memory sandbox with zero server uploads.',
  },
  {
    question: 'Does PDFQuick require my Chase, Bank of America, or Wells Fargo login?',
    answer: 'No. PDFQuick never connects to bank accounts and never asks for usernames, passwords, PINs, or Open Banking tokens. You work solely with PDF files you already downloaded onto your computer.',
  },
  {
    question: 'Are Financial PDF Form Filler and Document Privacy Redaction live today?',
    answer: `Yes. PDFQuick provides ${SITE_COUNTS.financialWorkflows} dedicated financial tools (Financial PDF Form Filler and Financial Document Privacy & Redaction) plus ${SITE_COUNTS.bankingGuides} step-by-step banking workflow guides linking directly to our ${SITE_COUNTS.coreTools} core PDF tools—running completely locally inside your browser.`,
  },
  {
    question: 'Are the 5 financial worksheet schemas official bank forms?',
    answer: 'No. Personal Financial Information, Income and Expense Statement, Monthly Budget, Business Financial Information, and Beneficiary Information are general-purpose preparation helper schemas and are not official forms issued by any financial institution.',
  },
  {
    question: 'Can PDFQuick alter numbers, dates, or balances on a bank statement?',
    answer: 'No. PDFQuick strictly prohibits bank statement falsification or balance alteration. Our tools only perform legitimate document organization such as combining monthly PDFs, deleting blank pages, rotating scans, compressing sizes, and adding reviewer watermarks.',
  },
];

const BANKING_HUB_FAQS_AR: FaqSchemaItem[] = [
  {
    question: 'هل ترفع أدوات البنوك والمالية كشوفاتي البنكية إلى أي خادم؟',
    answer: 'مطلقاً. تعمل جميع عمليات الدمج والتقسيم والضغط والتدوير والترقيم والعلامات المائية والحجب بالكامل داخل ذاكرة متصفحك دون رفع أي ملف إلى الخوادم.',
  },
  {
    question: 'هل يطلب PDFQuick بيانات الدخول لحساباتي البنكية؟',
    answer: 'لا. لا يتصل الموقع بأي حساب بنكي ولا يطلب أسماء مستخدمين أو كلمات مرور أو رموز تحقق، بل يعالج فقط ملفات PDF الموجودة على جهازك.',
  },
  {
    question: 'هل أداتا تعبئة النماذج المالية وحجب المستندات مفعّلتان الآن؟',
    answer: `نعم. يوفّر PDFQuick ${SITE_COUNTS.financialWorkflows} أداتين ماليتين متخصصتين بالإضافة إلى ${SITE_COUNTS.bankingGuides} أدلة إرشادية مرتبطة بأدوات PDF الـ ${SITE_COUNTS.coreTools} الأساسية وتعمل جميعها محلياً في المتصفح.`,
  },
  {
    question: 'هل قوالب أوراق العمل المالية الخمسة نماذج بنكية رسمية؟',
    answer: 'لا. القوالب الخمسة هي أوراق عمل مساعدة للتنظيم الشخصي والمالي فقط وليست نماذج رسمية صادرة عن أي بنك أو جهة حكومية.',
  },
  {
    question: 'هل يغيّر PDFQuick الأرقام أو التواريخ أو الأرصدة في كشوف الحساب؟',
    answer: 'لا. يمنع الموقع أي تلاعب بالكشوف أو تعديل للأرصدة، وتقتصر وظائفه على التنظيم المشروع مثل الدمج وحذف الصفحات الفارغة وتدوير المسوحات وطمس البيانات الخاصة.',
  },
];

export const BankingFinanceHubPage: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'planned'>('all');
  const [optInLog, setOptInLog] = useState<boolean>(() => isAnalyticsEnabled());
  const [opCount, setOpCount] = useState<number>(() => getAnalyticsSummary().totalOperations);

  const localizedServices = getLocalizedBankingServices(isAr);
  const localizedBankGuides = getLocalizedUsBankGuides(isAr);

  const matchedIds = new Set(searchBankingServices(query).map((s) => s.id));
  const matchedServices = localizedServices.filter((svc) => {
    const filterOk = statusFilter === 'all' ? true : svc.status === statusFilter;
    if (!filterOk) return false;
    if (!query.trim()) return true;
    const q = query.trim().toLowerCase();
    return (
      matchedIds.has(svc.id) ||
      svc.name.toLowerCase().includes(q) ||
      svc.shortDescription.toLowerCase().includes(q) ||
      svc.usUseCases.some((u) => u.toLowerCase().includes(q))
    );
  });

  const handleToggleOptIn = () => {
    const next = !optInLog;
    setAnalyticsEnabled(next);
    setOptInLog(next);
    setOpCount(getAnalyticsSummary().totalOperations);
  };

  const handleClearLog = () => {
    clearAnalyticsData();
    setOpCount(0);
  };

  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/banking-finance', isAr ? 'ar' : 'en');
  const canonicalUrl = `${baseUrl}${localizedPath}`;
  const faqs = isAr ? BANKING_HUB_FAQS_AR : BANKING_HUB_FAQS_EN;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#webpage`,
        name: isAr
          ? 'حزمة أدوات وإرشادات البنوك والمالية PDF | PDFQuick'
          : 'Banking & Finance PDF Workflows – Private | PDFQuick',
        url: canonicalUrl,
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        description: isAr
          ? 'أداتان ماليتان و8 أدلة إرشادية لتنظيم كشوف الحسابات البنكية والإيصالات والنماذج المساعدة داخل متصفحك بخصوصية تامة.'
          : 'US-first and global Banking & Finance PDF toolkit: prepare Chase, Bank of America, Wells Fargo, Citi, and U.S. Bank PDF statements locally in your browser.',
      },
      buildBreadcrumbSchema(
        [
          { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
          { name: isAr ? 'البنوك والمالية' : 'Banking & Finance', path: localizedPath },
        ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={
          isAr
            ? 'أدوات البنوك والمالية PDF: أداتان + 8 أدلة | PDFQuick'
            : 'Banking & Finance PDF Workflows – Private | PDFQuick'
        }
        description={
          isAr
            ? 'نظّم كشوف الحسابات البنكية والإيصالات وأوراق العمل المالية محلياً في المتصفح عبر أداتين متخصصتين و8 أدلة إرشادية دون رفع ملفات.'
            : 'Organize bank statements, financial packets, receipts, and helper worksheets strictly inside browser RAM with zero uploads or bank logins.'
        }
        path="/banking-finance"
        schema={schema}
        faqs={faqs}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10 sm:pb-12">
          <Breadcrumbs items={[{ label: t('nav.bankingFinance') }]} />

          <section className="text-center pt-5 sm:pt-7 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] mb-3">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>{t('banking.badge')}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {t('banking.title')}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed mb-7">
              {t('banking.subtitle')}
            </p>

            {/* Search & Status Filter */}
            <div className="max-w-xl mx-auto space-y-3.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#64748B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={
                    isAr
                      ? 'ابحث في مسارات البنوك والمالية (مثل: دمج، ضغط، حجب، تمويل)...'
                      : 'Search banking tools (e.g. merger, mortgage, Chase, watermark, redaction)...'
                  }
                  aria-label={isAr ? 'البحث في مسارات البنوك والمالية' : 'Search Banking and Finance PDF tools'}
                  className="w-full ps-10 pe-10 py-2.5 min-h-[44px] text-xs sm:text-sm bg-white border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition-all shadow-xs"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery('')}
                    aria-label={t('tools.searchClear')}
                    className="p-1.5 text-[#64748B] hover:text-[#0F172A] absolute end-2.5 top-1/2 -translate-y-1/2 rounded-lg cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-xl border transition-colors cursor-pointer tabular-nums ${
                    statusFilter === 'all'
                      ? 'bg-[#0F172A] text-white border-[#0F172A]'
                      : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB]/40 hover:text-[#0F172A]'
                  }`}
                >
                  {isAr
                    ? `${SITE_COUNTS.financialWorkflows} أداتان ماليتان + ${SITE_COUNTS.bankingGuides} أدلة إرشادية`
                    : `${SITE_COUNTS.financialWorkflows} Financial Tools + ${SITE_COUNTS.bankingGuides} Banking Guides`}
                </button>
                <Link
                  to="/banking/financial-pdf-form-filler"
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-xl border bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0] hover:border-[#10B981] transition-colors"
                >
                  <span>{t('banking.formFillerTitle')}</span>
                </Link>
                <Link
                  to="/banking/financial-document-privacy"
                  className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[38px] text-xs font-semibold rounded-xl bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] text-white transition-all"
                >
                  <span>{t('banking.privacyTitle')}</span>
                </Link>
              </div>
            </div>
          </section>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        {/* Compliance & Integrity Guardrails Banner */}
        <section className="bg-gradient-to-br from-[#0F172A] to-[#102A56] text-white rounded-2xl p-6 sm:p-7 mb-10 shadow-sm relative overflow-hidden">
          <div className="flex items-start gap-3.5 relative">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5 text-[#34D399]" />
            </div>
            <div className="text-xs text-slate-200 leading-relaxed space-y-1.5">
              <p className="font-bold text-white text-sm sm:text-base">
                {isAr
                  ? 'معايير الخصوصية المالية الصارمة وسلامة المستندات'
                  : 'Strict Financial Privacy & Document Integrity Standards'}
              </p>
              <p>
                {isAr ? (
                  <>
                    تعمل أدوات PDFQuick بالكامل داخل ذاكرة متصفحك المؤقتة بحدود أمان متكيفة حسب مواصفات الجهاز. نحن لا نرفع كشوفاتك ولا نطلب كلمات مرور بنكية ولا نخزّن أي ملف في{' '}
                    <code className="bg-white/10 text-[#38BDF8] px-1.5 py-0.5 rounded font-mono">
                      localStorage
                    </code>
                    ، ولا نوفر أي خصائص لتعديل الأرصدة. الملفات المشفرة تُرفض بأمان حتى تفك قفلها محلياً عبر أداة فتح قفل PDF.
                  </>
                ) : (
                  <>
                    PDFQuick executes purely inside your browser tab memory with device-aware RAM limits. We never upload statements, request banking passwords, store files in{' '}
                    <code className="bg-white/10 text-[#38BDF8] px-1.5 py-0.5 rounded font-mono">
                      localStorage
                    </code>
                    , or offer statement-altering/forgery tools. Encrypted statements are cleanly rejected until unlocked locally via Unlock PDF.
                  </>
                )}
              </p>
            </div>
          </div>
        </section>

        {/* Direct Answer Summary (AEO / GEO) */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 mb-10 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] mb-2">
            {isAr
              ? 'كيف تنظّم كشوف حساباتك البنكية بخصوصية دون تسجيل دخول بنكي؟'
              : 'How Do You Organize Bank Statement PDFs Privately Without Bank Logins?'}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {isAr
              ? 'نزّل كشوف حساباتك الشهرية مباشرة من بوابة بنكك، ثم رتّبها أو ادمجها أو اضغطها أو اطمس أرقام الحسابات داخل PDFQuick في ذاكرة المتصفح فقط. لا تُستخدم أي بيانات دخول بنكية أو واجهات ربط مالي أو خوادم تخزين.'
              : 'Download your monthly checking, savings, or card statements directly from your bank portal, then organize, combine, shrink, watermark, or redact them inside PDFQuick in local browser memory. No bank credentials, Open Banking APIs, or remote file servers are used—and encrypted bank files must be unlocked locally first using your valid password.'}
          </p>
        </section>

        {/* Dedicated Flagship Financial Tools Highlight */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-10">
          <Link
            to="/banking/financial-pdf-form-filler"
            className="pq-card pq-card-hover hover:border-[#10B981] p-6 flex items-center gap-4 group"
          >
            <ToolIcon name="FormFiller" size="lg" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-[#0F172A] group-hover:text-[#047857] mb-1">
                {t('banking.formFillerTitle')}
              </h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {t('banking.formFillerDesc')}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#047857] shrink-0 rtl:rotate-180" />
          </Link>

          <Link
            to="/banking/financial-document-privacy"
            className="pq-card pq-card-hover hover:border-[#7C3AED] p-6 flex items-center gap-4 group"
          >
            <ToolIcon name="PrivacyRedact" size="lg" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-bold text-[#0F172A] group-hover:text-[#7C3AED] mb-1">
                {t('banking.privacyTitle')}
              </h2>
              <p className="text-xs text-[#64748B] leading-relaxed">
                {t('banking.privacyDesc')}
              </p>
            </div>
            <ArrowRight className="w-4 h-4 text-[#7C3AED] shrink-0 rtl:rotate-180" />
          </Link>
        </section>

        {/* 10 Banking & Finance Services Directory */}
        <section className="mb-14">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F0] pb-3.5 mb-6">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#0F172A]">
              {isAr
                ? 'ما مسارات العمل البنكية والمالية المتاحة دون اتصال؟'
                : 'Which Banking & Finance PDF Workflows Can You Run Offline?'}
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs text-[#047857] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isAr
                ? `${SITE_COUNTS.financialWorkflows} أداتان ماليتان + ${SITE_COUNTS.bankingGuides} أدلة إرشادية · 100% محلياً`
                : `${SITE_COUNTS.financialWorkflows} Financial Tools + ${SITE_COUNTS.bankingGuides} Guides · 100% Client-Side`}
            </span>
          </div>

          {matchedServices.length === 0 ? (
            <div className="bg-white border border-[#E2E8F0] rounded-2xl p-10 text-center">
              <EmptySearchIllustration className="w-36 h-28 mx-auto mb-4" />
              <p className="text-sm font-medium text-[#17243A] mb-1">
                {isAr
                  ? `لم تتطابق أي مسارات بنكية مع "${query}".`
                  : `No banking workflows matched “${query}”.`}
              </p>
              <p className="text-xs text-[#64748B] mb-5">
                {isAr
                  ? `جرّب كلمة بحث مالية أخرى أو أعد ضبط الفلاتر لعرض جميع الأدوات المالية والأدلة الإرشادية.`
                  : `Try another financial keyword or reset filters to browse all ${SITE_COUNTS.financialWorkflows} financial tools and ${SITE_COUNTS.bankingGuides} banking guides.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setStatusFilter('all');
                }}
                className="px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl cursor-pointer transition-colors"
              >
                {isAr ? 'إعادة ضبط البحث' : 'Reset filters'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {matchedServices.map((svc) => {
                const isActive = svc.status === 'active';
                const isGuide = svc.linkedToolIds.length > 0;
                return (
                  <div
                    key={svc.id}
                    className={`bg-white border rounded-2xl p-6 shadow-[0_1px_3px_rgba(16,42,86,0.04)] flex flex-col justify-between transition-all ${
                      isActive
                        ? 'border-[#E2E8F0] hover:border-[#2563EB] hover:shadow-sm'
                        : 'border-amber-200/80 bg-amber-50/20'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3.5">
                        <div className="flex items-center gap-3">
                          <span className="w-8 h-8 rounded-lg bg-[#102A56] text-[#38BDF8] font-mono text-xs font-bold flex items-center justify-center shrink-0">
                            {svc.number}
                          </span>
                          <h3 className="text-base font-bold text-[#17243A]">
                            {svc.name}
                          </h3>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold shrink-0 ${
                            !isActive
                              ? 'bg-amber-100 text-amber-800 border border-amber-300'
                              : isGuide
                                ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {isActive ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          <span>
                            {!isActive
                              ? t('banking.statusPlanned')
                              : isGuide
                                ? t('banking.guideBadge')
                                : t('banking.statusActive')}
                          </span>
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed mb-4">
                        {svc.shortDescription}
                      </p>

                      <ul className="space-y-1.5 text-xs text-[#64748B] mb-5">
                        {svc.usUseCases.map((uc, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                            <span>{uc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
                      <Link
                        to={svc.primaryPath}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                          isActive
                            ? 'text-[#2563EB] hover:text-[#1D4ED8]'
                            : 'text-amber-800 hover:text-amber-950'
                        }`}
                      >
                        <span>
                          {isAr
                            ? isActive
                              ? 'فتح الأداة المفعّلة'
                              : 'عرض تفاصيل المرحلة'
                            : isActive
                              ? 'Open Active Tool'
                              : 'View Phase 2 Architecture'}
                        </span>
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </Link>

                      {svc.secondaryLinks && svc.secondaryLinks.length > 0 && (
                        <div className="flex flex-wrap items-center gap-2">
                          {svc.secondaryLinks.map((sec) => (
                            <Link
                              key={sec.path}
                              to={sec.path}
                              className="text-[11px] font-medium text-[#64748B] hover:text-[#2563EB] underline"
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
          )}
        </section>

        {/* Ad Placeholder Buffered Properly Between Major Sections */}
        <div className="my-10 py-2 px-2 sm:px-10">
          <AdPlaceholder />
        </div>

        {/* US Bank Statement Guides Section */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-10 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center">
                <Landmark className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
                {isAr
                  ? 'أدلة إعداد كشوف البنوك الأمريكية بصيغة PDF'
                  : 'US Bank Statement Preparation Guides'}
              </h2>
            </div>
            <Link
              to="/banking/us-banks"
              className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
            >
              <span>{isAr ? 'مقارنة الأدلة الخمسة كاملة' : 'Compare All 5 US Bank Guides'}</span>
              <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
            </Link>
          </div>

          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed mb-6">
            {isAr
              ? 'أدلة مستقلة توضّح كيفية تنظيم كشوف الحسابات الشهرية المصدّرة بصيغة PDF من كبرى البنوك الأمريكية للتمويل والضرائب — دون أي ارتباط رسمي ودون طلب بيانات دخول.'
              : 'Independent workflow guides showing how customers organize monthly PDF exports from major US banks for mortgages, SBA financing, and tax filing—with zero official affiliation, zero bank logos, and zero credential access.'}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {localizedBankGuides.map((bank) => (
              <Link
                key={bank.slug}
                to={bank.path}
                className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-white rounded-xl transition-all group flex flex-col justify-between"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#17243A] group-hover:text-[#2563EB] mb-1.5">
                    {bank.bankName}
                  </h3>
                  <p className="text-[11px] text-[#64748B] leading-relaxed line-clamp-3">
                    {bank.commonStatementTasks[0]}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#2563EB] mt-3">
                  <span>{isAr ? 'فتح الدليل' : 'Open guide'}</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5 transition-transform" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Financial Helper Templates Structure Preview */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-10 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center">
                <FileSpreadsheet className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
                {isAr
                  ? '5 قوالب مالية تفاعلية جاهزة للتعبئة والتصدير إلى PDF'
                  : '5 Fillable Financial Helper Templates (Interactive PDF Export Live)'}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/banking/financial-pdf-form-filler"
                className="text-xs font-semibold text-emerald-700 hover:underline inline-flex items-center gap-1"
              >
                <span>{isAr ? 'فتح أداة تعبئة النماذج' : 'Open Form Filler Tool'}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
              <Link
                to="/banking/financial-templates"
                className="text-xs font-semibold text-[#2563EB] hover:underline inline-flex items-center gap-1"
              >
                <span>{isAr ? 'استعراض هيكل الحقول' : 'Inspect Field Schemas'}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>

          <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900 mb-5">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              {isAr
                ? 'قوالب تنظيم مساعدة فقط — ليست نماذج رسمية لأي بنك أو جهة ضريبية. عبّئها وصدّرها بمقاس A4 أو US Letter مباشرة في متصفحك.'
                : 'Helper preparation templates only—NOT official bank or IRS forms. Fill and export as US Letter or A4 PDFs directly in your browser.'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FINANCIAL_TEMPLATES.map((tpl) => {
              const arTpl = isAr ? FINANCIAL_TEMPLATES_AR[tpl.id] : null;
              return (
                <Link
                  key={tpl.id}
                  to={`/banking/financial-pdf-form-filler?template=${tpl.id}`}
                  className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] hover:border-[#2563EB] hover:bg-white rounded-xl transition-all group"
                >
                  <h3 className="text-sm font-bold text-[#17243A] group-hover:text-[#2563EB] mb-1">
                    {arTpl ? arTpl.name : tpl.name}
                  </h3>
                  <p className="text-xs text-[#64748B] leading-relaxed mb-2.5">
                    {arTpl ? arTpl.shortSummary : tpl.shortSummary}
                  </p>
                  <span className="text-[11px] font-mono text-[#2563EB] font-semibold">
                    {isAr
                      ? `تعبئة وتصدير (${tpl.sections.length} أقسام) ←`
                      : `Fill & Export (${tpl.sections.length} sections) →`}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Optional Privacy-Preserving Local Log Control */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 my-10 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-bold text-[#102A56] mb-1">
                {t('banking.optionalLogTitle')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {t('banking.optionalLogDesc')}{' '}
                {optInLog
                  ? isAr
                    ? `(عمليات محلية مسجلة: ${opCount})`
                    : `(Recorded local tool runs: ${opCount})`
                  : isAr
                    ? '(معطّل حالياً — صفر إدخالات في localStorage)'
                    : '(Currently disabled — zero localStorage entries written)'}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleToggleOptIn}
                className={`px-4 py-2 min-h-[38px] text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
                  optInLog
                    ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700'
                    : 'bg-[#F4F7FB] text-[#17243A] border-[#E2E8F0] hover:border-[#2563EB]/40'
                }`}
              >
                {optInLog
                  ? isAr
                    ? 'إيقاف العداد المحلي'
                    : 'Disable Local Counters'
                  : t('banking.optionalLogEnable')}
              </button>
              {optInLog && (
                <button
                  type="button"
                  onClick={handleClearLog}
                  className="px-3.5 py-2 min-h-[38px] text-xs font-semibold text-[#64748B] bg-white border border-[#E2E8F0] hover:bg-[#F4F7FB] rounded-xl cursor-pointer"
                >
                  {t('banking.optionalLogClear')}
                </button>
              )}
            </div>
          </div>
        </section>

        {/* FAQs */}
        <FrequentlyAskedQuestions
          faqs={faqs}
          idPrefix="banking-hub-faq"
          resetKey={`banking-hub-${language}`}
          title={t('toolLayout.faqsTitle')}
        />
      </div>
    </div>
  );
};
