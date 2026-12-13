import React from 'react';
import { ShieldCheck, BookOpen, Cpu, Globe2, Wrench, Sparkles } from 'lucide-react';
import { FinancialPrivacyRedactionTool } from '../components/tools/FinancialPrivacyRedactionTool';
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

const PRIVACY_REDACTION_FAQS_EN: FaqSchemaItem[] = mergePrivacySafetyFaqs(
  [
    {
      question: 'Why does true redaction flatten pages instead of drawing black boxes over text?',
      answer: 'Simply placing a black rectangle on a PDF leaves the original account numbers, SSNs, or text intact underneath so anyone can copy, paste, or search them. PDFQuick destructively clears the pixel buffer on redacted pages and discards original page text streams so removed content cannot be extracted.',
    },
    {
      question: 'What metadata and hidden structures are removed from the exported PDF?',
      answer: 'PDFQuick deletes the catalog XMP /Metadata stream, removes Info trailer keys (Author, Title, Subject, Keywords, Creator, Producer, Dates), and strips page annotations (/Annots), /AcroForm fields, /PieceInfo, /OCProperties layer dictionaries, and embedded scripts.',
    },
    {
      question: 'What happens to pages where I did not draw any redaction boxes?',
      answer: 'In Targeted Mode (default), untouched pages keep their exact page count and crisp vector layout with annotations and metadata stripped. If a source PDF may contain hidden layers or invisible OCR text on untouched pages, enable Deep-Flatten All Pages to convert every page to clean flattened images.',
    },
    {
      question: 'Does it work on both text-based bank PDFs and scanned image PDFs?',
      answer: 'Yes. You can draw manual blackout regions over both text PDFs and image/scanned PDFs, and on text-layer PDFs you can also auto-mark exact text matches directly on the page preview.',
    },
    {
      question: 'What happens if I upload a password-protected or encrypted bank PDF?',
      answer: 'Encrypted or owner-locked PDFs are cleanly rejected in browser memory rather than silently bypassing locks. Unlock your authorized copy locally via Unlock PDF before redacting.',
    },
  ],
  { subject: 'Financial Document Privacy & Redaction', scope: 'financial', language: 'en' }
);

const PRIVACY_REDACTION_FAQS_AR: FaqSchemaItem[] = mergePrivacySafetyFaqs(
  [
    {
      question: 'لماذا يقوم الحجب الحقيقي بتسطيح الصفحات بدلاً من رسم مربع أسود فوق النص؟',
      answer: 'رسم مستطيل أسود فقط يترك أرقام الحسابات والنصوص الأصلية مخفية تحته ويمكن نسخها أو البحث عنها. يقوم PDFQuick بمسح مصفوفة البكسل في المناطق المحددة وإعادة بناء الصفحة دون طبقة النص الأصلية بحيث يستحيل استخراج البيانات المحجوبة.',
    },
    {
      question: 'ما البيانات الوصفية والهياكل الخفية التي تُزال من ملف PDF المُصدَّر؟',
      answer: 'يحذف PDFQuick سجل بيانات XMP الوصفية، ويزيل حقول المعلومات مثل المؤلف والعنوان والتواريخ والبرنامج المنشئ، وينظّف التعليقات التوضيحية ونماذج الإدخال والطبقات الخفية والبرمجيات المضمنة.',
    },
    {
      question: 'ماذا يحدث للصفحات التي لم أرسم عليها أي مربع حجب؟',
      answer: 'في الوضع المستهدف (الافتراضي)، تحافظ الصفحات غير المعدّلة على جودتها المتجهة مع حذف التعليقات والبيانات الوصفية. وإذا كان الملف يحتوي على طبقات خفية أو نص OCR غير مرئي، فعّل خيار التسطيح الشامل لجميع الصفحات.',
    },
    {
      question: 'هل تعمل الأداة على كشوف الحساب النصية والملفات الممسوحة ضوئياً معاً؟',
      answer: 'نعم. يمكنك رسم مستطيلات الحجب يدوياً فوق ملفات PDF النصية أو المصورة، وفي الملفات النصية يمكنك أيضاً البحث عن عبارة أو رقم لتحديد مواضعه تلقائياً على المعاينة.',
    },
    {
      question: 'ماذا يحدث إذا رفعت كشفاً بنكياً مشفراً بكلمة مرور؟',
      answer: 'تُرفض الملفات المشفرة بأمان في ذاكرة المتصفح بدلاً من تجاوز الحماية. استخدم أداة فتح قفل PDF محلياً بكلمة مرورك المصرح بها أولاً ثم ابدأ الحجب.',
    },
  ],
  { subject: 'حجب بيانات PDF وخصوصية المستندات', scope: 'financial', language: 'ar' }
);

export interface FinancialPrivacyRedactionPageProps {
  mode?: 'financial-privacy' | 'redact';
}

export const FinancialPrivacyRedactionPage: React.FC<FinancialPrivacyRedactionPageProps> = ({
  mode = 'financial-privacy',
}) => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const isRedactRoute = mode === 'redact';
  const routePath = isRedactRoute ? '/redact-pdf' : '/banking/financial-document-privacy';
  const localizedPath = toLocalizedPath(routePath, isAr ? 'ar' : 'en');
  const canonicalUrl = `${baseUrl}${localizedPath}`;
  const faqs = isAr ? PRIVACY_REDACTION_FAQS_AR : PRIVACY_REDACTION_FAQS_EN;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#webapp`,
        name: isAr
          ? isRedactRoute
            ? 'الطمس الآمن (يتم تسطيح الصفحات إلى صور) – PDFQuick'
            : 'الطمس الآمن للمستندات المالية (يتم تسطيح الصفحات إلى صور) – PDFQuick'
          : isRedactRoute
            ? 'Secure Redaction (pages are flattened to images) – PDFQuick'
            : 'Secure Redaction for Financial PDFs (pages are flattened to images) – PDFQuick',
        url: canonicalUrl,
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'All web browsers',
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: isAr
          ? 'الطمس الآمن (يتم تسطيح الصفحات إلى صور): اطمس النصوص الحساسة وامسح XMP محلياً داخل المتصفح مع اختيار دقة DPI؛ تتحول الصفحات المنقحة إلى صور غير قابلة لتحديد النص وقد يزداد حجم الملف.'
          : 'Secure Redaction (pages are flattened to images): permanently destroy sensitive regions and Metadata/XMP offline by rasterizing affected pages at your chosen DPI, removing selectable text and adjusting output file size.',
      },
      buildBreadcrumbSchema(
        isRedactRoute
          ? [
              { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
              { name: isAr ? 'كل الأدوات' : 'Tools', path: isAr ? '/ar/tools' : '/tools' },
              { name: isAr ? 'الطمس الآمن لـ PDF' : 'Secure Redaction', path: localizedPath },
            ]
          : [
              { name: isAr ? 'الرئيسية' : 'Home', path: isAr ? '/ar' : '/' },
              { name: isAr ? 'البنوك والمالية' : 'Banking & Finance', path: isAr ? '/ar/banking-finance' : '/banking-finance' },
              {
                name: isAr ? 'الطمس الآمن (يتم تسطيح الصفحات إلى صور)' : 'Secure Redaction (pages are flattened to images)',
                path: localizedPath,
              },
            ],
        baseUrl
      ),
      {
        '@type': 'HowTo',
        '@id': `${canonicalUrl}#howto`,
        name: isAr ? 'كيف يعمل الطمس الآمن ومسح البيانات الوصفية من PDF' : 'How Secure Redaction & Metadata Scrubbing Work',
        step: isAr
          ? [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'افحص وحدد المناطق الحساسة',
                text: 'راجع البيانات الوصفية المكتشفة وحدد مربعات سوداء فوق الأرقام السرية أو ابحث عن النصوص آلياً.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'إعادة بناء وتسطيح مدمّر',
                text: 'تُحوَّل الصفحات المحددة إلى صور وفق دقة DPI المختارة وتُمسح البكسلات تحت مناطق الحجب وتُحذف بيانات XMP والتعليقات.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'التحقق من النتيجة قبل وبعد',
                text: 'قارن الصفحة قبل الطمس وبعده وتأكد من عدم بقاء أي نصوص قابلة للنسخ في المنطقة المطموسة.',
              },
            ]
          : [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Inspect & Mark Regions',
                text: 'Review detected Info/XMP metadata, navigate pages, and drag rectangles over sensitive numbers or auto-locate text matches.',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Destructive Image Flattening',
                text: 'Marked pages are rasterized at your selected Quality/DPI level, pixels under blackout boxes are permanently cleared, and a fresh PDF catalog without XMP/Info/Annots is rebuilt.',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Verify Before & After',
                text: 'Inspect side-by-side Before/After previews and automated verification confirming zero extractable text remains on redacted pages.',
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
            ? isRedactRoute
              ? 'الطمس الآمن (يتم تسطيح الصفحات إلى صور) | PDFQuick'
              : 'الطمس الآمن للمستندات المالية (تسطيح الصفحات إلى صور) | PDFQuick'
            : isRedactRoute
              ? 'Secure Redaction (pages are flattened to images) | PDFQuick'
              : 'Secure Redaction for Financial PDFs (pages are flattened to images) | PDFQuick'
        }
        description={
          isAr
            ? isRedactRoute
              ? 'الطمس الآمن (يتم تسطيح الصفحات إلى صور): احجب البيانات الحساسة نهائياً داخل المتصفح مع اختيار دقة DPI؛ تتحول الصفحات المنقحة إلى صور لا يمكن نسخ نصها وقد يزيد حجمها.'
              : 'الطمس الآمن للمستندات المالية: يتم تسطيح الصفحات إلى صور لمسح الأرقام السرية وXMP نهائياً داخل ذاكرة المتصفح مع ضبط دقة DPI وتوضيح الأثر على النص والحجم.'
            : isRedactRoute
              ? 'Secure Redaction (pages are flattened to images): permanently black out PDF text and scrub Metadata/XMP offline. Flattened pages lose selectable text and scale in file size with chosen DPI.'
              : 'Secure Redaction for financial statements (pages are flattened to images): black out SSNs/account numbers and strip Metadata/XMP at your chosen DPI offline.'
        }
        path={routePath}
        schema={schema}
        faqs={faqs}
      />

      {/* Architectural Header Band matching ToolLayout */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-8">
          <Breadcrumbs
            items={
              isRedactRoute
                ? [
                    { label: t('breadcrumbs.tools'), href: '/tools' },
                    { label: isAr ? 'الطمس الآمن لـ PDF' : 'Secure Redaction' },
                  ]
                : [
                    { label: t('nav.bankingFinance'), href: '/banking-finance' },
                    { label: t('banking.privacyTitle') },
                  ]
            }
          />

          <div className="text-center pt-4 max-w-3xl mx-auto">
            <div className="flex items-center justify-center gap-3 mb-3.5">
              <ToolIcon name="PrivacyRedact" size="xl" />
            </div>
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] mb-2">
              <ShieldCheck className="w-3.5 h-3.5 text-[#047857]" />
              <span>{t('header.privacyBadge')}</span>
            </p>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-3">
              {isAr
                ? isRedactRoute
                  ? 'الطمس الآمن لملفات PDF (يتم تسطيح الصفحات إلى صور)'
                  : 'الطمس الآمن للمستندات المالية (يتم تسطيح الصفحات إلى صور)'
                : isRedactRoute
                  ? 'Secure Redaction (pages are flattened to images)'
                  : 'Secure Redaction for Financial PDFs (pages are flattened to images)'}
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl mx-auto">
              {isAr
                ? 'لضمان استحالة استرجاع البيانات المطموسة، يتم تسطيح الصفحات المتأثرة إلى صور نقطية وفق دقة DPI التي تختارها—مما يزيل طبقة النص القابلة للتحديد والبحث في تلك الصفحات وقد يزيد حجم الملف الناتج.'
                : 'To make redactions permanent, affected pages are flattened to raster images at your chosen DPI—eliminating selectable or searchable text on those pages and increasing file size compared with plain vector text.'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        {/* Interactive Redaction Tool Container */}
        <div className="mb-12">
          <FinancialPrivacyRedactionTool />
        </div>

        {/* Direct Answer Summary (AEO / GEO) */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-7 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-2.5">
            <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
            <h2 className="text-base sm:text-lg font-bold text-[#102A56]">
              {isAr
                ? 'كيف يعمل الحجب المدمّر لملفات PDF دون رفع المستندات للخادم؟'
                : 'How Does Destructive PDF Redaction Work Without Uploading Files?'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {isAr
              ? 'الحجب الحقيقي يزيل البيانات الأصلية كلياً بدلاً من تغطيتها بمربع أسود يمكن حذفه. يعرض PDFQuick الصفحات المحددة داخل الذاكرة المؤقتة، ويمسح إحداثيات الحجب نهائياً من مصفوفة البكسل، ويعيد بناء صفحات نظيفة دون طبقة نص مخفية، مع حذف بيانات XMP وInfo والتعليقات التوضيحية بالكامل داخل جهازك.'
              : 'True redaction permanently removes underlying characters rather than placing a removable black box on top. PDFQuick renders marked pages onto a canvas in browser RAM, overwrites redacted coordinates destructively, rebuilds clean PDF pages without hidden text layers, strips catalog XMP/Info/Annots metadata, and verifies that redacted text cannot be copied or searched—with zero server uploads.'}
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
                ? 'خطوات طمس البيانات ومسح البيانات الوصفية'
                : 'How Do You Permanently Redact & Scrub PDF Metadata?'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#475569] leading-relaxed">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#2563EB] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                1
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr ? 'الفحص وتحديد المناطق' : 'Inspect & Mark Regions'}
              </h3>
              <p>
                {isAr
                  ? 'افحص بيانات Info/XMP المكتشفة وارسم مستطيلات فوق الأرقام الحساسة أو ابحث عن النصوص المطابقة.'
                  : 'Review detected Info/XMP metadata, navigate pages, and drag rectangles over sensitive numbers or auto-locate text matches.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                2
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr ? 'إعادة البناء والتسطيح' : 'Destructive Rebuild'}
              </h3>
              <p>
                {isAr
                  ? 'تُمسح البكسلات تحت مناطق الحجب نهائياً ويُبنى ملف PDF جديد دون XMP أو بيانات وصفية.'
                  : 'Marked pages are rendered, pixels under blackout boxes are permanently cleared, and a fresh PDF catalog without XMP/Info/Annots is rebuilt.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#047857] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                3
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr ? 'التحقق قبل وبعد الحجب' : 'Verify Before & After'}
              </h3>
              <p>
                {isAr
                  ? 'افحص المعاينة الجانبية قبل وبعد التصدير للتأكد من اختفاء النصوص الحساسة تماماً.'
                  : 'Inspect side-by-side Before/After previews and automated verification confirming zero extractable text remains on redacted pages.'}
              </p>
            </div>
          </div>
        </section>

        {/* Practical Use Cases Across US, UK, Canada & Australia */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center">
              <Globe2 className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
              {isAr
                ? 'استخدامات عملية في الولايات المتحدة وبريطانيا وكندا وأستراليا'
                : 'Practical Redaction Use Cases Across the US, UK, Canada & Australia'}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]">
                  {isAr ? 'الولايات المتحدة' : 'US'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'حجب أرقام الحسابات والهوية قبل الإرسال' : 'SSN, Account Numbers & Landlord Screening'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'اطمس أرقام الضمان الاجتماعي أو أرقام التوجيه والمعاملات غير المرتبطة قبل مشاركة كشوف الرواتب أو البنوك.'
                  : 'Redact Social Security numbers, routing numbers, or unrelated card charges from pay stubs and bank PDFs before sharing with US landlords or legal discovery.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]">
                  {isAr ? 'بريطانيا' : 'UK'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'حماية الخصوصية والإفصاحات القانونية' : 'UK GDPR & Solicitor Disclosure Hygiene'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'أزل أسماء الأطراف الثالثة وبيانات XMP الخفية في المستندات القانونية ومستندات الموارد البشرية على جهازك مباشرة.'
                  : 'Destroy third-party names, National Insurance references, and hidden XMP author histories inside UK legal or HR PDF disclosures strictly on your device.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]">
                  {isAr ? 'كندا' : 'Canada'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'حجب أرقام التعريف الضريبي والعناوين' : 'SIN & CRA Assessment Redaction'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'اطمس أرقام SIN أو العناوين الشخصية من مستندات إثبات الدخل عندما يكون التحقق من الدخل فقط هو المطلوب.'
                  : 'Permanently black out Social Insurance Numbers or personal addresses on Canadian proof-of-income PDFs when only income verification is required.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]">
                  {isAr ? 'أستراليا' : 'Australia'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr ? 'تنظيف مستندات الضرائب والإيجار' : 'TFN & Rental Bond Proof Cleanup'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'أزل الرقم الضريبي TFN والتعليقات الخفية من قسائم الرواتب والكشوف البنكية قبل رفعها لبوابات العقارات.'
                  : 'Remove Tax File Numbers (TFN) and hidden PDF annotations on Australian payslips and bank PDFs prior to uploading to property management portals.'}
              </p>
            </div>
          </div>
        </section>

        {/* Technical Limitations & Honest Disclosure */}
        <section className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-8 h-8 rounded-lg bg-[#F4F7FB] border border-[#E2E8F0] text-[#102A56] flex items-center justify-center">
              <Cpu className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
              {isAr ? 'ما الحدود التقنية وقيود التشفير؟' : 'What Are the Technical Boundaries & Encryption Limits?'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5 p-4 rounded-xl bg-[#EFF6FF]/60 border border-[#DBEAFE] text-xs">
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                {isAr ? 'الملفات المدعومة' : 'Supported File Types'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? 'مستندات PDF غير المشفرة (النصية والممسوحة ضوئياً) ضمن حدود ذاكرة جهازك.'
                  : 'Unencrypted PDF documents (text-based or scanned image PDFs) sized safely for device memory.'}
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                {isAr ? 'آلية الحجب' : 'Redaction Mechanics'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? 'تسطيح مدمّر للبكسلات + مسح Info وXMP وAnnots وAcroForm.'
                  : 'Destructive pixel raster flattening + full Info/XMP/Annots/AcroForm scrub.'}
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#047857] mb-1">
                {isAr ? 'ضمان الخصوصية' : 'Privacy Guarantee'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? 'تنفيذ 100% في ذاكرة المتصفح — ملفاتك غير المنقّحة لا تغادر جهازك.'
                  : '100% browser RAM execution—sensitive unredacted files never leave your computer.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#475569] leading-relaxed">
            <div className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#17243A] mb-1">
                {isAr
                  ? 'لماذا تتحول الصفحات المحجوبة إلى صور مسطحة؟'
                  : 'Why Redacted Pages Are Flattened to Images (Instead of Partial Vector Edits)'}
              </h3>
              <p>
                {isAr
                  ? 'في بنية ملفات PDF عبر المتصفح (pdf-lib) لا توجد طريقة موثوقة بنسبة 100% لحذف النص الأصلي تحت المستطيل مع الإبقاء على بقية الصفحة كنص متجه (بسبب مصفوفات التحويل CTM وForm XObjects والنصوص المرسومة كمنحنيات). لذلك تتحول الصفحات التي تحتوي مربعات حجب فقط إلى صور نقطية مسطحة لإزالة أي نص مخفي تحتها نهائياً، بينما تبقى الصفحات غير المنقحة في الوضع المستهدف بصيغتها المتجهة الأصلية.'
                  : 'Browser-side pdf-lib cannot slice arbitrary PDF content streams with a 100% safety guarantee across rotated CTMs, Form XObjects, CID fonts, and outlined glyphs. To prevent hidden text from surviving underneath blackout boxes, only pages containing redaction rectangles are flattened to images in Targeted Mode (removing text selection on those pages), while untouched pages remain vector.'}
              </p>
            </div>
            <div className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#17243A] mb-1">
                {isAr ? 'الوضع المستهدف مقابل التسطيح الشامل' : 'Targeted vs Deep-Flatten'}
              </h3>
              <p>
                {isAr
                  ? 'في الوضع المستهدف (الافتراضي) لا تُسطَّح سوى الصفحات التي تضع عليها مربعات حجب. وإذا احتوى الملف على طبقات خفية أو نص OCR غير مرئي على صفحات أخرى، يمكنك تفعيل التسطيح الشامل لجميع الصفحات.'
                  : 'By default (Targeted Mode), only pages with blackout boxes are rasterized so untouched pages keep sharp vector text. Switch to Deep-Flatten All Pages if untargeted sheets carry hidden OCG or OCR layers.'}
              </p>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-4 text-xs font-semibold">
            <Link to="/delete-pdf-pages" className="text-[#2563EB] hover:underline">
              {isAr ? 'إزالة صفحات كاملة حساسة (حذف صفحات PDF) ←' : 'Remove Whole Sensitive Pages (Delete PDF Pages) →'}
            </Link>
            <Link to="/edit-pdf-metadata" className="text-[#2563EB] hover:underline">
              {isAr ? 'فحص أو تعديل البيانات الوصفية لـ PDF ←' : 'Inspect or Edit PDF Metadata →'}
            </Link>
            <Link to="/banking/financial-pdf-form-filler" className="text-[#2563EB] hover:underline">
              {isAr ? 'إعداد النماذج المالية المساعدة ←' : 'Prepare Helper Worksheets (Financial Form Filler) →'}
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
              {isAr ? 'أخطاء شائعة وكيفية تجنبها' : 'Common Mistakes & Troubleshooting'}
            </h2>
          </div>
          <div className="space-y-3.5 text-xs">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'الخطأ: ترك حواف رفيعة من الحروف مكشوفة حول مربع ضيق' : 'Mistake: Leaving thin edges of letters exposed around a tight box'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'الحل: اسحب مربع الحجب بهامش بسيط يغطي بداية الرقم ونهايته، ثم تحقق من معاينة ما بعد الحجب قبل التنزيل.'
                  : 'Fix: Draw blackout boxes with a small margin past the start and end of sensitive numbers, then verify the After preview before downloading.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'الخطأ: رفع ملف بنكي مشفر مباشرة' : 'Mistake: Uploading an encrypted bank PDF directly'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'الحل: تُرفض الملفات المحمية بكلمة مرور تلقائياً؛ فك التشفير أولاً عبر أداة فتح قفل PDF ثم أعد رفعه للحجب.'
                  : 'Fix: Password-locked PDFs are rejected for security. Decrypt your authorized file locally first using Unlock PDF, then redact the unlocked copy.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'الخطأ: نسيان طبقات OCR الخفية على الصفحات غير المحددة' : 'Mistake: Forgetting hidden OCR or layers on unmarked pages'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? 'الحل: فعّل خيار التسطيح الشامل لجميع الصفحات عند الرغبة في تعقيم هيكلي كامل لكل صفحة في المستند.'
                  : 'Fix: Enable Deep-Flatten All Pages if the source document contains complex layers or if maximum structural sanitization is needed across every sheet.'}
              </p>
            </div>
          </div>
        </section>

        {/* FAQs */}
        <FrequentlyAskedQuestions
          faqs={faqs}
          idPrefix="faq"
          resetKey={`${routePath}-${language}`}
          title={
            isAr
              ? 'الأسئلة الشائعة حول حجب البيانات وحماية خصوصية PDF'
              : 'Frequently Asked Questions About PDF Redaction & File Privacy'
          }
        />
      </div>
    </div>
  );
};
