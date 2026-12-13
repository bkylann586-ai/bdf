import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Info,
  Landmark,
  ShieldCheck,
} from 'lucide-react';
import { getLocalizedUsBankGuides } from '../lib/bankingCatalogAr';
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
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

const US_BANKS_INDEX_FAQS_EN: FaqSchemaItem[] = [
  {
    question: 'Does PDFQuick integrate with Chase, Bank of America, Wells Fargo, Citi, or U.S. Bank APIs?',
    answer:
      'No. PDFQuick is an independent browser PDF utility and has zero API integration, affiliation, or endorsement from any bank. You process only files downloaded directly onto your own computer.',
  },
  {
    question: 'Can PDFQuick modify balances, dates, or transactions inside a bank statement?',
    answer:
      'No. PDFQuick strictly prohibits bank statement falsification or altering balances, transaction amounts, or dates. These workflows cover only legitimate file organization such as combining consecutive monthly PDFs, deleting blank pages, fixing scan orientation, and masking sensitive personal account identifiers.',
  },
  {
    question: 'How should mortgage applicants organize US bank statements for underwriting?',
    answer:
      'Typically US lenders request consecutive full monthly statement PDFs per checking or savings account including all numbered pages. Merge monthly statements chronologically with Merge PDF and compress only if above portal upload limits.',
  },
  {
    question: 'Why do some downloaded bank PDFs fail to open inside PDFQuick?',
    answer:
      'Some bank portals apply owner permission flags or encryption dictionaries to exported statements. For security and accuracy, PDFQuick rejects encrypted PDFs in standard tools and recommends decrypting your authorized copy locally via Unlock PDF first.',
  },
  {
    question: 'What paper size should US financial receipt bundles use?',
    answer:
      'Choose US Letter (8.5 x 11 inches) inside Images to PDF when assembling check photos, branch deposit slips, or paper expense receipts for US lenders and accountants.',
  },
];

const US_BANKS_INDEX_FAQS_AR: FaqSchemaItem[] = [
  {
    question: 'هل يتكامل PDFQuick مع واجهات برمجة Chase أو Bank of America أو Wells Fargo أو Citi أو U.S. Bank؟',
    answer:
      'لا. PDFQuick أداة مستقلة تعمل داخل المتصفح ولا تربطه أي علاقة تقنية أو شراكة أو اعتماد مع أي بنك. أنت تعالج فقط ملفات PDF المحفوظة على جهازك.',
  },
  {
    question: 'هل يسمح PDFQuick بتعديل الأرصدة أو التواريخ أو تزوير كشوف الحسابات؟',
    answer:
      'لا. يمنع PDFQuick منعاً باتاً أي تعديل في أرقام المعاملات أو التواريخ أو الأرصدة. يقتصر هذا الدليل والأدوات على تنظيم الملفات المشروع مثل الدمج الزمني، حذف الصفحات الفارغة، تصحيح اتجاه المسوحات، وطمس أرقام الحسابات الشخصية عند المشاركة.',
  },
  {
    question: 'كيف يُفضل تنظيم كشوف الحسابات البنكية لطلبات التمويل؟',
    answer:
      'عادةً ما تطلب الجهات التمويلية كشوف حساب شهرية متتالية كاملة الترقيم. ادمجها بالتسلسل الزمني عبر أداة دمج PDF، واضغطها فقط عند تجاوز حد البوابة، دون أي تغيير للأرقام.',
  },
  {
    question: 'لماذا ترفض الأدوات القياسية فتح بعض كشوف البنوك المنزّلة؟',
    answer:
      'تضع بعض البوابات البنكية قيود صلاحيات أو تشفير في ملف PDF المُصدَّر. حفاظاً على الأمان، يمكنك فك القفل أولاً عبر أداة فتح قفل PDF محلياً بكلمة مرورك المصرح بها.',
  },
  {
    question: 'ما مقاس الورق الأنسب لتجميع صور الإيصالات المالية للبنوك الأمريكية؟',
    answer:
      'اختر مقاس US Letter (8.5 × 11 إنش) داخل أداة تحويل الصور إلى PDF عند تجهيز صور الشيكات أو قسائم الإيداع، أو ISO A4 للطباعة القياسية الدولية.',
  },
];

export const UsBanksIndexPage: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/banking/us-banks', isAr ? 'ar' : 'en');
  const canonicalUrl = `${baseUrl}${localizedPath}`;
  const bankGuides = getLocalizedUsBankGuides(isAr);
  const faqs = isAr ? US_BANKS_INDEX_FAQS_AR : US_BANKS_INDEX_FAQS_EN;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': `${canonicalUrl}#webpage`,
        name: isAr
          ? 'الدليل الموحد لكشوف البنوك الأمريكية PDF | PDFQuick'
          : 'Unified US Bank Statement PDF Guide – PDFQuick',
        url: canonicalUrl,
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        description: isAr
          ? 'دليل مستقل وموحد لتنظيم كشوف الحسابات البنكية بصيغة PDF لعملاء البنوك الأمريكية الخمسة محلياً في المتصفح.'
          : 'Independent unified guide for organizing downloaded monthly PDF statements across five major US banks locally in your browser.',
      },
      buildBreadcrumbSchema(
        [
          { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
          {
            name: isAr ? 'البنوك والمالية' : 'Banking & Finance',
            path: isAr ? '/ar/banking-finance' : '/banking-finance',
          },
          {
            name: isAr ? 'دليل البنوك الأمريكية الموحد' : 'Unified US Bank Statement Guide',
            path: localizedPath,
          },
        ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="flex-1 bg-[var(--pq-bg-subtle)] pb-16">
      <SeoMeta
        title={
          isAr
            ? 'الدليل الموحد لكشوف البنوك الأمريكية PDF – Chase وBofA وWells Fargo وCiti وU.S. Bank | PDFQuick'
            : 'Unified US Bank Statement PDF Guide – Chase, BofA, Wells Fargo, Citi, U.S. Bank | PDFQuick'
        }
        description={
          isAr
            ? 'دليل مستقل واحد يجمع إرشادات تنظيم كشوف حسابات PDF لعملاء Chase وBank of America وWells Fargo وCiti وU.S. Bank محلياً دون رفع ملفات.'
            : 'One unified, independent privacy-first guide covering how to merge, rotate, compress, and organize downloaded PDF statements from Chase, Bank of America, Wells Fargo, Citi, and U.S. Bank.'
        }
        path="/banking/us-banks"
        schema={schema}
        faqs={faqs}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[var(--pq-border)]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs
            items={[
              { label: t('nav.bankingFinance'), href: '/banking-finance' },
              {
                label: isAr
                  ? 'دليل كشوف البنوك الأمريكية الموحد'
                  : 'Unified US Bank Statement Guide',
              },
            ]}
          />

          <div className="text-center pt-5 sm:pt-7 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-xs font-semibold text-[#1D4ED8] dark:text-blue-300 mb-3">
              <Landmark className="w-4 h-4 text-[#10B981]" />
              <span>
                {isAr
                  ? 'غير تابع لأي بنك · دليل مستقل موحّد'
                  : 'Not Affiliated With Any Bank · Independent Unified Guide'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[var(--pq-text)] tracking-tight mb-3">
              {isAr
                ? 'الدليل الموحد لكشوف البنوك الأمريكية بصيغة PDF'
                : 'Unified US Bank Statement PDF Guide'}
            </h1>
            <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
              {isAr
                ? 'مرجع واحد متكامل لتنظيم ودمج وفك قفل الكشوف الشهرية وصور الشيكات المصدّرة من كبرى البنوك الأمريكية — داخل ذاكرة متصفحك فقط.'
                : 'One unified reference for organizing downloaded monthly PDF statements, check copies, and tax summaries across five major US institutions—exclusively in browser memory.'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start space-y-8">
        {/* Prominent Top Independence & Anti-Alteration Disclaimer */}
        <section
          data-testid="us-banks-disclaimer"
          aria-label={isAr ? 'إخلاء المسؤولية الرسمي' : 'Official Disclaimer'}
          className="rounded-2xl border-2 border-amber-300 dark:border-amber-700 bg-amber-50 dark:bg-amber-950/45 p-5 sm:p-6 flex items-start gap-3.5 shadow-sm"
        >
          <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-900/70 text-amber-800 dark:text-amber-200 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5 text-xs sm:text-sm text-amber-950 dark:text-amber-100 leading-relaxed">
            <p className="font-extrabold text-sm sm:text-base">
              {isAr
                ? 'غير تابع لأي بنك، دليل مستقل'
                : 'Not affiliated with any bank — Independent Guide'}
            </p>
            <p>
              {isAr
                ? 'تُعد أسماء JPMorgan Chase وBank of America وWells Fargo وCitibank وU.S. Bank علامات تجارية لأصحابها، ولا يربط PDFQuick أي شراكة أو اعتماد أو اتصال برمجي بها. تقتصر هذه الأدوات على التنظيم المشروع للملفات المصدّرة (كالدمج الزمني وتصحيح الاتجاه وطمس أرقام الحسابات الخاصة)، ولا يدعم الموقع مطلقاً تعديل الأرصدة أو الأرقام أو التواريخ في كشوف الحسابات.'
                : 'JPMorgan Chase, Bank of America, Wells Fargo, Citibank, and U.S. Bank are trademarks of their respective owners; PDFQuick has zero affiliation, endorsement, or portal connectivity with any institution. Our tools strictly organize your already-downloaded PDFs (chronological merging, orientation fixes, compression, or personal account-number redaction) and never support altering balances, transaction amounts, or dates.'}
            </p>
          </div>
        </section>

        {/* Quick Bank Jump Navigation */}
        <nav
          aria-label={isAr ? 'الانتقال السريع حسب البنك' : 'Quick jump by institution'}
          className="pq-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
        >
          <span className="text-xs font-bold uppercase tracking-wider text-[var(--pq-text-muted)]">
            {isAr ? 'انتقل إلى القسم:' : 'Jump to bank section:'}
          </span>
          <div className="flex flex-wrap gap-2">
            {bankGuides.map((bank) => (
              <a
                key={bank.slug}
                href={`#${bank.slug}`}
                className="px-3.5 py-2 rounded-xl bg-[var(--pq-bg-subtle)] hover:border-[#2563EB] border border-[var(--pq-border)] text-xs font-bold text-[var(--pq-text)] transition-colors"
              >
                {bank.bankName}
              </a>
            ))}
          </div>
        </nav>

        {/* Overview Summary */}
        <section className="pq-card p-6 space-y-2.5">
          <h2 className="text-base sm:text-lg font-bold text-[var(--pq-text)]">
            {isAr
              ? 'كيف تجهّز كشوف حساباتك البنكية بصيغة PDF لملفات التمويل والضرائب؟'
              : 'How to Prepare Downloaded US Bank Statement PDFs for Mortgages & Taxes'}
          </h2>
          <p className="text-xs sm:text-sm text-[var(--pq-text-muted)] leading-relaxed">
            {isAr
              ? 'حمّل كشوفك الشهرية مباشرةً من بوابة البنك، ادمج الأشهر المتتالية زمنياً عبر دمج PDF، أزل الصفحات الفارغة أو الترويجية عند اللزوم، أو اطمس أرقام الحسابات الخاصة عبر أداة الطمس الآمن (يتم تسطيح الصفحات إلى صور) — بالكامل في ذاكرة متصفحك ودون تغيير أي أرصدة.'
              : 'Download monthly statement PDFs directly from your bank portal, combine consecutive months chronologically with Merge PDF, remove unneeded blank or promotional sheets if permitted, or mask private account numbers offline via Secure Redaction (pages are flattened to images)—all inside browser RAM without altering statement figures.'}
          </p>
        </section>

        {/* All 5 Bank Sections Unified on One Page */}
        <div className="space-y-8">
          {bankGuides.map((bank) => (
            <section
              key={bank.slug}
              id={bank.slug}
              data-testid={`bank-section-${bank.slug}`}
              className="pq-card p-6 sm:p-8 space-y-5 scroll-mt-24"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--pq-border)] pb-4">
                <div>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-[var(--pq-text)]">
                    {bank.headline}
                  </h2>
                  <p className="text-xs text-[var(--pq-text-muted)] mt-1">{bank.legalEntityNote}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-xs font-semibold text-emerald-700 dark:text-emerald-300 shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isAr ? 'معالجة محلية بدون رفع' : 'Local Zero-Upload'}</span>
                </span>
              </div>

              <p className="text-sm text-[var(--pq-text-muted)] leading-relaxed">{bank.overview}</p>

              <div className="space-y-2">
                <h3 className="text-sm font-bold text-[var(--pq-text)]">
                  {isAr ? 'أبرز مهام تنظيم الملفات:' : 'Common Organization Tasks:'}
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs sm:text-sm text-[var(--pq-text-muted)]">
                  {bank.commonStatementTasks.map((task, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 p-3 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0 mt-0.5" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {bank.recommendedWorkflows.map((wf) => (
                  <div
                    key={wf.toolPath}
                    className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] flex flex-col justify-between gap-3"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[var(--pq-text)] mb-1">{wf.title}</h3>
                      <p className="text-xs text-[var(--pq-text-muted)] leading-relaxed">
                        {wf.description}
                      </p>
                    </div>
                    <Link
                      to={wf.toolPath}
                      className="inline-flex items-center gap-1 text-xs font-bold text-[#1D4ED8] dark:text-blue-400 hover:underline"
                    >
                      <span>{wf.toolLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                    </Link>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/70 flex items-start gap-2.5 text-xs sm:text-sm text-[var(--pq-text)]">
                <Info className="w-4 h-4 text-[#1D4ED8] dark:text-blue-400 shrink-0 mt-0.5" />
                <p className="leading-relaxed">{bank.viewerUnlockTip}</p>
              </div>
            </section>
          ))}
        </div>

        {/* Ad Buffer */}
        <div className="py-2 px-2 sm:px-10">
          <AdPlaceholder />
        </div>

        {/* FAQs */}
        <FrequentlyAskedQuestions
          faqs={faqs}
          idPrefix="us-banks-faq"
          resetKey={`us-banks-${language}`}
          title={t('toolLayout.faqsTitle')}
        />
      </div>
    </div>
  );
};
