import React from 'react';
import { ShieldCheck, BookOpen, Cpu, Globe2, Wrench, Sparkles } from 'lucide-react';
import { FinancialFormFillerTool } from '../components/tools/FinancialFormFillerTool';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { Link } from '../components/Link';
import { ToolIcon } from '../components/illustrations/PdfIllustrations';
import { FaqSchemaItem, mergePrivacySafetyFaqs } from '../lib/faqSchema';
import { toLocalizedPath } from '../lib/router';
import { useTranslation } from '../lib/i18n';

const FORM_FILLER_FAQS_EN: FaqSchemaItem[] = mergePrivacySafetyFaqs(
  [
    {
      question: 'Are the 5 Financial Form Filler templates official bank or government forms?',
      answer: 'No. Personal Financial Information, Income and Expense Statement, Monthly Budget, Business Financial Information, and Beneficiary Information are personal preparation helper worksheets only—never official forms issued by any bank, mortgage lender, or government agency.',
    },
    {
      question: 'Do any numbers or personal details I enter leave my browser?',
      answer: 'Never. Entered values remain strictly inside volatile React state in browser RAM, are never written to localStorage or remote databases, and clear immediately when you reset or close the tab.',
    },
    {
      question: 'Which paper sizes and currency formats are supported?',
      answer: 'You can export clean print-ready PDFs formatted for US Letter (8.5 x 11 inches) or international ISO A4 (210 x 297 mm), with USD totals automatically calculated across assets, liabilities, cash flow, budgets, and beneficiary splits.',
    },
    {
      question: 'Can I preview and edit my filled worksheet before downloading the PDF?',
      answer: 'Yes. You see live layout updates while typing, can generate a rendered pixel preview of every output PDF page inside the browser, keep editing any field, or print directly.',
    },
    {
      question: 'Why are SSNs, card numbers, and bank passwords excluded?',
      answer: 'PDFQuick follows strict financial data minimization: templates intentionally exclude SSNs, PINs, card numbers, and bank logins and actively warn if SSN or payment-card patterns are entered.',
    },
  ],
  { subject: 'Financial PDF Form Filler', scope: 'financial', language: 'en' }
);

const FORM_FILLER_FAQS_AR: FaqSchemaItem[] = mergePrivacySafetyFaqs(
  [
    {
      question: 'هل القوالب الخمسة في أداة تعبئة النماذج المالية نماذج بنكية أو حكومية رسمية؟',
      answer: 'لا. قوالب البيانات المالية الشخصية، وبيان الدخل والمصروفات، والميزانية الشهرية، والبيانات المالية للمنشأة، وبيانات المستفيدين هي أوراق عمل تنظيمية مساعدة فقط وليست نماذج رسمية صادرة عن أي بنك أو جهة حكومية.',
    },
    {
      question: 'هل تغادر الأرقام أو البيانات التي أدخلها متصفحي؟',
      answer: 'مطلقاً. تبقى جميع المدخلات داخل الذاكرة المؤقتة في المتصفح (RAM)، ولا تُكتب في localStorage أو أي قاعدة بيانات خارجية، وتُمسح فور إعادة التعيين أو إغلاق التبويب.',
    },
    {
      question: 'ما مقاسات الورق والعملات المدعومة؟',
      answer: 'يمكنك تصدير ملفات PDF جاهزة للطباعة بمقاس US Letter (8.5 × 11 إنش) أو ISO A4 (210 × 297 مم) مع احتساب تلقائي لمجاميع الأصول والالتزامات والتدفق النقدي والميزانية بالدولار الأمريكي.',
    },
    {
      question: 'هل يمكنني معاينة ورقة العمل وتعديلها قبل تنزيل ملف PDF؟',
      answer: 'نعم. تظهر المجاميع الحسابية فورياً أثناء الكتابة ويمكنك توليد معاينة حقيقية لصفحات PDF الناتجة داخل المتصفح، ثم متابعة تعديل أي حقل قبل التنزيل أو الطباعة.',
    },
    {
      question: 'لماذا يتم استبعاد أرقام الهوية والبطاقات وكلمات المرور البنكية؟',
      answer: 'يلتزم PDFQuick بمبدأ تقليل البيانات الحساسة؛ لذا تستبعد القوالب أرقام الضمان الاجتماعي والبطاقات البنكية وكلمات المرور، وتُظهر تنبيهاً فورياً إذا تم إدخال أنماط مشابهة لها.',
    },
  ],
  { subject: 'تعبئة النماذج المالية PDF', scope: 'financial', language: 'ar' }
);

export const FinancialFormFillerPage: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/banking/financial-pdf-form-filler', isAr ? 'ar' : 'en');
  const canonicalUrl = `${baseUrl}${localizedPath}`;
  const faqs = isAr ? FORM_FILLER_FAQS_AR : FORM_FILLER_FAQS_EN;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#webapp`,
        name: isAr ? 'تعبئة النماذج المالية PDF – PDFQuick' : 'Financial PDF Form Filler – PDFQuick',
        url: canonicalUrl,
        applicationCategory: 'FinanceApplication',
        operatingSystem: 'All web browsers',
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: isAr
          ? 'أنشئ وعبّئ 5 أوراق عمل مالية منظمة محلياً داخل ذاكرة المتصفح وصدّر ملفات PDF جاهزة للطباعة بمقاس A4 أو US Letter دون رفع أي بيانات.'
          : 'Create and fill 5 structured USD financial helper worksheets (Personal Financial, Income & Expense, Monthly Budget, Business Financial, Beneficiary) locally in browser memory and export print-ready US Letter or A4 PDFs.',
      },
      buildBreadcrumbSchema(
        [
          { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
          { name: isAr ? 'البنوك والمالية' : 'Banking & Finance', path: isAr ? '/ar/banking-finance' : '/banking-finance' },
          {
            name: isAr ? 'تعبئة النماذج المالية PDF' : 'Financial PDF Form Filler',
            path: localizedPath,
          },
        ],
        baseUrl
      ),
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: isAr ? 'كيفية إعداد وتصدير النماذج المالية المساعدة بصيغة PDF' : 'How to Prepare & Export Financial Helper PDFs',
        step: isAr
          ? [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'اختر القالب ومقاس الورق',
                text: 'حدد أحد القوالب المالية الخمسة واختر مقاس الورق ISO A4 أو US Letter ولغة المستند.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'أدخل الأرقام وتحقق من المجاميع',
                text: 'أدخل المبالغ والتواريخ والملاحظات مع متابعة الاحتساب التلقائي لصافي الثروة والتدفق النقدي.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'عاين وصدّر ملف PDF',
                text: 'اعرض معاينة حقيقية لصفحات PDF في متصفحك وعدّل ما يلزم ثم حمّل الملف أو اطبعه.',
              },
            ]
          : [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Select Worksheet & Paper Size',
                text: 'Pick one of the 5 structured USD templates and select US Letter (8.5 × 11 in) or ISO A4 print framing.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Fill & Verify Computed Totals',
                text: 'Enter dollar figures, dates, and text while viewing real-time USD net worth, cash flow, or allocation totals.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Preview & Export Clean PDF',
                text: 'Generate and inspect the actual rendered PDF pages right in your browser, tweak any value, then download or print.',
              },
            ],
      },
    ],
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={
          isAr
            ? 'تعبئة النماذج المالية PDF مجاناً – A4 وLetter | PDFQuick'
            : 'Financial PDF Form Filler – Letter & A4 | PDFQuick'
        }
        description={
          isAr
            ? 'عبّئ 5 أوراق عمل مالية منظمة (الوضع المالي، الدخل والمصروفات، الميزانية، المنشأة، المستفيدون) محلياً وصدّر PDF بمقاس A4 أو Letter.'
            : 'Fill 5 structured USD financial helper worksheets (Personal, Budget, Income & Expense, Business, Beneficiary) locally into Letter or A4 PDFs.'
        }
        path="/banking/financial-pdf-form-filler"
        schema={schema}
        faqs={faqs}
      />

      {/* Architectural Header Band matching ToolLayout */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8">
          <Breadcrumbs
            items={[
              { label: t('nav.bankingFinance'), href: '/banking-finance' },
              { label: t('banking.formFillerTitle') },
            ]}
          />

          <div className="text-center pt-4 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-3.5">
              <ToolIcon name="FormFiller" size="xl" />
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#10B981]" />
              <span>{t('header.privacyBadge')}</span>
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {isAr
                ? 'تعبئة النماذج المالية PDF محلياً – إنشاء أوراق عمل جاهزة للطباعة'
                : 'Financial PDF Form Filler – Free Local Worksheet Generator'}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed max-w-2xl mx-auto">
              {isAr
                ? 'جهّز أوراق عمل مالية بمقاس ISO A4 أو US Letter مباشرة داخل متصفحك باللغة العربية أو الإنجليزية، مع احتساب فوري للمجاميع ومعاينة كاملة قبل التنزيل.'
                : 'Prepare print-ready US Letter or ISO A4 helper financial worksheets in USD directly inside your browser—with live summary math, visual PDF page preview, and zero server storage.'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        {/* Interactive Form Filler Tool Container */}
        <div className="mb-12">
          <FinancialFormFillerTool />
        </div>

        {/* Direct Answer Summary (AEO / GEO) */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[#102A56]">
              {isAr
                ? 'كيف تنشئ وتعبّئ أوراق العمل المالية بصيغة PDF دون تخزين سحابي؟'
                : 'How Do You Create & Fill Financial Helper PDFs Without Cloud Storage?'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {isAr
              ? 'تبني أداة تعبئة النماذج المالية خمس أوراق عمل مساعدة منظمة — البيانات المالية الشخصية، الدخل والمصروفات، الميزانية الشهرية، البيانات المالية للمنشأة، وبيانات المستفيدين — مباشرة داخل ذاكرة المتصفح المؤقتة وتصدّر ملفات PDF بمقاس A4 أو US Letter مع مجاميع فورية ودون أي حفظ في قواعد بيانات أو localStorage. هذه النماذج مساعدة للتنظيم فقط وليست نماذج بنكية أو حكومية رسمية.'
              : 'PDFQuick Financial PDF Form Filler builds five structured USD preparation worksheets—Personal Financial Information, Income & Expense, Monthly Budget, Business Financial Information, and Beneficiary Information—directly inside volatile browser memory and exports US Letter (8.5 × 11 in) or ISO A4 PDFs with live totals and zero database or localStorage writes. These are helper planning sheets only, never official IRS, HMRC, CRA, ATO, or bank forms.'}
          </p>
        </section>

        {/* How To Use */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#2563EB] flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
              {isAr
                ? 'خطوات إعداد وتصدير النماذج المالية PDF'
                : 'How Do You Prepare & Export Financial Helper PDFs?'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#64748B] leading-relaxed">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#2563EB] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                1
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr ? 'اختر القالب ومقاس الورق' : 'Select Worksheet & Paper Size'}
              </h3>
              <p>
                {isAr
                  ? 'اختر واحداً من القوالب الخمسة وحدد مقاس ISO A4 أو US Letter ولغة الإخراج العربية أو الإنجليزية.'
                  : 'Pick one of the 5 structured USD templates and select US Letter (8.5 × 11 in) or ISO A4 print framing.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                2
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr ? 'أدخل القيم وتحقق من المجاميع' : 'Fill & Verify Computed Totals'}
              </h3>
              <p>
                {isAr
                  ? 'أدخل المبالغ والتواريخ بينما يعرض المتصفح صافي الثروة والتدفق النقدي أو نسب التوزيع لحظياً.'
                  : 'Enter dollar figures, dates, and text while viewing real-time USD net worth, cash flow, or allocation totals.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#10B981] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                3
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr ? 'عاين وحمّل ملف PDF النظيف' : 'Preview & Export Clean PDF'}
              </h3>
              <p>
                {isAr
                  ? 'أنشئ معاينة مصورة لصفحات PDF مباشرة في متصفحك وعدّل أي بند ثم نزّل الملف أو اطبعه.'
                  : 'Generate and inspect the actual rendered PDF pages right in your browser, tweak any value, then download or print.'}
              </p>
            </div>
          </div>
        </section>

        {/* Practical Use Cases */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center">
              <Globe2 className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
              {isAr
                ? 'حالات استخدام عملية عبر الولايات المتحدة وبريطانيا وكندا وأستراليا'
                : 'Practical Use Cases Across the US, UK, Canada & Australia'}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]">
                  {isAr ? 'الولايات المتحدة' : 'US'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'التحضير العقاري ومقابلات المحاسبين' : 'Mortgage & CPA Preparation'}
                </h3>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {isAr
                  ? 'رتّب صافي الثروة والتدفق النقدي وملخص دخل العمل الحر على صفحات US Letter قبل مراجعة المحاسب أو مستشار التمويل.'
                  : 'Organize USD net worth, monthly cash flow, and small-business income summaries onto standard US Letter (8.5 × 11 in) pages before meeting loan officers or tax preparers.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]">
                  {isAr ? 'بريطانيا' : 'UK'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'التخطيط المنزلي والتجاري بمقاس A4' : 'ISO A4 Household & Business Planning'}
                </h3>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {isAr
                  ? 'حوّل مقاس الورق إلى ISO A4 للطابعات القياسية عند تلخيص الأصول والالتزامات أو ترتيب بيانات المستفيدين دون اشتراكات سحابية.'
                  : 'Switch paper geometry to ISO A4 for UK printers when summarizing assets, liabilities, or estate beneficiary notes offline without cloud sign-ups.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2.5 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]">
                  {isAr ? 'كندا' : 'Canada'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'الميزانية وطلبات الإيجار السكني' : 'Bilingual Budget & Rental Applications'}
                </h3>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {isAr
                  ? 'صدّر أوراق ميزانية واضحة بمقاس Letter لدمجها مع كشوف الحسابات عند التقديم على الإيجار أو التخطيط الأسري.'
                  : 'Export crisp US Letter summary worksheets pairing monthly income and fixed expenses alongside bank statements for landlords or financial advisors.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]">
                  {isAr ? 'أستراليا' : 'Australia'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'ملخصات المحاسبين الخاصة بمقاس A4' : 'Private A4 Accountant Summaries'}
                </h3>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {isAr
                  ? 'أعدّ ملخصات الأرباح والخسائر أو مراجع المستفيدين في ذاكرة المتصفح ثم ادمجها مع كشوفك المحلية.'
                  : 'Compile business profit-and-loss summaries or family beneficiary reference sheets locally in browser RAM, then merge with ATO or bank PDFs.'}
              </p>
            </div>
          </div>
        </section>

        {/* Technical Details & Limits Summary */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#102A56] flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
              {isAr ? 'ما حدود البيانات وضمانات الخصوصية؟' : 'What Are the Data Limits & Privacy Boundaries?'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5 p-4 rounded-xl bg-[#EFF6FF]/60 border border-[#DBEAFE] text-xs">
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                {isAr ? 'الصيغ المدعومة' : 'Supported Formats'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? '5 قوالب مساعدة تصدّر ملفات PDF متجهة بمقاس US Letter أو ISO A4.'
                  : '5 structured helper templates outputting vector US Letter (8.5 × 11 in) or ISO A4 PDFs.'}
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                {isAr ? 'النطاق والحدود' : 'Scope & Limits'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? 'أوراق عمل مساعدة للتنظيم فقط وليست نماذج بنكية أو حكومية رسمية.'
                  : 'Helper preparation worksheets only—not official IRS, HMRC, CRA, ATO, or bank forms.'}
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#047857] mb-1">
                {isAr ? 'ضمان الخصوصية' : 'Privacy Guarantee'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? 'دون تخزين سحابي أو حفظ في localStorage مع تنبيهات استبعاد الأرقام السرية.'
                  : 'Zero cloud storage, zero localStorage persistence, and built-in PII guardrails against SSNs.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#64748B] leading-relaxed">
            <div className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#17243A] mb-1">
                {isAr ? 'خطوط PDF مدمجة (العربية والإنجليزية)' : 'Native Vector PDF Typography (English & Arabic)'}
              </h3>
              <p>
                {isAr
                  ? 'تُبنى الصفحات عبر pdf-lib مع خطوط Noto Sans وNoto Sans Arabic المدمجة لضمان وضوح النص العربي من اليمين إلى اليسار والنص الإنجليزي في جميع القارئات.'
                  : 'Pages are synthesized natively with pdf-lib and embedded Noto Sans + Noto Sans Arabic TTF fonts, supporting crisp RTL Arabic shaping, English text, and USD amounts across Mac, Windows, and mobile readers.'}
              </p>
            </div>
            <div className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#17243A] mb-1">
                {isAr ? 'العمل في الذاكرة المؤقتة فقط' : 'Volatile Memory Guarantee'}
              </h3>
              <p>
                {isAr
                  ? 'لا يتم حفظ أي مدخلات في localStorage أو IndexedDB أو ملفات الارتباط، وتُمسح جميع البيانات عند إعادة التعيين أو إغلاق التبويب.'
                  : 'Zero form inputs are persisted to localStorage, IndexedDB, cookies, or analytics logs. Resetting or closing the tab clears everything immediately.'}
              </p>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-4 text-xs font-semibold">
            <Link to="/merge-pdf" className="text-[#2563EB] hover:underline">
              {isAr ? 'دمج الورقة المالية مع كشوف الحساب (دمج PDF) ←' : 'Combine Worksheet with Bank Statements (Merge PDF) →'}
            </Link>
            <Link to="/redact-pdf" className="text-[#2563EB] hover:underline">
              {isAr ? 'طمس البيانات السرية قبل المشاركة ←' : 'Redact & Scrub PDFs Before Sending →'}
            </Link>
          </div>
        </section>

        {/* Common Mistakes & Troubleshooting */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-[#FFFBEB] border border-[#FDE68A] text-[#D97706] flex items-center justify-center">
              <Wrench className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
              {isAr ? 'أخطاء شائعة وحلولها' : 'Common Mistakes & Troubleshooting'}
            </h2>
          </div>
          <div className="space-y-3.5 text-xs">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'الخطأ: إدخال أرقام الهوية الكاملة أو أرقام البطاقات' : 'Mistake: Entering full SSNs, TINs, or credit card numbers'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'الحل: استبعد الأرقام الحكومية والبطاقات من النماذج، واستخدم أسماءً وصفية أثناء التجهيز.'
                  : 'Fix: Leave sensitive government IDs out of browser forms. Use placeholders or masked suffixes during drafting, then handle confidential numbers offline if required.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'الخطأ: تحديث الصفحة قبل تنزيل ملف PDF' : 'Mistake: Refreshing the browser tab before exporting the PDF'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'الحل: لحماية خصوصيتك، تُحفظ البيانات في ذاكرة التبويب فقط؛ لذا حمّل ملف PDF دائماً قبل إعادة تحميل الصفحة.'
                  : 'Fix: By design, entries are kept only in temporary tab RAM. Always click Download PDF before reloading or closing the page.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'الخطأ: عدم تطابق مقاس الورق عند الطباعة' : 'Mistake: Mismatched paper size when printing'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'الحل: اختر ISO A4 لمعظم الطابعات الدولية أو US Letter للولايات المتحدة وكندا قبل إنشاء ملف PDF.'
                  : 'Fix: Choose US Letter for US/Canadian printers or ISO A4 for UK/Australian printers before generating the PDF.'}
              </p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <FrequentlyAskedQuestions
          faqs={faqs}
          idPrefix="faq"
          resetKey={`financial-pdf-form-filler-${language}`}
          title={
            isAr
              ? 'الأسئلة الشائعة حول تعبئة النماذج المالية PDF'
              : 'Frequently Asked Questions About Financial PDF Form Filler'
          }
        />
      </div>
    </div>
  );
};
