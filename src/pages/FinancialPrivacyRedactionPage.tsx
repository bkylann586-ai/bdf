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
import { FaqSchemaItem } from '../lib/faqSchema';
import { toLocalizedPath } from '../lib/router';
import { useTranslation } from '../lib/i18n';

const REDACT_PDF_FAQS_EN: FaqSchemaItem[] = [
  {
    question: 'Why does drawing a black rectangle not count as real PDF redaction?',
    answer: 'A visual rectangle placed over text leaves the original character stream intact underneath, so anyone can highlight, copy, or search the hidden phrase. PDFQuick clears the underlying pixels on marked pages and discards their original text streams before rebuilding the PDF.',
  },
  {
    question: 'Which hidden PDF structures are cleared during export?',
    answer: 'Every rebuilt export deletes the catalog XMP /Metadata stream, removes Info keys (Author, Title, Subject, Keywords, Creator, Producer, Dates), and strips /Annots comments, /AcroForm fields, /PieceInfo, /OCProperties layers, and embedded scripts.',
  },
  {
    question: 'Can I keep text selectable on pages without sensitive information?',
    answer: 'Yes. Targeted Mode (the default) flattens only the pages where you placed redaction marks, keeping untouched pages as sharp vector text while still scrubbing document-wide metadata and annotations. Deep-Flatten All Pages rasterizes every sheet instead.',
  },
  {
    question: 'Does Redact PDF handle both digital text PDFs and scanned pages?',
    answer: 'Yes. You can drag manual blackout boxes over any digital or scanned page preview. On PDFs that contain a text layer, you can also search for an exact string to mark matching occurrences automatically.',
  },
  {
    question: 'Are documents processed locally without leaving my computer?',
    answer: 'Yes. Redaction runs strictly inside browser memory on the file you select. No PDF bytes are sent to a PDF-processing server, and clearing the workspace or closing the tab drops in-memory buffers.',
  },
];

const FINANCIAL_PRIVACY_FAQS_EN: FaqSchemaItem[] = [
  {
    question: 'How should I redact account and routing numbers on a bank statement?',
    answer: 'Load the unencrypted statement, draw boxes slightly wider than each account number, routing code, or SSN, and run the side-by-side Before/After check to confirm no extractable digits remain on the flattened page.',
  },
  {
    question: 'Will underwriters still be able to read balances and deposits?',
    answer: 'Yes. Pick a higher Quality/DPI setting before exporting so unredacted dollar amounts, dates, and merchant names remain sharp and legible for mortgage, rental, or loan reviewers.',
  },
  {
    question: 'Why does PDFQuick reject encrypted bank statement PDFs?',
    answer: 'Password-locked PDFs are rejected inside browser memory rather than silently bypassing encryption. If you are authorized to access the statement, decrypt a local copy with Unlock PDF first and then redact it.',
  },
  {
    question: 'What if a tax return or pay stub contains hidden OCR text from a scanner?',
    answer: 'Switch from Targeted Mode to Deep-Flatten All Pages. That converts every sheet—not just the pages you marked—into clean raster images with metadata, annotations, and hidden text layers removed.',
  },
  {
    question: 'Does the exported statement keep the original file untouched on disk?',
    answer: 'Yes. PDFQuick outputs a new sanitized PDF download and does not overwrite your source statement. Keep the original archived privately and send only the verified redacted copy.',
  },
];

const REDACT_PDF_FAQS_AR: FaqSchemaItem[] = [
  {
    question: 'لماذا يقوم الطمس الحقيقي بتسطيح الصفحات بدلاً من وضع مربع أسود؟',
    answer: 'رسم مستطيل أسود فوق النص يبقي الحروف الأصلية قابلة للنسخ والبحث تحته. يقوم PDFQuick بمسح البكسلات المحددة وإعادة بناء الصفحة بصيغة نقطية دون طبقة النص الأصلية في الصفحات المعدّلة.',
  },
  {
    question: 'ما البيانات الوصفية التي تُزال عند حفظ النسخة المحجوبة؟',
    answer: 'تُحذف حقول XMP والمؤلف والعنوان والتواريخ والبرنامج المنشئ، كما تُزال التعليقات التوضيحية ونماذج الإدخال والطبقات الخفية من ملف PDF المُصدَّر.',
  },
  {
    question: 'كيف تُعامَل الصفحات التي لا تحتوي على مربعات حجب؟',
    answer: 'في الوضع المستهدف الافتراضي تحتفظ الصفحات غير المعدّلة بجودتها المتجهة مع تنظيف البيانات الوصفية والتعليقات. يمكنك تفعيل التسطيح الشامل إن أردت تحويل كل صفحات الملف إلى صور.',
  },
  {
    question: 'هل يعمل الطمس على ملفات PDF النصية والممسوحة ضوئياً؟',
    answer: 'نعم. يمكنك رسم مستطيلات الحجب يدوياً على كلا النوعين، وفي الملفات النصية يمكنك البحث عن عبارة لتحديد مواضعها تلقائياً على المعاينة.',
  },
  {
    question: 'ما مصير الملف المحمي بكلمة مرور عند محاولة حجبه؟',
    answer: 'يرفض المتصفح فتح الملف المشفر مباشرة بدلاً من تجاوز حمايته. فك قفل نسخة مصرح بها أولاً عبر أداة فتح قفل PDF ثم أعد تحميلها هنا للطمس.',
  },
];

const FINANCIAL_PRIVACY_FAQS_AR: FaqSchemaItem[] = [
  {
    question: 'كيف أجهّز كشف حساب بنكي لإرساله إلى مؤجر أو جهة تمويل بأمان؟',
    answer: 'اختر كشف الحساب غير المشفر، وحدد أرقام الحسابات والمعاملات غير المرتبطة بطلبك، ثم صدّر نسخة جديدة مع التحقق من المعاينة قبل مشاركتها.',
  },
  {
    question: 'هل يمكن إخفاء رقم الحساب المتكرر على جميع صفحات الكشف دفعة واحدة؟',
    answer: 'في كشوف الحسابات النصية، استخدم مربع البحث النصي لرصد الكلمات أو الأرقام المطابقة ثم راجع كل صفحة يدوياً للتأكد من تغطية الحروف والأرقام كاملة.',
  },
  {
    question: 'هل تُغيّر الأداة الأرصدة أو التواريخ المتروكة دون حجب؟',
    answer: 'لا. تبقى الأجزاء غير المحددة مرئية كما هي في المعاينة النهائية، بينما تُستبدل المناطق التي رسمت عليها مربعات حجب بكتلة معتمة دائمة.',
  },
  {
    question: 'لماذا قد يزيد حجم الكشف بعد تطبيق الحجب العميق؟',
    answer: 'تتحول الصفحات الممسوحة إلى صور نقطية بدقة DPI المختارة، وهو ما يستهلك مساحة أكبر من النص المتجه. استخدم الوضع المستهدف إن كان المرسل يفرض حداً أقصى لحجم المرفق.',
  },
  {
    question: 'هل يستبدل التنزيل ملف كشف الحساب الأصلي المحفوظ على جهازي؟',
    answer: 'لا. ينتج المتصفح ملف PDF جديداً للتنزيل مع إبقاء النسخة الأصلية في مكانها؛ احتفظ بالأصل محفوظاً لديك وشارك النسخة المنقحة بعد مراجعتها فقط.',
  },
];

export interface FinancialPrivacyRedactionPageProps {
  mode?: 'financial-privacy' | 'redact';
}

export const FinancialPrivacyRedactionPage: React.FC<FinancialPrivacyRedactionPageProps> = ({
  mode = 'redact',
}) => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const isRedactRoute = mode === 'redact';
  const routePath = '/redact-pdf';
  const localizedPath = toLocalizedPath(routePath, isAr ? 'ar' : 'en');
  const canonicalUrl = `${baseUrl}${localizedPath}`;
  const faqs = isAr
    ? isRedactRoute
      ? REDACT_PDF_FAQS_AR
      : FINANCIAL_PRIVACY_FAQS_AR
    : isRedactRoute
      ? REDACT_PDF_FAQS_EN
      : FINANCIAL_PRIVACY_FAQS_EN;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#webapp`,
        name: isAr
          ? isRedactRoute
            ? 'الطمس الآمن لملفات PDF – PDFQuick'
            : 'حجب المستندات المالية – PDFQuick'
          : isRedactRoute
            ? 'Secure PDF Redaction – PDFQuick'
            : 'Financial PDF Redaction – PDFQuick',
        url: canonicalUrl,
        applicationCategory: 'SecurityApplication',
        operatingSystem: 'All web browsers',
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        publisher: { '@id': `${baseUrl}/#organization` },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        description: isAr
          ? 'احجب محتوى PDF الحساس. في الوضع المستهدف تُسطّح الصفحات التي تحتوي على علامات حجب فقط، بينما تحتفظ الصفحات الأخرى بالنص المتجهي. تتم معالجة بيانات الملف المحدد داخل المتصفح.'
          : 'Remove sensitive PDF content. Only marked pages are flattened in Targeted Mode; untouched pages retain vector text. The selected file is processed locally.',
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
                name: isAr ? 'حجب المستندات المالية' : 'Financial PDF Redaction',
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
              ? 'الطمس الآمن لملفات PDF | PDFQuick'
              : 'حجب المستندات المالية | PDFQuick'
            : isRedactRoute
              ? 'Secure PDF Redaction | PDFQuick'
              : 'Financial PDF Redaction & Bank Statements | PDFQuick'
        }
        description={
          isAr
            ? isRedactRoute
              ? 'احجب النصوص الحساسة من PDF نهائياً. في الوضع المستهدف تُسطّح الصفحات المحددة فقط، وتبقى الصفحات الأخرى متجهة. تتم المعالجة داخل المتصفح.'
              : 'احجب أرقام الحسابات والهوية في المستندات المالية. تُسطّح الصفحات المحددة فقط في الوضع المستهدف، وتبقى الصفحات الأخرى متجهة.'
            : isRedactRoute
              ? 'Redact sensitive PDF text. Only marked pages are flattened in Targeted Mode; untouched pages remain vector. Processing stays in your browser.'
              : 'Redact account numbers and SSNs in financial PDFs. Only marked pages are flattened in Targeted Mode; untouched pages remain vector. Process files locally.'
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
                  ? 'حجب محتوى PDF الحساس نهائياً'
                  : 'حجب بيانات المستندات المالية'
                : isRedactRoute
                  ? 'Permanently Redact Sensitive PDF Content'
                  : 'Redact Financial PDFs & Bank Statements'}
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-2xl mx-auto">
              {isAr
                ? isRedactRoute
                  ? 'حدّد النصوص والصور الحساسة وسّطح الصفحات المتأثرة فقط إلى صور نقطية بدقة DPI تختارها لإزالة طبقة النص المخفية وتنظيف البيانات الوصفية داخل متصفحك.'
                  : 'جهّز كشوف الحسابات وقسائم الرواتب والإقرارات للمشاركة عبر طمس أرقام الحسابات والبيانات الشخصية وتجريد الملف من البيانات الوصفية محلياً في ذاكرة المتصفح.'
                : isRedactRoute
                  ? 'Mark confidential text, flatten affected pages to clean raster images at your chosen DPI, and remove hidden PDF metadata locally inside your browser.'
                  : 'Prepare bank statements, pay stubs, and tax records for sharing by blacking out sensitive numbers and scrubbing embedded metadata locally in browser memory.'}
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
                ? isRedactRoute
                  ? 'كيف يزيل طمس PDF النص المخفي دون رفع الملف؟'
                  : 'كيف تشارك كشوف الحساب دون كشف أرقامك البنكية؟'
                : isRedactRoute
                  ? 'How Does Browser-Based PDF Redaction Remove Hidden Text?'
                  : 'How Do You Safely Share Bank Statements Without Exposing Account Details?'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
            {isAr
              ? isRedactRoute
                ? 'بدلاً من الاكتفاء بغطاء أسود سطحي، يمسح PDFQuick مناطق البكسل المحددة ويسقط طبقة النص في الصفحات المحجوبة ثم يعيد بناء فهرس الملف دون بيانات وصفية. تجري المعالجة داخل ذاكرة المتصفح دون إرسال محتوى PDF لخادم.'
                : 'قبل إرسال كشف حساب لمؤجر أو ممول أو محاسب، اخفِ أرقام الحسابات والتوجيه والمعاملات الخاصة. يحوّل المتصفح الصفحات المتأثرة إلى صور مسطحة ويجرّد بيانات XMP حتى لا يمكن نسخ الأرقام المطموسة.'
              : isRedactRoute
                ? 'Unlike cosmetic black overlays, PDFQuick clears marked pixel regions, drops the original text layer on redacted pages, and rebuilds a fresh PDF dictionary with metadata stripped. Processing happens inside browser memory with no upload to a PDF-processing server.'
                : 'Before sending a statement to a landlord, lender, or accountant, black out account numbers, routing codes, and unrelated transactions. PDFQuick rasterizes affected statement pages in browser memory and removes hidden XMP metadata so redacted digits cannot be copied out.'}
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
                ? isRedactRoute
                  ? 'خطوات طمس ملف PDF محلياً'
                  : 'خطوات تعقيم المستندات المالية قبل المشاركة'
                : isRedactRoute
                  ? '3 Steps to Redact a PDF Locally'
                  : '3 Steps to Sanitize Financial PDFs'}
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-[#475569] leading-relaxed">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#2563EB] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                1
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'حدد المناطق أو ابحث عن النص'
                    : 'افتح الكشف وحدد الحقول الحساسة'
                  : isRedactRoute
                    ? 'Mark Regions or Search Text'
                    : 'Load Statement & Spot Fields'}
              </h3>
              <p>
                {isAr
                  ? isRedactRoute
                    ? 'راجع حقول Info/XMP المكتشفة ثم ارسم مستطيلات فوق النص الحساس أو استخدم البحث لتحديد الكلمات المطابقة.'
                    : 'تحقق من البيانات الوصفية المضمّنة في الكشف غير المشفر، وغطِّ أرقام الحسابات والهويات والسطور الخاصة.'
                  : isRedactRoute
                    ? 'Inspect detected metadata, draw rectangles over sensitive text, or auto-mark matching words on text-layer pages.'
                    : 'Review detected Info/XMP entries on your unencrypted statement and cover account numbers, IDs, or private line items.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#7C3AED] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                2
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'تسطيح الصفحات وإعادة البناء'
                    : 'تحويل الصفحات الحساسة إلى صور'
                  : isRedactRoute
                    ? 'Flatten & Rebuild PDF'
                    : 'Rasterize Sensitive Pages'}
              </h3>
              <p>
                {isAr
                  ? isRedactRoute
                    ? 'يُزال المحتوى تحت المربعات وتُحفظ الصفحة المحددة بدقة DPI التي اخترتها مع تنظيف التعليقات والبيانات الوصفية.'
                    : 'أبقِ الصفحات غير المعدلة بصيغة نص متجه عبر الوضع المستهدف، أو فعّل التسطيح الشامل لدرجة تعقيم أعلى.'
                  : isRedactRoute
                    ? 'Marked pages are rasterized at your selected DPI, hidden regions are erased permanently, and comments and metadata are stripped.'
                    : 'Choose Targeted Mode to keep clean vector text on unmarked sheets, or Deep-Flatten All Pages for strict sanitization.'}
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]">
              <span className="w-7 h-7 rounded-lg bg-[#047857] text-white flex items-center justify-center text-xs font-bold font-mono tabular-nums mb-3">
                3
              </span>
              <h3 className="text-sm font-bold text-[#0F172A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'قارن قبل وبعد التنزيل'
                    : 'تأكد من اختفاء الأرقام تماماً'
                  : isRedactRoute
                    ? 'Check Before & After'
                    : 'Verify Zero Hidden Text'}
              </h3>
              <p>
                {isAr
                  ? isRedactRoute
                    ? 'افحص المعاينة المزدوجة للتأكد من وضوح بقية الصفحة ونجاح فحص خلو المناطق المحجوبة من النص القابل للاستخراج.'
                    : 'راجع المعاينة النهائية للتأكد من بقاء الأرصدة المطلوبة واضحة بينما اختفت المعرفات البنكية من الملف المُصدّر.'
                  : isRedactRoute
                    ? 'Compare side-by-side previews and confirm extractable text checks pass on every redacted page before downloading.'
                    : 'Inspect the rebuilt preview to verify balances remain sharp while masked digits are gone from the exported copy.'}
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
                ? isRedactRoute
                  ? 'حالات استخدام شائعة لطمس ملفات PDF'
                  : 'استخدامات خصوصية الكشوف المالية حسب المنطقة'
                : isRedactRoute
                  ? 'Everyday Redaction Scenarios'
                  : 'Financial Privacy Workflows by Region'}
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]">
                  {isAr ? 'الولايات المتحدة' : 'US'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr
                    ? isRedactRoute
                      ? 'العقود والمرفقات القانونية'
                      : 'فحص كشوف الرواتب والحساب الجاري'
                    : isRedactRoute
                      ? 'Legal Discovery & Contracts'
                      : 'US Checking & Pay Stub Screening'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'اخفِ أرقام الهواتف أو العناوين الخاصة أو تسعير البنود السرية في العقود الموقعة قبل إرسالها لمراجعة خارجية.'
                    : 'غطِّ أرقام الضمان الاجتماعي ورموز التوجيه والمشتريات الشخصية في كشوف الرواتب قبل إرسالها لمالكي العقارات.'
                  : isRedactRoute
                    ? 'Remove phone numbers, personal addresses, or confidential clause pricing from legal exhibits and signed agreements before external review.'
                    : 'Mask SSNs, direct-deposit routing digits, and unrelated card purchases on pay stubs or monthly statements sent to US landlords.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]">
                  {isAr ? 'بريطانيا' : 'UK'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr
                    ? isRedactRoute
                      ? 'ملفات الوصول للبيانات (UK GDPR)'
                      : 'حزم الرهن العقاري والمحامين'
                    : isRedactRoute
                      ? 'UK GDPR Subject Access Files'
                      : 'UK Mortgage & Solicitor Packets'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'طمس أسماء الأطراف الثالثة وحذف سجل المؤلف في XMP من المراسلات ومذكرات الموارد البشرية محلياً.'
                    : 'إخفاء رمز الفرز ورقم التأمين الوطني والبنود الخاصة في كشوف الحسابات البريطانية عند إثبات مصدر الدفعة.'
                  : isRedactRoute
                    ? 'Blank out third-party names and strip hidden XMP author histories inside HR memos or correspondence without sending files to a cloud tool.'
                    : 'Clear sort codes, National Insurance numbers, and private spending lines on UK bank PDFs when confirming deposit origin or income.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]">
                  {isAr ? 'كندا' : 'Canada'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr
                    ? isRedactRoute
                      ? 'الملفات الأكاديمية والتوظيف'
                      : 'إثبات الدخل والإيجار في كندا'
                    : isRedactRoute
                      ? 'Academic & HR Submissions'
                      : 'Canadian CRA & Rental Proof'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'إزالة الأرقام الجامعية أو الملاحظات الطبية أو بيانات المعرفين من ملفات التقديم قبل أرشفتها أو تمريرها.'
                    : 'حذف رقم SIN من إشعارات الضرائب وملخصات الرصيد عندما يكون المطلوب إثبات الدخل السنوي فحسب.'
                  : isRedactRoute
                    ? 'Remove student IDs, medical notes, or private referee details from application PDFs before archiving or forwarding copies.'
                    : 'Erase Social Insurance Numbers on Canadian Notices of Assessment and balance summaries when only annual income needs verification.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded border bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]">
                  {isAr ? 'أستراليا' : 'Australia'}
                </span>
                <h3 className="font-bold text-[#0F172A]">
                  {isAr
                    ? isRedactRoute
                      ? 'السجلات الطبية والتأمين'
                      : 'تنظيف مستندات TFN والإيجار'
                    : isRedactRoute
                      ? 'Medical & Insurance Records'
                      : 'Australian TFN & Bond Applications'}
                </h3>
              </div>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'إخفاء أرقام الوثائق أو المطالبات غير ذات الصلة في المسوحات متعددة الصفحات مع إبقاء العناوين المطلوبة ظاهرة.'
                    : 'حذف الرقم الضريبي TFN والتعليقات المضمنة من قسائم الرواتب الأسترالية قبل رفعها لبوابات السكن.'
                  : isRedactRoute
                    ? 'Hide sensitive policy numbers or non-relevant claim entries on multi-page scans while leaving required headings visible.'
                    : 'Scrub Tax File Numbers and embedded comments from Australian payslips before uploading them to rental bond or property portals.'}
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
              {isAr
                ? isRedactRoute
                  ? 'آلية العمل والقيود التقنية'
                  : 'الضوابط التقنية والموازنة بين الحماية والحجم'
                : isRedactRoute
                  ? 'How It Works & Key Limitations'
                  : 'Technical Safeguards & Honest Trade-Offs'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-5 p-4 rounded-xl bg-[#EFF6FF]/60 border border-[#DBEAFE] text-xs">
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                {isAr ? 'الملفات المدعومة' : 'Supported File Types'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'ملفات PDF الرقمية أو الممسوحة ضوئياً غير المشفرة ضمن سعة ذاكرة المتصفح.'
                    : 'كشوف البنوك والرواتب والضرائب بصيغة PDF غير مقفلة بكلمة مرور.'
                  : isRedactRoute
                    ? 'Unencrypted digital or scanned PDFs within your browser memory limits.'
                    : 'Unlocked bank, tax, or payroll PDFs (text-based or scanned images).'}
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] mb-1">
                {isAr ? 'آلية الحجب' : 'Redaction Mechanics'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'تسطيح نقطي للبكسلات مع حذف Info وXMP والتعليقات وحقول النماذج.'
                    : 'محو دائم للبكسلات المحددة وإزالة XMP والمعلومات والنصوص البرمجية.'
                  : isRedactRoute
                    ? 'Pixel raster flattening plus Info, XMP, annotation, and form stripping.'
                    : 'Permanent pixel clearing paired with XMP, Info, layer, and script removal.'}
              </p>
            </div>
            <div>
              <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#047857] mb-1">
                {isAr ? 'الخصوصية المحلية' : 'Privacy Guarantee'}
              </h3>
              <p className="text-[#0F172A] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'تبقى بيانات الملف المختار في ذاكرة المتصفح دون إرسالها لخادم معالجة PDF.'
                    : 'تُعالج الكشوف على جهازك مباشرة دون رفعها إلى خادم خارجي.'
                  : isRedactRoute
                    ? 'Selected PDF bytes stay in local browser RAM without server upload.'
                    : 'Statements are sanitized on your device; bytes never reach a PDF server.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#475569] leading-relaxed">
            <div className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#17243A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'لماذا تتحول الصفحات المحجوبة إلى صور مسطحة؟'
                    : 'لماذا تفقد الصفحات المطموسة قابلية تحديد النص؟'
                  : isRedactRoute
                    ? 'Why Redacted Pages Are Flattened to Images'
                    : 'Why Masked Statement Pages Lose Text Selection'}
              </h3>
              <p>
                {isAr
                  ? isRedactRoute
                    ? 'لا تستطيع مكتبات المتصفح قص كل تدفق خط مُدار أو كائن Form XObject بأمان تام. لذا يسطّح PDFQuick الصفحات المحددة إلى صور لمنع بقاء محارف خفية أسفل مربع الحجب، مع قابلية زيادة حجم الملف.'
                    : 'قد تفضّل أنظمة المراجعة الآلية ملفات قابلة للبحث. ولإزالة الأرقام المطموسة نهائياً تُسطّح الصفحات المتأثرة فقط، مما يتيح في الوضع المستهدف إبقاء الصفحات التلخيصية الأخرى نصية واضحة.'
                  : isRedactRoute
                    ? 'Client-side libraries cannot safely slice every rotated font stream or Form XObject. Rasterizing marked pages ensures hidden glyphs cannot survive beneath a blackout box, at the cost of non-selectable text and larger file sizes on those sheets.'
                    : 'Automated underwriting tools sometimes prefer searchable PDFs. Because PDFQuick flattens redacted sheets to eliminate hidden digits completely, use Targeted Mode so untouched summary pages keep crisp vector text.'}
              </p>
            </div>
            <div className="p-4 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#17243A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'الوضع المستهدف مقابل التسطيح الشامل'
                    : 'التعامل مع الكشوف المشفرة'
                  : isRedactRoute
                    ? 'Targeted vs Deep-Flatten'
                    : 'Handling Encrypted Statements'}
              </h3>
              <p>
                {isAr
                  ? isRedactRoute
                    ? 'يقتصر التسطيح في الوضع المستهدف على الصفحات المرسوم عليها مربعات حجب. اختر التسطيح الشامل عند الاشتباه بوجود طبقات خفية أو نص OCR غير مرئي في بقية الصفحات.'
                    : 'تقفل بعض البنوك كشوفها بكلمة مرور فتح أو صلاحيات. يرفض المتصفح هذه الملفات بأمان؛ فك تشفير نسخة مصرح بها عبر أداة فتح قفل PDF قبل البدء بالحجب.'
                  : isRedactRoute
                    ? 'Targeted Mode flattens only pages with drawn boxes. Enable Deep-Flatten All Pages when hidden layers or invisible OCR text may exist across the rest of the file.'
                    : 'Some banks lock downloaded statements with open or owner passwords. Those files are rejected safely here—decrypt an authorized copy in Unlock PDF before returning to redact it.'}
              </p>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-4 text-xs font-semibold">
            <Link to="/delete-pdf-pages" className="text-[#2563EB] hover:underline">
              {isAr ? 'إزالة صفحات كاملة حساسة (حذف صفحات PDF) ←' : 'Delete Sensitive Pages →'}
            </Link>
            <Link to="/edit-pdf-metadata" className="text-[#2563EB] hover:underline">
              {isAr ? 'فحص أو تعديل البيانات الوصفية لـ PDF ←' : 'Edit PDF Metadata →'}
            </Link>
            <Link to="/banking/financial-pdf-form-filler" className="text-[#2563EB] hover:underline">
              {isAr ? 'إعداد النماذج المالية المساعدة ←' : 'Financial Form Filler →'}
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
              {isAr
                ? isRedactRoute
                  ? 'معالجة مشكلات الحجب الشائعة'
                  : 'أخطاء شائعة عند طمس الكشوف البنكية'
                : isRedactRoute
                  ? 'Troubleshooting Redaction Issues'
                  : 'Common Bank Redaction Mistakes'}
            </h2>
          </div>
          <div className="space-y-3.5 text-xs">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'ظهور أطراف دقيقة من الحروف خارج المربع الضيق'
                    : 'ترك أرقام جزئية مكشوفة حول رقم الحساب'
                  : isRedactRoute
                    ? 'Thin glyph edges remain visible around a tight box'
                    : 'Leaving partial account digits outside a tight box'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'اترك هامشاً صغيراً حول أعلى الكلمة وأسفلها وجانبيها، ثم راجع المعاينة النهائية قبل الحفظ.'
                    : 'مدّد مربع الحجب ليشمل كامل السلسلة الرقمية مع الشرطات والمسافات وأرقام التحقق الختامية.'
                  : isRedactRoute
                    ? 'Leave a small padding margin past the top, bottom, and sides of each word, then check the After preview at full clarity.'
                    : 'Extend blackout boxes past the full string—including dashes, spaces, and trailing check digits—before verifying the output.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'فشل تحميل ملف PDF محمي بكلمة مرور'
                    : 'نسيان تكرار رقم الحساب في الصفحات اللاحقة'
                  : isRedactRoute
                    ? 'Password-locked PDF fails to load'
                    : 'Missed repeated numbers on later statement pages'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'تُمنع الملفات المشفرة من المعالجة التلقائية. افتح نسخة مصرح بها عبر أداة فتح قفل PDF أولاً ثم أعد رفعها هنا.'
                    : 'تكرر البنوك رقم الحساب في رأس كل صفحة. استعن بالبحث النصي للكشوف الرقمية وتفقد مصغّرات كل الصفحات.'
                  : isRedactRoute
                    ? 'Encrypted files are blocked from processing. Decrypt your authorized copy first via Unlock PDF, then redact the unlocked file.'
                    : 'Bank headers repeat account numbers on every page. Use the text search helper on digital statements and review each page thumbnail.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr
                  ? isRedactRoute
                    ? 'بقاء طبقة OCR مخفية في الصفحات غير المعدّلة'
                    : 'تضخم حجم الملف بعد التسطيح الشامل'
                  : isRedactRoute
                    ? 'Hidden OCR layer remains on untouched sheets'
                    : 'File size increases after deep flattening'}
              </h3>
              <p className="text-[#475569] leading-relaxed">
                {isAr
                  ? isRedactRoute
                    ? 'انتقل إلى خيار التسطيح الشامل عندما يُحتمل احتواء الملف الممسوح ضوئياً على نص خفي أو طبقات محتوى اختيارية.'
                    : 'تحويل كل صفحة إلى صورة يرفع حجم الكشف. إن كانت البوابة تحدد سعة للمرفقات فاستخدم الوضع المستهدف أو خفّض دقة DPI.'
                  : isRedactRoute
                    ? 'Switch to Deep-Flatten All Pages whenever a scanned document might include invisible text or complex optional content layers.'
                    : 'Rasterizing every page grows PDF size. If a portal enforces upload caps, stick to Targeted Mode or adjust Quality/DPI.'}
              </p>
            </div>
          </div>
        </section>

        {/* Bank Statements & Pay Stubs (merged from /banking/financial-document-privacy) */}
        <section
          id="bank-statements"
          className="bg-white border border-[#E2E8F0] rounded-2xl p-6 sm:p-8 my-8 max-w-4xl mx-auto shadow-[0_1px_3px_rgba(16,42,86,0.04)]"
        >
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-8 h-8 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#102A56]">
              {isAr
                ? 'طمس كشوف الحسابات البنكية وقسائم الرواتب'
                : 'Redacting Bank Statements & Pay Stubs'}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#475569] leading-relaxed mb-5">
            {isAr
              ? 'قبل إرسال كشف حساب بنكي أو قسيمة راتب أو إقرار ضريبي إلى مؤجر أو جهة تمويل أو محاسب، احجب أرقام الحسابات والتوجيه والضمان الاجتماعي والمعاملات الخاصة غير المطلوبة. تجري المعالجة داخل ذاكرة متصفحك فقط، ويُصدَّر ملف جديد مع بقاء النسخة الأصلية على جهازك كما هي.'
              : 'Before sharing a bank statement, pay stub, or tax record with a landlord, lender, or accountant, black out account numbers, routing codes, government IDs, and unrelated transactions. Processing stays in browser memory, and PDFQuick exports a fresh copy while leaving your original file untouched on disk.'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#475569] leading-relaxed">
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'أرقام الحسابات ورموز التوجيه' : 'Account & Routing Numbers'}
              </h3>
              <p>
                {isAr
                  ? 'مدّد مربع الحجب قليلاً خارج الرقم بالكامل شاملاً الشرطات والمسافات وأرقام التحقق الختامية. في الكشوف النصية متعددة الصفحات، استخدم البحث النصي لرصد تكرار رقم الحساب في رأس كل صفحة ثم راجع المصغّرات يدوياً.'
                  : 'Extend each blackout box slightly past the full digit string—including dashes, spaces, and check digits. On multi-page digital statements, use text search to spot repeated account numbers in page headers, then inspect every thumbnail manually.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'قسائم الرواتب والإقرارات الضريبية' : 'Pay Stubs & Tax Returns'}
              </h3>
              <p>
                {isAr
                  ? 'غطِّ أرقام الهوية أو الضمان الاجتماعي (SSN / NIN / SIN / TFN) وتفاصيل الإيداع المباشر والخصومات الشخصية. إذا كان الملف ممسوحاً ضوئياً ويُحتمل وجود طبقة OCR خفية، فعّل خيار التسطيح الشامل لجميع الصفحات.'
                  : 'Cover SSNs, national IDs (NIN / SIN / TFN), direct-deposit details, and private deductions. If a scanned pay stub or tax return may contain invisible OCR text, switch from Targeted Mode to Deep-Flatten All Pages.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'إبقاء الأرصدة والإيداعات واضحة' : 'Keeping Balances & Deposits Legible'}
              </h3>
              <p>
                {isAr
                  ? 'تبقى المبالغ والتواريخ وأسماء الجهات غير المظللة كما هي. اختر دقة DPI مناسبة قبل التصدير لتظل الأرصدة واضحة لجهات المراجعة، أو استخدم الوضع المستهدف لحفظ الصفحات التلخيصية غير المعدّلة كنص متجهي.'
                  : 'Unredacted dollar amounts, dates, and merchant names stay intact. Choose a higher Quality/DPI setting before exporting so balances remain sharp for reviewers, and use Targeted Mode to keep unmarked summary pages crisp and vector.'}
              </p>
            </div>
            <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
              <h3 className="font-bold text-[#0F172A] mb-1">
                {isAr ? 'كشوف الحسابات المشفرة بكلمة مرور' : 'Password-Protected Bank Statements'}
              </h3>
              <p>
                {isAr
                  ? 'يرفض المتصفح فتح الكشوف المشفرة مباشرة بدلاً من تجاوز حمايتها. إن كان لديك إذن بفتح الكشف، فك قفل نسخة محلية أولاً عبر أداة فتح قفل PDF ثم أعد تحميلها هنا للطمس.'
                  : 'Password-locked bank PDFs are rejected inside browser memory rather than silently bypassing encryption. If you are authorized to access the statement, decrypt a local copy in Unlock PDF first, then redact it here.'}
              </p>
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-[#E2E8F0] flex flex-wrap gap-4 text-xs font-semibold">
            <Link to="/unlock-pdf" className="text-[#2563EB] hover:underline">
              {isAr ? 'فك قفل كشف حساب مشفر أولاً ←' : 'Unlock an Encrypted Statement First →'}
            </Link>
            <Link to="/banking/us-banks" className="text-[#2563EB] hover:underline">
              {isAr ? 'دليل كشوف البنوك الأمريكية ←' : 'US Bank Statement Guides →'}
            </Link>
          </div>
        </section>

        {/* FAQs */}
        <FrequentlyAskedQuestions
          faqs={faqs}
          idPrefix="faq"
          resetKey={`${routePath}-${language}`}
          title={
            isAr
              ? isRedactRoute
                ? 'أسئلة شائعة حول طمس PDF وحماية البيانات'
                : 'أسئلة شائعة حول تعقيم الكشوف المالية والبيانات الوصفية'
              : isRedactRoute
                ? 'PDF Redaction FAQ: Blackout Safety & Local Privacy'
                : 'Financial Statement Redaction FAQ & Metadata Safety'
          }
        />
      </div>
    </div>
  );
};
