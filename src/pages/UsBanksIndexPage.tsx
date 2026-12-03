import React from 'react';
import { Landmark, ShieldCheck, ArrowRight, Info } from 'lucide-react';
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
    answer: 'No. PDFQuick is an independent browser PDF utility and has zero API integration, affiliation, or endorsement from any bank. You process only files downloaded directly onto your own computer.',
  },
  {
    question: 'How should mortgage applicants organize US bank statements for underwriting?',
    answer: 'Typically US lenders request consecutive full monthly statement PDFs per checking or savings account including all numbered pages. Merge monthly statements chronologically with Merge PDF, compress only if above portal upload limits, and never alter transaction figures.',
  },
  {
    question: 'Why do some downloaded bank PDFs fail to open inside PDFQuick?',
    answer: 'Some bank portals apply owner permission flags or encryption dictionaries to exported statements. For security and accuracy, PDFQuick rejects encrypted PDFs in standard tools and recommends decrypting your authorized copy locally via Unlock PDF first.',
  },
  {
    question: 'Can I remove blank pages from multi-page US bank statements?',
    answer: 'Yes, when permitted by a lender or when preparing internal tax binders, Delete PDF Pages lets you omit trailing marketing inserts cleanly in browser memory.',
  },
  {
    question: 'What paper size should US financial receipt bundles use?',
    answer: 'Choose US Letter (8.5 x 11 inches) inside Images to PDF when assembling check photos, branch deposit slips, or paper expense receipts for US lenders and accountants.',
  },
];

const US_BANKS_INDEX_FAQS_AR: FaqSchemaItem[] = [
  {
    question: 'هل يتكامل PDFQuick مع واجهات برمجة Chase أو Bank of America أو Wells Fargo أو Citi أو U.S. Bank؟',
    answer: 'لا. PDFQuick أداة مستقلة تعمل داخل المتصفح ولا تربطه أي علاقة تقنية أو شراكة أو اعتماد مع أي بنك. أنت تعالج فقط ملفات PDF المحفوظة على جهازك.',
  },
  {
    question: 'كيف يُفضل تنظيم كشوف الحسابات البنكية لطلبات التمويل؟',
    answer: 'عادةً ما تطلب الجهات التمويلية كشوف حساب شهرية متتالية كاملة الترقيم. ادمجها بالتسلسل الزمني عبر أداة دمج PDF، واضغطها فقط عند تجاوز حد البوابة، ودون أي تغيير للأرقام.',
  },
  {
    question: 'لماذا ترفض الأدوات القياسية فتح بعض كشوف البنوك المنزّلة؟',
    answer: 'تضع بعض البوابات البنكية قيود صلاحيات أو تشفير في ملف PDF المُصدَّر. حفاظاً على الأمان، يمكنك فك القفل أولاً عبر أداة فتح قفل PDF محلياً بكلمة مرورك المصرح بها.',
  },
  {
    question: 'هل يمكن حذف الصفحات الفارغة من كشوف الحساب متعددة الصفحات؟',
    answer: 'نعم، عند تجهيز ملفات المراجعة الضريبية أو عندما يسمح المستلم بذلك، تتيح أداة حذف صفحات PDF إزالة صفحات الإعلانات والصفحات الفارغة في ذاكرة المتصفح.',
  },
  {
    question: 'ما مقاس الورق الأنسب لتجميع صور الإيصالات المالية للبنوك الأمريكية؟',
    answer: 'اختر مقاس US Letter (8.5 × 11 إنش) داخل أداة تحويل الصور إلى PDF عند تجهيز صور الشيكات أو قسائم الإيداع، أو ISO A4 للطباعة القياسية الدولية.',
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
          ? 'أدلة كشوف البنوك الأمريكية PDF | PDFQuick'
          : 'US Bank Statement PDF Guides – PDFQuick',
        url: canonicalUrl,
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        description: isAr
          ? 'أدلة مستقلة لدمج وتقسيم وتدوير وضغط كشوف الحسابات البنكية بصيغة PDF محلياً في متصفحك.'
          : 'Independent workflows for merging, splitting, rotating, and compressing PDF statements downloaded from major US banks privately in your browser.',
      },
      buildBreadcrumbSchema(
        [
          { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
          { name: isAr ? 'البنوك والمالية' : 'Banking & Finance', path: isAr ? '/ar/banking-finance' : '/banking-finance' },
          { name: isAr ? 'أدلة البنوك الأمريكية' : 'US Bank Statement Guides', path: localizedPath },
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
            ? 'أدلة كشوف البنوك الأمريكية PDF – Chase وBofA وCiti | PDFQuick'
            : 'US Bank Statement PDF Guides – Chase, BofA, Citi | PDFQuick'
        }
        description={
          isAr
            ? 'أدلة إرشادية مستقلة لتنظيم كشوف الحسابات بصيغة PDF لعملاء Chase وBank of America وWells Fargo وCiti وU.S. Bank محلياً.'
            : 'Independent privacy-first guides for organizing PDF statements downloaded from Chase, Bank of America, Wells Fargo, Citi, and U.S. Bank locally in your browser.'
        }
        path="/banking/us-banks"
        schema={schema}
        faqs={faqs}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs
            items={[
              { label: t('nav.bankingFinance'), href: '/banking-finance' },
              { label: isAr ? 'أدلة كشوف البنوك الأمريكية' : 'US Bank Statement Guides' },
            ]}
          />

          <div className="text-center pt-5 sm:pt-7 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] mb-3">
              <Landmark className="w-4 h-4 text-[#10B981]" />
              <span>
                {isAr
                  ? 'أدلة عمل مستقلة للمستخدمين · دون أي ارتباط بنكي رسمي'
                  : 'Independent Customer Workflow Guides · Zero Bank Affiliation'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {isAr ? 'أدلة كشوف البنوك الأمريكية بصيغة PDF' : 'US Bank Statement PDF Guides'}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              {isAr
                ? 'إرشادات عملية لتنظيم الكشوف الشهرية وصور الشيكات والملخصات الضريبية المصدّرة من كبرى البنوك الأمريكية — بالكامل داخل ذاكرة متصفحك.'
                : 'Practical instructions for organizing downloaded monthly statements, check copies, and tax summaries from major US institutions—100% locally in browser memory.'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        {/* Direct Answer Summary (AEO / GEO) */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 mb-6 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] mb-2">
            {isAr
              ? 'كيف تجهّز كشوف حساباتك البنكية بصيغة PDF لملفات التمويل والضرائب؟'
              : 'How Do You Prepare Downloaded US Bank Statement PDFs for Mortgages & Taxes?'}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {isAr
              ? 'حمّل كشوفك الشهرية من بوابة البنك مباشرة، وادمج الأشهر المتتالية زمنياً عبر دمج PDF، واحذف الصفحات الترويجية عند اللزوم، أو اطمس الأرقام الخاصة محلياً عبر أداة حجب البيانات — داخل متصفحك فقط ودون تعديل أي أرصدة.'
              : 'Download monthly statement PDFs directly from your US bank portal, combine consecutive months chronologically with Merge PDF, trim trailing blank or promo sheets if permitted, or redact private numbers offline via Financial Document Privacy—all inside your browser without altering figures or exposing logins.'}
          </p>
        </section>

        {/* Trademark & Independence Disclaimer */}
        <div className="bg-white border border-[#E2E8F0] rounded-2xl p-5 mb-10 flex items-start gap-3 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center shrink-0">
            <Info className="w-4 h-4" />
          </div>
          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
            <strong className="text-[#102A56]">
              {isAr ? 'إشعار عدم الارتباط:' : 'Non-Affiliation Notice:'}
            </strong>{' '}
            {isAr
              ? 'تُعد أسماء JPMorgan Chase وBank of America وWells Fargo وCitibank وU.S. Bank علامات تجارية مملوكة لأصحابها. لا يستخدم PDFQuick أي شعارات بنكية، ولا يدّعي أي شراكة أو اعتماد، ولا يصل إلى أي بوابات مصرفية.'
              : 'JPMorgan Chase, Bank of America, Wells Fargo, Citibank, and U.S. Bank are trademarks of their respective owners. PDFQuick uses no bank logos, claims zero partnership or endorsement, and never accesses external banking portals or credentials.'}
          </p>
        </div>

        {/* 5 Bank Guide Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {bankGuides.map((bank) => (
            <Link
              key={bank.slug}
              to={bank.path}
              className="pq-card pq-card-hover hover:border-[#2563EB] p-6 flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <h2 className="text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors">
                    {isAr ? `دليل كشوف ${bank.bankName} PDF` : `${bank.bankName} PDF Guide`}
                  </h2>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[11px] font-semibold text-emerald-700 shrink-0">
                    <ShieldCheck className="w-3 h-3" />
                    <span>{isAr ? 'آمن دون اتصال' : 'Offline Safe'}</span>
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed mb-4">
                  {bank.overview}
                </p>
                <ul className="space-y-1.5 text-xs text-[#64748B] mb-4">
                  {bank.commonStatementTasks.slice(0, 2).map((task, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2563EB] mt-1.5 shrink-0" />
                      <span>{task}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold text-[#2563EB]">
                <span>{isAr ? `قراءة دليل ${bank.bankName}` : `Read ${bank.bankName} Guide`}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        {/* Ad Buffer */}
        <div className="my-10 py-2 px-2 sm:px-10">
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
