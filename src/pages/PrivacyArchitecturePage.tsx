import React from 'react';
import {
  CheckCircle2,
  Cpu,
  EyeOff,
  FileLock2,
  Github,
  Globe,
  HardDrive,
  Lock,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { Link } from '../components/Link';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { FaqSchemaItem } from '../lib/faqSchema';
import { useLocalizedPages, useTranslation } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { toLocalizedPath } from '../lib/router';
import { getSiteConfig } from '../lib/siteConfig';

function getPrivacyArchFaqsEn(adsEnabled: boolean): FaqSchemaItem[] {
  return [
    {
      question: 'Does PDFQuick ever upload my PDFs or images to a server?',
      answer:
        'No. File reading, page parsing, rendering, merging, OCR, compression, and redaction happen locally in your browser memory and dedicated Web Workers using client-side libraries such as pdf-lib, PDF.js, qpdf-wasm, and Tesseract.js. There is no file-upload endpoint or backend document database.',
    },
    {
      question: 'Are advertising or consent scripts loaded when I use PDF tools?',
      answer: adsEnabled
        ? 'No. Ads are currently configured on the allowlisted content page only (/how-we-protect-privacy and /ar/how-we-protect-privacy) behind consent (CMP), and remain blocked across the homepage, guides, legal pages, all PDF tool workspaces, and /verify.'
        : 'No. Ads are currently disabled; when configured and enabled, they apply strictly to the allowlisted content page only (/how-we-protect-privacy and /ar/how-we-protect-privacy) behind consent (CMP) and stay blocked across the homepage, guides, legal pages, all PDF tool workspaces, and /verify.',
    },
    {
      question: 'Can you truthfully claim privacy is absolute in every browser environment?',
      answer:
        'No single website can make absolute claims about your local device environment. While PDFQuick transmits zero document bytes to our servers, factors outside any site’s control—such as third-party browser extensions you install, shared public terminals, or unencrypted OS download folders—remain under your device security controls.',
    },
    {
      question: 'What small preferences stay in browser localStorage?',
      answer:
        'PDFQuick stores only lightweight local preferences in your browser: your light/dark theme choice, optional one-click auto-download toggle, recent tool presets, and advertising consent selection if ads are enabled. None of those keys store file contents or document names.',
    },
  ];
}

function getPrivacyArchFaqsAr(adsEnabled: boolean): FaqSchemaItem[] {
  return [
    {
      question: 'هل يرفع PDFQuick ملفات PDF أو الصور الخاصة بي إلى أي خادم؟',
      answer:
        'لا. تتم قراءة الملفات ومعالجة الصفحات والدمج والتوقيع والضغط والتعرف الضوئي والـ Redact محلياً داخل ذاكرة المتصفح وخيوط Web Workers عبر مكتبات تعمل على جهازك مثل pdf-lib وPDF.js وqpdf-wasm وTesseract.js، ولا يملك الموقع أي خادم استقبال أو قاعدة بيانات لتخزين مستنداتك.',
    },
    {
      question: 'هل تُحمَّل سكربتات الإعلانات أو إدارة الموافقة داخل صفحات الأدوات؟',
      answer: adsEnabled
        ? 'لا. الإعلانات مهيأة ومفعّلة حالياً على صفحة المحتوى المؤهلة فقط (/how-we-protect-privacy و/ar/how-we-protect-privacy) بعد موافقة الزائر، وتظل محجوبة كلياً في الصفحة الرئيسية والأدلة والصفحات القانونية وجميع صفحات أدوات PDF وصفحة /verify.'
        : 'لا. الإعلانات غير مفعّلة حالياً، وعند تهيئتها وتفعيلها تقتصر على صفحة المحتوى المؤهلة فقط (/how-we-protect-privacy و/ar/how-we-protect-privacy) بعد موافقة الزائر، وتظل محجوبة كلياً في الصفحة الرئيسية والأدلة والصفحات القانونية وجميع صفحات أدوات PDF وصفحة /verify.',
    },
    {
      question: 'لماذا يتجنب PDFQuick العبارات المطلقة في شرح الخصوصية؟',
      answer:
        'الشفافية التقنية تعني وصف الحدود الواقعية بصدق: لا يرسل الموقع بيانات ملفاتك عبر الشبكة، لكننا لا نتحكم في إضافات المتصفح المثبّتة على جهازك أو في مجلد التنزيلات أو استخدام حاسوب عام مشترك. لذلك ننصح بمسح التنزيلات وإغلاق التبويب بعد الاستخدام على الأجهزة المشتركة.',
    },
    {
      question: 'ما البيانات الخفيفة التي تُحفظ في localStorage داخل متصفحي؟',
      answer:
        'يقتصر التخزين المحلي على تفضيلات الواجهة فقط: اختيار الوضع الداكن أو الفاتح، خيار التنزيل التلقائي بعد المعالجة، وحالة موافقة الإعلانات إذا كانت الإعلانات مفعّلة. لا يُحفظ أي محتوى للمستندات أو أسماء ملفاتك.',
    },
  ];
}

export const PrivacyArchitecturePage: React.FC = () => {
  const { t, language } = useTranslation();
  const localizedPages = useLocalizedPages();
  const pa = localizedPages?.privacyArchitecture;
  const isAr = language === 'ar';
  const langMeta = getLanguageMeta(language);
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/how-we-protect-privacy', language);
  const pageUrl = `${baseUrl}${localizedPath}`;
  const { adsense, githubUrl, buildInfo } = getSiteConfig();

  const faqs = pa?.faqs?.length
    ? pa.faqs
    : isAr
      ? getPrivacyArchFaqsAr(adsense.isConfigured)
      : getPrivacyArchFaqsEn(adsense.isConfigured);
  const pageTitle =
    pa?.seoTitle ||
    (isAr
      ? 'كيف نحمي خصوصيتك: البنية المحلية والشفافية التقنية | PDFQuick'
      : 'How We Protect Your Privacy: Local Architecture & Honest Disclosures | PDFQuick');
  const pageDescription =
    pa?.seoDescription ||
    (isAr
      ? 'شرح صريح وواقعي لكيفية معالجة PDFQuick للملفات محلياً في المتصفح، متى تقتصر الإعلانات على صفحات المحتوى فقط، وما البيانات التي لا نجمعها أو نخزنها أبداً.'
      : 'An honest technical breakdown of what PDFQuick executes locally in browser RAM, how ads stay strictly off tool workspaces on content pages only, and what data is never collected.');

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: pageTitle,
        url: pageUrl,
        inLanguage: langMeta.schemaInLanguage,
        description: pageDescription,
      },
      buildBreadcrumbSchema(
        pa
          ? [
              { name: t('breadcrumbs.home'), path: toLocalizedPath('/', language) },
              { name: pa.seoH1, path: localizedPath },
            ]
          : isAr
            ? [
                { name: 'الرئيسية', path: '/ar' },
                { name: 'كيف نحمي خصوصيتك', path: '/ar/how-we-protect-privacy' },
              ]
            : [
                { name: 'Home', path: '/' },
                { name: 'How We Protect Your Privacy', path: '/how-we-protect-privacy' },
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
        path="/how-we-protect-privacy"
        schema={schema}
        faqs={faqs}
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <Breadcrumbs
          items={[
            { label: pa ? t('breadcrumbs.home') : isAr ? 'الرئيسية' : 'Home', href: '/' },
            { label: pa ? t('nav.verify') : isAr ? 'تحقق من الخصوصية' : 'Verify Privacy', href: '/verify' },
            { label: pa ? pa.seoH1 : isAr ? 'كيف نحمي خصوصيتك' : 'How We Protect Your Privacy' },
          ]}
        />

        {/* Hero Header */}
        <header className="pq-card p-6 sm:p-8 border-[#10B981]/30">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#ECFDF5] dark:bg-emerald-950/60 border border-[#10B981]/30 text-[#047857] dark:text-emerald-300 text-xs font-semibold mb-4">
            <ShieldCheck className="w-4 h-4" />
            <span>
              {pa
                ? pa.badge
                : isAr
                  ? 'شفافية تقنية صادقة · بلا مبالغات تسويقية'
                  : 'Honest Technical Architecture · Zero Marketing Hyperbole'}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-[var(--pq-text)] tracking-tight mb-3">
            {pa
              ? pa.seoH1
              : isAr
                ? 'كيف نحمي خصوصيتك في PDFQuick'
                : 'How We Protect Your Privacy in PDFQuick'}
          </h1>

          <p className="text-sm sm:text-base text-[var(--pq-text-muted)] leading-relaxed">
            {pa
              ? pa.heroSubtitle
              : isAr
                ? 'بدلاً من الشعارات المطلقة، يوضح هذا الدليل بدقة ما ينفَّذ داخل متصفحك، وكيف تُعزل الإعلانات عن صفحات الأدوات عندما تكون مفعّلة، وما البيانات التي لا يجمعها هذا التطبيق ولا يملك خادماً لتخزينها أساساً.'
                : 'Instead of vague marketing slogans, this page explains plainly what runs inside your browser memory, what happens on content pages if advertising is enabled, and what information PDFQuick has no backend to collect or store.'}
          </p>
          {pa?.heroDisclaimer && (
            <p className="mt-3 text-xs sm:text-sm text-[var(--pq-text-muted)] leading-relaxed">
              {pa.heroDisclaimer}
            </p>
          )}
        </header>

        {pa ? (
          <>
            <section className="pq-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[var(--pq-text)]">
                  {pa.pillarsHeading}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm text-[var(--pq-text-muted)]">
                {pa.pillars.map((pillar) => (
                  <div
                    key={pillar.title}
                    className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-2"
                  >
                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB] dark:text-blue-400">
                      {pillar.badge}
                    </div>
                    <h3 className="font-bold text-[var(--pq-text)]">{pillar.title}</h3>
                    <p className="leading-relaxed">{pillar.body}</p>
                    {pillar.note && (
                      <p className="text-[11px] font-medium text-[var(--pq-text-muted)] pt-1">
                        {pillar.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            <section className="pq-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[var(--pq-text)]">
                  {pa.notCollectedTitle}
                </h2>
              </div>

              <p
                data-testid="privacy-ads-status-statement"
                className="text-sm text-[var(--pq-text-muted)] leading-relaxed p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)]"
              >
                {adsense.isConfigured ? pa.adsEnabledStatement : pa.adsDisabledStatement}
              </p>

              <ul className="space-y-1.5 list-disc list-inside text-xs sm:text-sm text-[var(--pq-text-muted)] leading-relaxed">
                {pa.notCollectedItems.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="pq-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <Terminal className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <h2 className="text-lg font-bold text-[var(--pq-text)]">{pa.verifyCtaTitle}</h2>
              </div>
              <p className="text-sm text-[var(--pq-text-muted)] leading-relaxed">
                {pa.verifyCtaBody}
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/verify"
                  data-testid="privacy-page-verify-link"
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{pa.verifyCtaBtn}</span>
                </Link>

                <Link
                  to="/privacy"
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[var(--pq-bg-subtle)] hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-[var(--pq-border)] text-xs sm:text-sm font-semibold text-[var(--pq-text)] transition-colors"
                >
                  <Lock className="w-4 h-4" />
                  <span>{t('footer.privacy')}</span>
                </Link>

                <Link
                  to="/licenses"
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[var(--pq-bg-subtle)] hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-[var(--pq-border)] text-xs sm:text-sm font-semibold text-[var(--pq-text)] transition-colors"
                >
                  <span>{t('footer.licenses')}</span>
                </Link>

                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="privacy-trust-github-link"
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>{pa.githubBtn}</span>
                  </a>
                )}
              </div>

              {buildInfo.isConfigured && (
                <p className="text-xs text-[var(--pq-text-muted)] font-mono">
                  {t('footer.buildPrefix')}{' '}
                  {buildInfo.shortSha ? `${buildInfo.shortSha}` : ''}
                  {buildInfo.shortSha && buildInfo.buildDate ? ' · ' : ''}
                  {buildInfo.buildDate || ''}
                </p>
              )}
            </section>
          </>
        ) : (
          <>
            {/* Pillar 1: Local Processing */}
            <section className="pq-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <Cpu className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[var(--pq-text)]">
                  {isAr
                    ? '1. ما يعمل محلياً داخل متصفحك (Client-Side Execution)'
                    : '1. What Runs Locally Inside Your Browser'}
                </h2>
              </div>

              <p className="text-sm text-[var(--pq-text-muted)] leading-relaxed">
                {isAr
                  ? 'عند اختيار ملف PDF أو صورة، تُقرأ البيانات عبر واجهة File API في المتصفح وتُعالج داخل ذاكرة الوصول العشوائي (RAM) وخيوط Web Workers المخصصة على جهازك فقط دون إرسالها إلى أي خادم خارجي:'
                  : 'When you select a PDF or image file, the browser reads the bytes through the local File API and runs every transformation inside temporary RAM and Web Workers on your own device without transmitting document data to an external server:'}
              </p>

              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm text-[var(--pq-text-muted)]">
                <li className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-1">
                  <div className="font-bold text-[var(--pq-text)] flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                    <span>{isAr ? 'محركات PDF وWASM محلية' : 'Local PDF & WebAssembly Engines'}</span>
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'أدوات الدمج والتقسيم والضغط والتعديل والـ Redact وإصلاح الملفات والـ OCR تعمل عبر pdf-lib وPDF.js وqpdf-wasm وTesseract.js وملفات الخطوط والـ tessdata المستضافة كملفات ثابتة مع التطبيق.'
                      : 'Merging, splitting, compression, editing, redaction, PDF repair, and OCR run using pdf-lib, PDF.js, qpdf-wasm, and Tesseract.js with self-hosted fonts and tessdata assets bundled directly with the static app.'}
                  </p>
                </li>

                <li className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-1">
                  <div className="font-bold text-[var(--pq-text)] flex items-center gap-1.5">
                    <HardDrive className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                    <span>{isAr ? 'حارس ذاكرة وتنزيل محلي عبر blob:' : 'Memory Guard & Local blob: Export'}</span>
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'تنشئ المتصفحات روابط blob: مؤقتة في ذاكرة جهازك فقط لحفظ الملف الناتج على قرصك. وتُسترد الذاكرة عند إغلاق التبويب أو مسح قائمة الملفات دون استخدام أي مساحة سحابية.'
                      : 'Exported documents use in-memory browser blob: object URLs solely to save the generated file to your Downloads folder. Working memory is released when you clear the queue or close the tab.'}
                  </p>
                </li>
              </ul>
            </section>

            {/* Pillar 2: Advertising & CMP Isolation */}
            <section className="pq-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <Globe className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[var(--pq-text)]">
                  {adsense.isConfigured
                    ? isAr
                      ? '2. الإعلانات ومنصات الموافقة: صفحات المحتوى فقط'
                      : '2. Advertising & Consent Scripts: Content Pages Only'
                    : isAr
                      ? '2. الإعلانات ومنصات الموافقة (غير مفعّلة حالياً)'
                      : '2. Advertising & Consent Scripts (Currently Disabled)'}
                </h2>
              </div>

              <p
                data-testid="privacy-ads-status-statement"
                className="text-sm text-[var(--pq-text-muted)] leading-relaxed"
              >
                {adsense.isConfigured
                  ? isAr
                    ? 'الإعلانات مفعّلة حالياً في هذا النشر، وتكون في صفحات المحتوى المؤهلة فقط (/how-we-protect-privacy و/ar/how-we-protect-privacy) بعد موافقة الزائر، وتبقى محجوبة بالكامل في بقية الصفحات وصفحات الأدوات:'
                    : 'Ads are currently enabled on this deployment and load strictly on the allowlisted content page only (/how-we-protect-privacy and /ar/how-we-protect-privacy) behind consent, while staying blocked across all other pages and tool workspaces:'
                  : isAr
                    ? 'الإعلانات غير مفعّلة حالياً، وعند تفعيلها ستكون في صفحات المحتوى فقط (/how-we-protect-privacy و/ar/how-we-protect-privacy):'
                    : 'Ads are currently disabled; when enabled, they will appear strictly on content pages only (/how-we-protect-privacy and /ar/how-we-protect-privacy):'}
              </p>

              <div className="space-y-3 text-xs sm:text-sm text-[var(--pq-text-muted)]">
                <div className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)]">
                  <div className="font-bold text-[var(--pq-text)] mb-1">
                    {isAr ? 'صفحة المحتوى المؤهلة حالياً فقط' : 'Currently Allowlisted Content Page Only'}
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'عند تهيئة وتفعيل الإعلانات في بيئة الإنتاج، يُحمَّل سكربت Google AdSense ومنصة الموافقة المعتمدة (CMP) حصرياً على صفحة /how-we-protect-privacy (ونسختها العربية /ar/how-we-protect-privacy) بعد عرض خيار الموافقة للمستخدم (Consent Mode v2). وتبقى الصفحة الرئيسية والأدلة البنكية والمقالات الإرشادية (/guides/*) والصفحات القانونية مستبعدة حالياً.'
                      : 'When ads are configured and enabled in production, Google AdSense and the certified CMP script load exclusively on /how-we-protect-privacy (and /ar/how-we-protect-privacy) subject to Consent Mode v2 user choice. The homepage, banking guides, guide articles (/guides/*), and legal pages are currently excluded.'}
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)]">
                  <div className="font-bold text-[var(--pq-text)] mb-1">
                    {isAr
                      ? 'حظر كامل في جميع مساحات عمل الأدوات وصفحة التحقق'
                      : 'Blocked Across All PDF Tool Workspaces and /verify'}
                  </div>
                  <p className="leading-relaxed">
                    {isAr
                      ? 'تُستبعد جميع صفحات معالجة الملفات (مثل الدمج، التوقيع، التشفير، الطمس الآمن، واستمارة البنوك) وكذلك صفحة /verify من تحميل أي نصوص إعلانية أو شاشات CMP، بحيث تظل جلسة العمل مع ملفاتك الحساسة معزولة عن طرف ثالث.'
                      : 'Every document processing workspace (including Merge, Sign, Protect, Redact, Financial Form Filler, and Repair) plus /verify explicitly suppresses AdSense and CMP injection so sensitive document sessions stay free of third-party ad network scripts.'}
                  </p>
                </div>
              </div>
            </section>

            {/* Pillar 3: What We Never Collect + Realistic Boundaries */}
            <section className="pq-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <EyeOff className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <h2 className="text-lg sm:text-xl font-bold text-[var(--pq-text)]">
                  {isAr
                    ? '3. ما لا نجمعه أبداً — والحدود الواقعية التي يجب معرفتها'
                    : '3. What We Never Collect — Plus Realistic Security Boundaries'}
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[var(--pq-text-muted)]">
                <div className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-2">
                  <div className="font-bold text-[var(--pq-text)] flex items-center gap-1.5">
                    <FileLock2 className="w-4 h-4 text-[#059669] dark:text-emerald-400 shrink-0" />
                    <span>{isAr ? 'بيانات لا نجمعها ولا نملك خادماً لها' : 'Data Never Collected or Stored'}</span>
                  </div>
                  <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
                    <li>{isAr ? 'محتوى ملفات PDF أو الصور أو النصوص المستخرجة' : 'PDF contents, images, or OCR-extracted text'}</li>
                    <li>{isAr ? 'أسماء الملفات أو بيانات كشوف الحسابات أو النماذج' : 'Filenames, bank statement numbers, or form entries'}</li>
                    <li>{isAr ? 'كلمات مرور فتح أو تشفير الملفات أو التواقيع' : 'Encryption passwords or drawn/typed signatures'}</li>
                    <li>{isAr ? 'لا حسابات مستخدمين ولا قواعد بيانات ولا لوحة تحكم خفية' : 'No user accounts, databases, or server-side tracking logs'}</li>
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-[var(--pq-bg-subtle)] border border-[var(--pq-border)] space-y-2">
                  <div className="font-bold text-[var(--pq-text)] flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>{isAr ? 'مسؤوليات أمان جهازك المحلي' : 'Client-Device Security Boundaries'}</span>
                  </div>
                  <ul className="space-y-1.5 list-disc list-inside leading-relaxed">
                    <li>
                      {isAr
                        ? 'إضافات المتصفح المثبّتة من قِبلك قد تملك صلاحية قراءة الصفحات المفتوحة.'
                        : 'Browser extensions you install locally can inspect pages you visit.'}
                    </li>
                    <li>
                      {isAr
                        ? 'الملفات التي تقوم بتنزيلها تبقى داخل مجلد التنزيلات في جهازك حتى تحذفها يدوياً.'
                        : 'Downloaded PDFs remain in your device Downloads folder until you remove them.'}
                    </li>
                    <li>
                      {isAr
                        ? 'على الأجهزة العامة، أعد تشغيل المتصفح أو استخدم نافذة تصفح خاص وامسح التنزيلات بعد الانتهاء.'
                        : 'On shared computers, use a private browser session and clear downloaded outputs.'}
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Verification, Source & Metadata */}
            <section className="pq-card p-6 sm:p-8 space-y-4">
              <div className="flex items-center gap-2.5">
                <Terminal className="w-5 h-5 text-[#2563EB] dark:text-blue-400 shrink-0" />
                <h2 className="text-lg font-bold text-[var(--pq-text)]">
                  {isAr ? 'روابط التحقق والشفافية' : 'Independent Verification & Build Transparency'}
                </h2>
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/verify"
                  data-testid="privacy-page-verify-link"
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>{isAr ? 'افتح مختبر التحقق الحي (/verify)' : 'Open Live Verification Bench (/verify)'}</span>
                </Link>

                <Link
                  to="/privacy"
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[var(--pq-bg-subtle)] hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-[var(--pq-border)] text-xs sm:text-sm font-semibold text-[var(--pq-text)] transition-colors"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isAr ? 'سياسة الخصوصية الرسمية' : 'Full Privacy Policy'}</span>
                </Link>

                <Link
                  to="/licenses"
                  className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[var(--pq-bg-subtle)] hover:bg-slate-200/70 dark:hover:bg-slate-800 border border-[var(--pq-border)] text-xs sm:text-sm font-semibold text-[var(--pq-text)] transition-colors"
                >
                  <span>{isAr ? 'تراخيص المصادر المفتوحة' : 'Open-Source Licenses'}</span>
                </Link>

                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="privacy-trust-github-link"
                    className="inline-flex items-center gap-2 px-4 min-h-[44px] rounded-xl bg-[#0F172A] hover:bg-[#1E293B] dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs sm:text-sm font-bold shadow-sm transition-colors"
                  >
                    <Github className="w-4 h-4" />
                    <span>{isAr ? 'مستودع المشروع على GitHub' : 'Project on GitHub'}</span>
                  </a>
                )}
              </div>

              {buildInfo.isConfigured && (
                <p className="text-xs text-[var(--pq-text-muted)] font-mono">
                  {isAr ? 'بصمة البناء الحالية: ' : 'Current build fingerprint: '}
                  {buildInfo.shortSha ? `${buildInfo.shortSha}` : ''}
                  {buildInfo.shortSha && buildInfo.buildDate ? ' · ' : ''}
                  {buildInfo.buildDate || ''}
                </p>
              )}
            </section>
          </>
        )}

        <FrequentlyAskedQuestions
          faqs={faqs}
          title={
            pa?.faqsHeading ||
            (isAr ? 'الأسئلة الشائعة حول حماية الخصوصية' : 'Privacy Architecture FAQ')
          }
          idPrefix="privacy-arch-faq"
          resetKey={`privacy-arch-${language}`}
        />
      </div>
    </div>
  );
};
