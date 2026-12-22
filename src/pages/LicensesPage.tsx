import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Scale,
  Search,
  ShieldCheck,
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
import {
  THIRD_PARTY_EMBEDDED_ASSETS,
  THIRD_PARTY_LICENSE_SUMMARY,
  THIRD_PARTY_LICENSE_TEXTS,
  THIRD_PARTY_PACKAGES,
} from '../lib/generatedThirdPartyLicenses';
import { useTranslation } from '../lib/i18n';
import { toLocalizedPath } from '../lib/router';

export const LicensesPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/licenses', isAr ? 'ar' : 'en');
  const pageUrl = `${baseUrl}${localizedPath}`;

  const [query, setQuery] = useState('');
  const [licenseFilter, setLicenseFilter] = useState<string>('all');
  const [expandedAssetIds, setExpandedAssetIds] = useState<Record<string, boolean>>({});
  const [expandedPkgKeys, setExpandedPkgKeys] = useState<Record<string, boolean>>({});

  const pageTitle = isAr
    ? 'تراخيص المصادر المفتوحة والإشعارات القانونية | PDFQuick'
    : 'Open-Source Licenses & Third-Party Attributions | PDFQuick';
  const pageDescription = isAr
    ? 'قائمة شاملة ومولّدة آلياً بتراخيص حزم الإنتاج والخطوط (Noto OFL-1.1) ومحرك Tesseract وبيانات اللغات tessdata (Apache-2.0) المستخدمة في PDFQuick.'
    : 'Auto-generated inventory of production npm packages, Noto fonts (OFL-1.1), Tesseract OCR, and tessdata language packs (Apache-2.0) bundled in PDFQuick.';

  const faqs: FaqSchemaItem[] = isAr
    ? [
        {
          question: 'هل يتضمن PDFQuick أي مكتبات إنتاج بترخيص GPL أو AGPL أو SSPL غير مستثناة؟',
          answer:
            'لا. يشغّل المشروع فحصاً آلياً للتراخيص ضمن أوامر البناء (npm run license:check) يتحقق من جميع حزم الإنتاج المباشرة وغير المباشرة ويرفض أي ترخيص GPL أو AGPL أو LGPL أو SSPL أو غير معروف، مع توثيق استثناء واحد صريح لحزمة jszip ذات الترخيص المزدوج عبر اختيار ترخيص MIT.',
        },
        {
          question: 'ما هي تراخيص خطوط Noto وملفات التعرف الضوئي Tesseract وtessdata المضمّنة؟',
          answer:
            'خطوط Noto Sans وNoto Sans Arabic وNoto Sans Devanagari المضمّنة محلياً مرخّصة بموجب SIL Open Font License 1.1 (OFL-1.1)، بينما محرك Tesseract.js ومترجم WebAssembly وملفات بيانات اللغات tessdata_fast (بما في ذلك العربية والإنجليزية) وكذلك محرك QPDF WebAssembly مرخّصة بموجب Apache License 2.0.',
        },
        {
          question: 'لماذا استُبدلت مكتبة arabic-reshaper وما البديل المستخدم حالياً؟',
          answer:
            'كانت مكتبة arabic-reshaper تحمل ترخيص GPL-3.0، لذا أُزيلت بالكامل من حزم المشروع واستُبدلت بوحدة داخلية لتشكيل الحروف العربية استناداً إلى جداول Unicode Presentation Forms-B مع الاحتفاظ بمكتبة bidi-js ذات ترخيص MIT لمعالجة الاتجاه من اليمين إلى اليسار.',
        },
        {
          question: 'هل تدخل حزم MPL-2.0 مثل lightningcss في شيفرة المتصفح الخاصة بالمستخدم؟',
          answer:
            'حزمتا lightningcss (الإصداران 1.32.0 و1.33.0) تحملان ترخيص MPL-2.0 وتُستخدمان فقط وقت البناء ضمن Vite وTailwind CSS لترجمة أنماط CSS إلى ملفات ثابتة، ولا تدخلان في حزمة JavaScript التي ينفّذها متصفح المستخدم.',
        },
      ]
    : [
        {
          question: 'Does PDFQuick ship any unapproved GPL, AGPL, LGPL, or SSPL runtime dependencies?',
          answer:
            'No. Every build runs an automated production dependency audit (npm run license:check) that inspects direct and transitive packages and fails if GPL, AGPL, LGPL, SSPL, or UNKNOWN licenses appear. Dual-licensed jszip has a documented MIT license election.',
        },
        {
          question: 'Which licenses govern the bundled Noto fonts and Tesseract OCR / tessdata files?',
          answer:
            'Bundled Noto Sans, Noto Sans Arabic, and Noto Sans Devanagari fonts are licensed under the SIL Open Font License 1.1 (OFL-1.1). The self-hosted Tesseract.js worker, WebAssembly cores, tessdata_fast language models (including Arabic and English), and QPDF WebAssembly engine are licensed under Apache-2.0.',
        },
        {
          question: 'How is Arabic PDF shaping handled without GPL-licensed libraries?',
          answer:
            'PDFQuick removed the GPL-3.0 arabic-reshaper dependency and uses an original internal Arabic contextual glyph shaper built on Unicode Presentation Forms-B alongside MIT-licensed bidi-js for bidirectional reordering.',
        },
        {
          question: 'Can I download the full verbatim THIRD_PARTY_LICENSES notice file?',
          answer:
            'Yes. Both the structured table on this page and the downloadable /THIRD_PARTY_LICENSES.txt file are auto-generated directly from installed production package manifests, LICENSE files, and bundled asset attributions.',
        },
      ];

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        name: pageTitle,
        url: pageUrl,
        inLanguage: isAr ? ['ar', 'ar-SA'] : ['en-US', 'en-GB', 'en-CA', 'en-AU'],
        description: pageDescription,
      },
      buildBreadcrumbSchema(
        isAr
          ? [
              { name: 'الرئيسية', path: '/ar' },
              { name: 'تراخيص المصادر المفتوحة', path: '/ar/licenses' },
            ]
          : [
              { name: 'Home', path: '/' },
              { name: 'Open-Source Licenses', path: '/licenses' },
            ],
        baseUrl
      ),
    ],
  };

  const toggleAsset = (id: string) => {
    setExpandedAssetIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const togglePackage = (key: string) => {
    setExpandedPkgKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filterChips = useMemo(
    () => [
      { id: 'all', label: isAr ? 'الكل' : 'All' },
      { id: 'MIT', label: 'MIT' },
      { id: 'ISC', label: 'ISC' },
      { id: 'Apache-2.0', label: 'Apache-2.0' },
      { id: 'BSD', label: 'BSD / 0BSD' },
      { id: 'MPL-2.0', label: 'MPL-2.0' },
    ],
    [isAr]
  );

  const filteredPackages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return THIRD_PARTY_PACKAGES.filter((pkg) => {
      if (licenseFilter !== 'all') {
        if (licenseFilter === 'BSD') {
          if (!pkg.license.toUpperCase().includes('BSD')) return false;
        } else if (!pkg.license.includes(licenseFilter)) {
          return false;
        }
      }
      if (!q) return true;
      return (
        pkg.name.toLowerCase().includes(q) ||
        pkg.license.toLowerCase().includes(q) ||
        pkg.via.toLowerCase().includes(q)
      );
    });
  }, [query, licenseFilter]);

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={pageTitle}
        description={pageDescription}
        path="/licenses"
        schema={schema}
        faqs={faqs}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs
            items={[
              {
                label: isAr ? 'تراخيص المصادر المفتوحة' : 'Open-Source Licenses',
              },
            ]}
          />

          <div className="pt-5 text-start flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] mb-2">
                <Scale className="w-4 h-4 text-[#047857]" />
                <span>
                  {isAr
                    ? 'حوكمة التراخيص الآلية · فحص التراخيص عند البناء'
                    : 'Automated License Governance · Build-Time License Check'}
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
                {isAr
                  ? 'تراخيص المصادر المفتوحة والإسناد القانوني'
                  : 'Open-Source Licenses & Third-Party Notices'}
              </h1>
              <p className="text-sm text-[#475569] max-w-2xl leading-relaxed">
                {isAr
                  ? 'إفصاح كامل ومولّد آلياً لجميع مكتبات الإنتاج وخطوط Noto (اللاتينية والعربية والهندية Devanagari) ومحرك Tesseract وبيانات اللغات tessdata المضمّنة لتشغيل أدوات PDF محلياً في متصفحك.'
                  : 'Complete auto-generated inventory of every production npm library, bundled Noto fonts (Latin, Arabic, Devanagari), self-hosted Tesseract OCR engine, and tessdata models powering local in-browser PDF processing.'}
              </p>
            </div>

            <a
              href="/THIRD_PARTY_LICENSES.txt"
              download="THIRD_PARTY_LICENSES.txt"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold shadow-sm transition-colors shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>
                {isAr
                  ? 'تنزيل THIRD_PARTY_LICENSES.txt'
                  : 'Download THIRD_PARTY_LICENSES.txt'}
              </span>
            </a>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8 text-start">
        {/* Summary Metrics Grid */}
        <section aria-labelledby="license-summary-heading" className="pq-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-5 h-5 text-[#047857] shrink-0" />
              <h2 id="license-summary-heading" className="text-lg font-bold text-[#102A56]">
                {isAr ? 'ملخص الامتثال والتدقيق الآلي' : 'Automated Compliance & Audit Summary'}
              </h2>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857] text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>
                {isAr ? '0 حزم GPL/AGPL/LGPL/SSPL غير مصرح بها' : '0 Unapproved GPL/AGPL/LGPL/SSPL Packages'}
              </span>
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
              <div className="text-xs text-[#475569]">
                {isAr ? 'حزم الإنتاج المفحوصة' : 'Checked Production Packages'}
              </div>
              <div className="text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
                {THIRD_PARTY_LICENSE_SUMMARY.totalPackages}
              </div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                {isAr
                  ? `${THIRD_PARTY_LICENSE_SUMMARY.directPackages} مباشرة · ${THIRD_PARTY_LICENSE_SUMMARY.transitivePackages} غير مباشرة`
                  : `${THIRD_PARTY_LICENSE_SUMMARY.directPackages} direct · ${THIRD_PARTY_LICENSE_SUMMARY.transitivePackages} transitive`}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
              <div className="text-xs text-[#475569]">
                {isAr ? 'الأصول والنماذج المضمّنة' : 'Embedded Asset Bundles'}
              </div>
              <div className="text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
                {THIRD_PARTY_LICENSE_SUMMARY.embeddedAssetsCount}
              </div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                {isAr ? 'Noto + Tesseract + tessdata + QPDF' : 'Noto + Tesseract + tessdata + QPDF'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
              <div className="text-xs text-[#475569]">
                {isAr ? 'استثناءات اختيار الترخيص' : 'Documented Elections'}
              </div>
              <div className="text-2xl font-extrabold text-[#0F172A] mt-1 tabular-nums">
                {THIRD_PARTY_LICENSE_SUMMARY.exceptionsApplied.length}
              </div>
              <div className="text-[11px] text-[#475569] mt-0.5">
                {isAr ? 'jszip: اختيار MIT' : 'jszip: MIT elected'}
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0]">
              <div className="text-xs text-[#475569]">
                {isAr ? 'بوابة التكامل المستمر' : 'CI Policy Gate'}
              </div>
              <div className="text-sm font-bold text-[#047857] mt-1 font-mono">
                npm run license:check
              </div>
              <div className="text-[11px] text-[#475569] mt-1">
                {isAr ? 'يعمل قبل كل بناء إنتاجي' : 'Runs before every production build'}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#475569] leading-relaxed">
            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <h3 className="text-sm font-bold text-[#102A56]">
                {isAr ? 'سياسة اختيار الترخيص والتشكيل العربي' : 'Dual-License Election & Arabic Shaping Policy'}
              </h3>
              <p>
                {isAr
                  ? 'تُفحص جميع تبعيات الإنتاج المباشرة وغير المباشرة آلياً عبر scripts/license-audit.mjs قبل كل عملية بناء. تحمل حزمة jszip ترخيصاً مزدوجاً (MIT OR GPL-3.0-or-later)، ويختار مشروع PDFQuick ترخيص MIT صراحةً وفق ملف LICENSE.markdown الرسمي. كما تم الاستغناء عن مكتبة arabic-reshaper (GPL-3.0) واستبدالها بوحدة تشكيل عربية داخلية مع الإبقاء على bidi-js (MIT).'
                  : 'All direct and transitive production packages are checked by scripts/license-audit.mjs before every production build. Under upstream jszip dual licensing "(MIT OR GPL-3.0-or-later)", PDFQuick formally elects MIT as permitted by LICENSE.markdown. The former GPL-3.0 arabic-reshaper dependency was removed and replaced by an internal Unicode contextual shaper alongside MIT-licensed bidi-js.'}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
              <h3 className="text-sm font-bold text-[#102A56]">
                {isAr ? 'ملاحظة حول حزم MPL-2.0 وقت البناء' : 'Scope of Build-Time MPL-2.0 Packages'}
              </h3>
              <p>
                {isAr
                  ? 'عند فحص شجرة الإنتاج الكاملة، تظهر حزمتا lightningcss@1.32.0 وlightningcss@1.33.0 بترخيص MPL-2.0 ضمن مسار @tailwindcss/vite وvite. هاتان الحزمتان أداتا تجميع CSS على الجهاز أثناء البناء فقط ولا تدخلان في حزمة المتصفح النهائية للمستخدم.'
                  : 'Within the production dependency graph, lightningcss@1.32.0 and lightningcss@1.33.0 carry MPL-2.0 via @tailwindcss/vite and vite. Both run strictly as build-time CSS compilers and never enter the client-side browser JavaScript bundle.'}
              </p>
            </div>
          </div>
        </section>

        {/* Section 1: Embedded Fonts, Tesseract & tessdata */}
        <section aria-labelledby="embedded-assets-heading" className="pq-card p-6 sm:p-8 space-y-4">
          <div className="flex items-center gap-2.5 border-b border-[#E2E8F0] pb-4">
            <FileText className="w-5 h-5 text-[#2563EB] shrink-0" />
            <div>
              <h2 id="embedded-assets-heading" className="text-lg font-bold text-[#102A56]">
                {isAr
                  ? '1. الخطوط المضمّنة ومحرك OCR وحزم اللغات (OFL-1.1 وApache-2.0)'
                  : '1. Embedded Fonts, OCR Runtime & Language Models (OFL-1.1 & Apache-2.0)'}
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {isAr
                  ? 'جميع هذه الأصول مستضافة محلياً داخل التطبيق للعمل دون اتصال ودون طلب أي خطوط أو نماذج من خوادم خارجية.'
                  : 'All assets below are self-hosted inside PDFQuick for offline browser execution without fetching external CDNs.'}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {THIRD_PARTY_EMBEDDED_ASSETS.map((asset) => {
              const isExpanded = Boolean(expandedAssetIds[asset.id]);
              const panelId = `embedded-license-${asset.id}`;
              return (
                <div
                  key={asset.id}
                  className="p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-bold text-[#0F172A]">
                          {isAr ? asset.nameAr : asset.name}
                        </h3>
                        <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-bold bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8]">
                          {asset.license}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569]">
                        {isAr ? asset.purposeAr : asset.purposeEn}
                      </p>
                      <p className="text-[11px] text-[#475569] font-mono">
                        {asset.copyright} · {asset.files.length}{' '}
                        {isAr ? 'ملفات مضمّنة' : 'bundled files'}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleAsset(asset.id)}
                      aria-expanded={isExpanded}
                      aria-controls={panelId}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] transition-colors shrink-0 cursor-pointer"
                    >
                      <span>
                        {isExpanded
                          ? isAr
                            ? 'إخفاء نص الترخيص'
                            : 'Hide License Text'
                          : isAr
                            ? 'عرض نص الترخيص'
                            : 'View License Text'}
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <div id={panelId} className="pt-2 border-t border-[#E2E8F0] space-y-2">
                      <div className="text-[11px] text-[#475569] font-mono break-all">
                        {asset.files.join(' · ')}
                      </div>
                      <pre
                        dir="ltr"
                        className="p-3 rounded-lg bg-white border border-[#E2E8F0] text-[11px] text-[#0F172A] overflow-x-auto max-h-72 overflow-y-auto whitespace-pre-wrap leading-relaxed"
                      >
                        {THIRD_PARTY_LICENSE_TEXTS[asset.textIndex]}
                      </pre>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Section 2: Checked Production npm Packages */}
        <section aria-labelledby="npm-packages-heading" className="pq-card p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 id="npm-packages-heading" className="text-lg font-bold text-[#102A56]">
                {isAr
                  ? `2. حزم npm الإنتاجية (${THIRD_PARTY_PACKAGES.length} حزمة)`
                  : `2. Production npm Packages (${THIRD_PARTY_PACKAGES.length} Packages)`}
              </h2>
              <p className="text-xs text-[#475569] mt-0.5">
                {isAr
                  ? 'يعرض كل سجل اسم الحزمة والإصدار والترخيص الفعلي ومسار الاعتماد والنص الكامل للترخيص.'
                  : 'Each entry lists package name, version, effective license, dependency path, and full notice text.'}
              </p>
            </div>
            <div className="text-xs font-mono text-[#475569]">
              {isAr
                ? `المعروض: ${filteredPackages.length} من ${THIRD_PARTY_PACKAGES.length}`
                : `Showing ${filteredPackages.length} of ${THIRD_PARTY_PACKAGES.length}`}
            </div>
          </div>

          {/* Search & Filter Controls */}
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#475569] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label={isAr ? 'البحث في الحزم والتراخيص' : 'Search packages or licenses'}
                placeholder={
                  isAr
                    ? 'ابحث باسم الحزمة أو الترخيص (مثل: pdf-lib أو MIT أو lightningcss)...'
                    : 'Filter by package name, license, or dependency path...'
                }
                className="w-full ps-9 pe-3 py-2.5 text-xs rounded-xl bg-white border border-[#E2E8F0] text-[#0F172A] focus:outline-none focus:border-[#2563EB]"
              />
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label={isAr ? 'تصفية حسب الترخيص' : 'Filter by license'}>
              {filterChips.map((chip) => {
                const active = licenseFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setLicenseFilter(chip.id)}
                    aria-pressed={active}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white border-[#2563EB]'
                        : 'bg-[#F8FAFC] text-[#102A56] border-[#E2E8F0] hover:border-[#2563EB]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Package Rows */}
          <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] rounded-xl overflow-hidden bg-white">
            {filteredPackages.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#475569]">
                {isAr
                  ? 'لا توجد حزم مطابقة لعبارة البحث الحالية.'
                  : 'No packages match your current search or license filter.'}
              </div>
            ) : (
              filteredPackages.map((pkg) => {
                const pkgKey = `${pkg.name}@${pkg.version}`;
                const isExpanded = Boolean(expandedPkgKeys[pkgKey]);
                const panelId = `pkg-lic-${pkgKey.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
                return (
                  <div key={pkgKey} className="p-3.5 sm:p-4 bg-white">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs sm:text-sm font-bold text-[#0F172A]">
                            {pkg.name}
                          </span>
                          <span className="font-mono text-[11px] text-[#475569]">
                            v{pkg.version}
                          </span>
                          <span className="px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold bg-[#ECFDF5] border border-[#D1FAE5] text-[#047857]">
                            {pkg.license}
                          </span>
                          {pkg.isDirect && (
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8]">
                              {isAr ? 'مباشرة' : 'Direct'}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#475569] font-mono mt-1 truncate">
                          {pkg.via}
                        </div>
                        {pkg.exceptionNote && (
                          <div className="text-[11px] text-[#047857] mt-1 font-medium">
                            {pkg.exceptionNote}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => togglePackage(pkgKey)}
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-semibold text-[#102A56] transition-colors shrink-0 self-start sm:self-center cursor-pointer"
                      >
                        <span>
                          {isExpanded
                            ? isAr
                              ? 'إخفاء النص'
                              : 'Hide Notice'
                            : isAr
                              ? 'عرض الترخيص'
                              : 'License Text'}
                        </span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                      </button>
                    </div>

                    {isExpanded && (
                      <div id={panelId} className="mt-3 pt-2.5 border-t border-[#E2E8F0]">
                        <div className="text-[11px] text-[#475569] mb-1.5 font-mono">
                          {isAr ? 'مصدر الإشعار:' : 'Notice source:'} {pkg.sourceFile}
                        </div>
                        <pre
                          dir="ltr"
                          className="p-3 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[11px] text-[#0F172A] overflow-x-auto max-h-64 overflow-y-auto whitespace-pre-wrap leading-relaxed"
                        >
                          {THIRD_PARTY_LICENSE_TEXTS[pkg.textIndex]}
                        </pre>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-2 text-xs text-[#475569] flex flex-wrap items-center justify-between gap-2">
            <span>
              {isAr
                ? 'هل لديك استفسار قانوني أو سؤال عن الامتثال؟'
                : 'Have a licensing or compliance question?'}
            </span>
            <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
              {isAr ? 'تواصل مع فريق PDFQuick ←' : 'Contact PDFQuick Support →'}
            </Link>
          </div>
        </section>

        <FrequentlyAskedQuestions
          faqs={faqs}
          resetKey={localizedPath}
          idPrefix="licenses-faq"
          defaultOpenAll={true}
          className="my-4"
        />
      </div>
    </div>
  );
};
