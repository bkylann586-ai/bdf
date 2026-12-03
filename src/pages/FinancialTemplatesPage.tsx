import React, { useState } from 'react';
import { FileSpreadsheet, AlertTriangle, ArrowRight, ShieldCheck } from 'lucide-react';
import { FINANCIAL_TEMPLATES, HELPER_TEMPLATE_DISCLAIMER } from '../lib/financialTemplates';
import { ARABIC_HELPER_DISCLAIMER, FINANCIAL_TEMPLATES_AR } from '../lib/financialTemplatesAr';
import { FaqSchemaItem, mergePrivacySafetyFaqs } from '../lib/faqSchema';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { AdPlaceholder } from '../components/AdPlaceholder';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { Link } from '../components/Link';
import { FinancialTemplateId } from '../types';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

const FINANCIAL_TEMPLATES_FAQS: FaqSchemaItem[] = mergePrivacySafetyFaqs([
  {
    question: 'Are these 5 financial templates official bank or IRS forms?',
    answer: 'No. Personal Financial Information, Income and Expense Statement, Monthly Budget, Business Financial Information, and Beneficiary Information are general helper structures designed to help organize your personal figures—never official forms issued by any bank or government agency.',
  },
  {
    question: 'Can I generate a filled PDF directly from these templates?',
    answer: 'Yes. Open our interactive Financial PDF Form Filler to enter dollar amounts, dates, and notes locally in browser RAM, preview rendered pages, and export US Letter or ISO A4 print-ready PDFs.',
  },
  {
    question: 'Why are Social Security Numbers (SSNs), PINs, and bank passwords excluded from the schemas?',
    answer: 'To follow strict financial data minimization, our helper schemas intentionally omit SSNs, online banking usernames, passwords, and full account numbers so sensitive credentials are never entered into web inputs.',
  },
  {
    question: 'Do the templates format cleanly onto US Letter paper?',
    answer: 'Yes. Every template structure is designed primarily for 8.5 x 11 inch US Letter printing while keeping margins compatible with international ISO A4 sheets.',
  },
  {
    question: 'Which active tools can I use today alongside my financial worksheets?',
    answer: 'Today you can use Merge PDF to combine exported statements with worksheets, Add Page Numbers for loan binder pagination, and Watermark PDF to stamp copies CONFIDENTIAL.',
  },
], { scope: 'financial' });

const FINANCIAL_TEMPLATES_FAQS_AR: FaqSchemaItem[] = mergePrivacySafetyFaqs([
  {
    question: 'هل هذه القوالب المالية الخمسة نماذج رسمية صادرة عن البنوك أو مصلحة الضرائب؟',
    answer: 'لا. قوالب الوضع المالي الشخصي وبيان الدخل والمصروفات والميزانية الشهرية والبيانات المالية للمنشأة وبيانات المستفيدين هي هياكل مساعدة لتنظيم أرقامك الشخصية فقط وليست نماذج رسمية لأي بنك أو جهة حكومية.',
  },
  {
    question: 'هل يمكنني تعبئة وتصدير ملف PDF مباشرة من هذه القوالب؟',
    answer: 'نعم. افتح أداة «تعبئة النماذج المالية PDF» لإدخال المبالغ والتواريخ والملاحظات محلياً في ذاكرة المتصفح، ومعاينة الصفحات، ثم تصدير ملف PDF جاهز للطباعة بمقاس US Letter أو ISO A4.',
  },
  {
    question: 'لماذا تُستبعد أرقام الضمان الاجتماعي SSN وأرقام التعريف PIN وكلمات المرور البنكية؟',
    answer: 'تطبيقاً لمبدأ تقليل البيانات الحساسة، تستبعد هذه القوالب عمداً أرقام الضمان الاجتماعي واسم المستخدم وكلمات المرور وأرقام الحسابات الكاملة حتى لا تُكتب في أي حقل ويب.',
  },
  {
    question: 'هل تتوافق هذه القوالب مع مقاسي US Letter وISO A4؟',
    answer: 'نعم. تدعم جميع القوالب الطباعة والتصدير النظيف بمقاس US Letter (8.5 × 11 بوصة) ومقاس ISO A4 الدولي بهوامش واضحة.',
  },
  {
    question: 'ما الأدوات الأخرى التي تفيدني مع أوراق العمل المالية؟',
    answer: 'يمكنك استخدام «دمج ملفات PDF» لجمع الكشوف مع أوراق العمل، و«ترقيم الصفحات» لتنظيم حزم القروض، و«إضافة علامة مائية» لوسم النسخ بعبارة سرّي أو مسودة.',
  },
], { language: 'ar', scope: 'financial' });

const FIELD_TYPE_AR: Record<string, string> = {
  text: 'نص',
  currency: 'مبلغ مالي',
  date: 'تاريخ',
  select: 'قائمة اختيار',
  textarea: 'نص متعدد الأسطر',
  percentage: 'نسبة مئوية',
  number: 'رقم',
};

const COMPANION_LABELS_AR: Record<string, string> = {
  '/merge-pdf': 'دمج ملفات PDF',
  '/add-page-numbers': 'إضافة أرقام الصفحات',
  '/watermark-pdf': 'إضافة علامة مائية',
  '/compress-pdf': 'ضغط ملف PDF',
  '/banking/financial-document-privacy': 'حجب بيانات PDF الحساسة',
};

export const FinancialTemplatesPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const [selectedId, setSelectedId] = useState<FinancialTemplateId>('personal-financial-information');

  const activeTemplate =
    FINANCIAL_TEMPLATES.find((t) => t.id === selectedId) || FINANCIAL_TEMPLATES[0];
  const activeAr = FINANCIAL_TEMPLATES_AR[activeTemplate.id];
  const faqs = isAr ? FINANCIAL_TEMPLATES_FAQS_AR : FINANCIAL_TEMPLATES_FAQS;

  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/banking/financial-templates', isAr ? 'ar' : 'en');
  const pageUrl = `${baseUrl}${localizedPath}`;
  const pageTitle = isAr
    ? 'قوالب وهياكل النماذج المالية – Letter وA4 | PDFQuick'
    : 'Financial Worksheet Schemas – Letter & A4 | PDFQuick';
  const pageDescription = isAr
    ? 'استعرض هياكل الحقول لخمسة قوالب مالية شخصية وتجارية بمقاس US Letter وISO A4 مع حماية قصوى لعدم إدخال البيانات الحساسة.'
    : 'Inspect field schemas for 5 personal and small-business USD financial helper PDFs formatted for US Letter and ISO A4 with strict PII limits.';

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: pageTitle,
        url: pageUrl,
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        description: pageDescription,
      },
      buildBreadcrumbSchema(
        isAr
          ? [
              { name: 'الرئيسية', path: '/ar' },
              { name: 'الخدمات المصرفية والمالية', path: '/ar/banking-finance' },
              { name: 'قوالب النماذج المالية', path: '/ar/banking/financial-templates' },
            ]
          : [
              { name: 'Home', path: '/' },
              { name: 'Banking & Finance', path: '/banking-finance' },
              { name: 'Financial Helper Templates', path: '/banking/financial-templates' },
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
        path="/banking/financial-templates"
        schema={schema}
        faqs={faqs}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs
            items={[
              {
                label: isAr ? 'الخدمات المصرفية والمالية' : 'Banking & Finance',
                href: '/banking-finance',
              },
              {
                label: isAr ? 'قوالب النماذج المالية' : 'Financial Helper Templates',
              },
            ]}
          />

          <div className="text-center pt-5 max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] mb-3">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>
                {isAr
                  ? 'أداة تعبئة النماذج التفاعلية بمقاس US Letter وA4 متاحة الآن'
                  : 'Interactive US Letter & A4 Form Filler Now Live'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {isAr ? 'قوالب وهياكل النماذج المالية المنظمة' : 'Structured Financial Form Templates'}
            </h1>
            <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
              {isAr
                ? 'استكشف بنية الحقول لجميع القوالب الخمسة الشخصية والتجارية المصممة لمقاس US Letter وA4 مع الالتزام بتقليل البيانات الشخصية الحساسة.'
                : 'Explore the field architecture for all 5 personal and small-business helper worksheets designed around US Letter standards and strict PII minimization.'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        {/* Direct Answer Summary (AEO / GEO) */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 mb-6 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <h2 className="text-base sm:text-lg font-bold text-[#0F172A] mb-2">
            {isAr
              ? 'ما هي هياكل أوراق العمل المالية في PDFQuick وكيف تحمي خصوصيتك؟'
              : 'What Are PDFQuick Financial Worksheet Schemas & How Are Fields Protected?'}
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {isAr
              ? 'تحدد هذه القوالب الخمسة المنظمة كل حقل مستخدم داخل أداة تعبئة النماذج المالية من PDFQuick لتصدير PDF بمقاس US Letter (8.5 × 11 بوصة) أو ISO A4 دون اتصال. وهي تستبعد عمداً أرقام الضمان الاجتماعي وأرقام البطاقات وكلمات المرور البنكية، وتحتفظ بجميع القيم في ذاكرة متصفحك المؤقتة فقط.'
              : 'These five structured schemas define every field used inside PDFQuick’s offline Financial PDF Form Filler for US Letter (8.5 × 11 in) and ISO A4 PDF exports. By design, they omit SSNs, card numbers, PINs, and online banking credentials, keeping all entered values in temporary browser memory only.'}
          </p>
        </section>

        {/* Non-Official Form Legal Notice */}
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 mb-8 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-amber-950 leading-relaxed font-medium">
            {isAr ? ARABIC_HELPER_DISCLAIMER : HELPER_TEMPLATE_DISCLAIMER}
          </p>
        </div>

        {/* Template Switcher + Schema Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-12">
          <div className="lg:col-span-4 space-y-2.5">
            {FINANCIAL_TEMPLATES.map((tpl) => {
              const isSelected = tpl.id === activeTemplate.id;
              const tplAr = FINANCIAL_TEMPLATES_AR[tpl.id];
              const sectionCount = tpl.sections.length;
              const fieldCount = tpl.sections.reduce((acc, s) => acc + s.fields.length, 0);
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setSelectedId(tpl.id)}
                  className={`w-full text-start p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#102A56] text-white border-[#102A56] shadow-sm'
                      : 'bg-white text-[#17243A] border-[#E2E8F0] hover:border-[#2563EB]'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <FileSpreadsheet
                      className={`w-4 h-4 shrink-0 ${
                        isSelected ? 'text-[#38BDF8]' : 'text-[#2563EB]'
                      }`}
                    />
                    <span className="text-sm font-bold">{isAr ? tplAr.name : tpl.name}</span>
                  </div>
                  <p
                    className={`text-xs leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-[#64748B]'
                    }`}
                  >
                    {isAr
                      ? `${sectionCount} أقسام · ${fieldCount} حقول`
                      : `${sectionCount} sections · ${fieldCount} fields`}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-6 border-b border-[#E2E8F0]">
              <div>
                <h2 className="text-xl font-bold text-[#102A56] mb-1">
                  {isAr ? activeAr.name : activeTemplate.name}
                </h2>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  {isAr ? activeAr.shortSummary : activeTemplate.shortSummary}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-[#F4F7FB] border border-[#E2E8F0] text-[#17243A] rounded-lg text-[11px] font-mono">
                  {activeTemplate.paperStandard}
                </span>
                <Link
                  to={`/banking/financial-pdf-form-filler?template=${activeTemplate.id}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[38px] bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
                >
                  <span>{isAr ? 'تعبئة وتصدير PDF' : 'Fill & Export PDF'}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              </div>
            </div>

            <div className="space-y-6">
              {activeTemplate.sections.map((section) => {
                const secAr = activeAr.sections[section.id];
                return (
                  <div
                    key={section.id}
                    className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4 sm:p-5"
                  >
                    <h3 className="text-sm font-bold text-[#102A56] mb-1">
                      {isAr && secAr ? secAr.title : section.title}
                    </h3>
                    <p className="text-xs text-[#64748B] mb-3">
                      {isAr && secAr ? secAr.description : section.description}
                    </p>

                    <div className="overflow-x-auto bg-white border border-[#E2E8F0] rounded-lg px-3">
                      <table className="w-full text-start text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                            <th className="py-2.5 pe-3 font-semibold text-start">
                              {isAr ? 'اسم الحقل' : 'Field Label'}
                            </th>
                            <th className="py-2.5 pe-3 font-semibold text-start">
                              {isAr ? 'النوع' : 'Type'}
                            </th>
                            <th className="py-2.5 pe-3 font-semibold text-start">
                              {isAr ? 'الإلزامية' : 'Rule'}
                            </th>
                            <th className="py-2.5 font-semibold text-start">
                              {isAr ? 'مثال للصيغة' : 'Example Format'}
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0] text-[#17243A]">
                          {section.fields.map((field) => {
                            const fieldAr = activeAr.fields[field.key];
                            return (
                              <tr key={field.key}>
                                <td className="py-2.5 pe-3 font-medium">
                                  {isAr && fieldAr ? fieldAr.label : field.label}
                                  {field.sensitivity === 'pii-caution' && (
                                    <span className="ms-1.5 text-[10px] text-amber-700 font-normal">
                                      {isAr ? '(محلي فقط)' : '(Local-only)'}
                                    </span>
                                  )}
                                </td>
                                <td className="py-2.5 pe-3 font-mono text-[11px] text-[#2563EB]">
                                  {isAr ? FIELD_TYPE_AR[field.type] || field.type : field.type}
                                </td>
                                <td className="py-2.5 pe-3 text-[11px]">
                                  {isAr
                                    ? field.required
                                      ? 'مطلوب'
                                      : 'اختياري'
                                    : field.required
                                      ? 'Required'
                                      : 'Optional'}
                                </td>
                                <td className="py-2.5 text-[11px] text-[#64748B] font-mono">
                                  {field.examplePlaceholder}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Companion Tools */}
            <div className="mt-6 pt-5 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {isAr
                    ? 'استخدم أوراق العمل الجاهزة مع الأدوات المرافقة:'
                    : 'Pair prepared worksheets with active tools:'}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {activeTemplate.recommendedCompanionTools.map((tool) => (
                  <Link
                    key={tool.path}
                    to={tool.path}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    <span>{isAr ? COMPANION_LABELS_AR[tool.path] || tool.label : tool.label}</span>
                    <ArrowRight className="w-3 h-3 rtl:rotate-180" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Ad Buffer */}
        <div className="my-10 py-2 px-2 sm:px-10">
          <AdPlaceholder />
        </div>

        {/* FAQs */}
        <FrequentlyAskedQuestions
          faqs={faqs}
          idPrefix="tpl-faq"
          resetKey={`financial-templates-${language}`}
          title={isAr ? 'الأسئلة الشائعة حول القوالب المالية' : 'Frequently Asked Questions'}
          subtitle={
            isAr
              ? 'إجابات سريعة حول تصميم الحقول وحماية البيانات الشخصية ومقاسات الطباعة.'
              : 'Clear answers about schema design, data minimization, and US Letter / A4 exports.'
          }
        />
      </div>
    </div>
  );
};

