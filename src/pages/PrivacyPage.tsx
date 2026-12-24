import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  EyeOff,
  SlidersHorizontal,
  CheckCircle2,
} from 'lucide-react';
import { Breadcrumbs } from '../components/Breadcrumbs';
import {
  SeoMeta,
  buildBreadcrumbSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { Link } from '../components/Link';
import { getSiteConfig } from '../lib/siteConfig';
import { SITE_COUNTS } from '../lib/siteCounts';
import {
  CmpIntegrationStatus,
  ConsentState,
  DEFAULT_DENIED_CONSENT,
  getCmpIntegrationStatus,
  getSavedConsentState,
  openCmpPreferences,
  resetConsentPreference,
  saveConsentPreference,
} from '../lib/consent';
import { useLocalizedPages, useTranslation } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { toLocalizedPath } from '../lib/router';

export const PrivacyPage: React.FC = () => {
  const { t, language } = useTranslation();
  const localizedPages = useLocalizedPages();
  const pp = localizedPages?.privacyPolicy;
  const isAr = language === 'ar';
  const langMeta = getLanguageMeta(language);
  const baseUrl = getProductionBaseUrl();
  const localizedPath = toLocalizedPath('/privacy', language);
  const pageUrl = `${baseUrl}${localizedPath}`;
  const { operator, cmp, adsense } = getSiteConfig();

  const [consentState, setConsentState] = useState<ConsentState>(DEFAULT_DENIED_CONSENT);
  const [cmpStatus, setCmpStatus] = useState<CmpIntegrationStatus>({
    hasLiveTcfApi: false,
    tcfCmpId: null,
    hasValidTcfString: false,
    hasGoogleFundingChoices: false,
    isExternalCmpActive: false,
    configuredProvider: cmp.provider as string,
    adsenseConfigured: adsense.isConfigured,
  });
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  useEffect(() => {
    setConsentState(getSavedConsentState());
    setCmpStatus(getCmpIntegrationStatus());

    const handleConsentUpdate = (ev: Event) => {
      const detail = (ev as CustomEvent<ConsentState>).detail;
      if (detail) setConsentState(detail);
    };
    window.addEventListener('pdfquick:consent-updated', handleConsentUpdate);
    return () => window.removeEventListener('pdfquick:consent-updated', handleConsentUpdate);
  }, []);

  const handleRejectAll = () => {
    const next = saveConsentPreference({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
    setConsentState(next);
    setSavedNotice(
      isAr
        ? 'تم تعيين جميع إشارات تخزين الإعلانات والتحليلات الاختيارية إلى مرفوض (Denied) ولن يتم تحميل Google AdSense.'
        : 'All optional ad & analytics storage signals set to Denied. Google AdSense scripts will not load.'
    );
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleAcceptEssential = () => {
    const next = saveConsentPreference({
      ad_storage: 'granted',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
    setConsentState(next);
    setSavedNotice(
      isAr
        ? 'تم حفظ التفضيل محلياً. لا تُحمّل الإعلانات حتى تعيد منصة CMP المهيأة إشارة موافقة صالحة.'
        : 'Non-personalized preference saved locally. Ads remain blocked until the configured CMP returns a valid consent signal.'
    );
    setTimeout(() => setSavedNotice(null), 3500);
  };

  const handleResetDefault = () => {
    const next = resetConsentPreference();
    setConsentState(next);
    setSavedNotice(
      isAr
        ? 'تمت إعادة التعيين إلى الحالة الافتراضية الخاصة برفض الإعلانات (Denied) مع إزالة سكربتات الإعلان.'
        : 'Reset to default privacy-first Denied state until explicit consent is given.'
    );
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleOpenExternalCmp = () => {
    const opened = openCmpPreferences();
    if (!opened) {
      setSavedNotice(
        isAr
          ? 'لا يوجد سكربت CMP خارجي محمّل حالياً. استخدم أدوات التحكم المحلية أدناه.'
          : 'No external CMP script is currently loaded. Use the local Consent controls below.'
      );
      setTimeout(() => setSavedNotice(null), 4000);
    }
  };

  const hasExternalCmp = Boolean(
    cmp.isConfigured ||
      cmpStatus.hasGoogleFundingChoices ||
      (cmpStatus.isExternalCmpActive && cmpStatus.tcfCmpId)
  );

  const pageTitle =
    pp?.seoTitle ||
    (isAr
      ? 'سياسة الخصوصية – حماية البيانات داخل المتصفح | PDFQuick'
      : 'Privacy Policy – Client-Side Data Protection | PDFQuick');
  const pageDescription =
    pp?.seoDescription ||
    (isAr
      ? 'سياسة الخصوصية لـ PDFQuick: تعرّف على بقاء مستنداتك داخل متصفحك، وإدارة الذاكرة المؤقتة، وضوابط الموافقة على الإعلانات (EEA/UK).'
      : 'Comprehensive privacy policy for PDFQuick. Learn how documents remain on your device, how browser memory is handled, and our EEA/UK consent controls.');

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
        pp
          ? [
              { name: t('breadcrumbs.home'), path: toLocalizedPath('/', language) },
              { name: pp.seoH1, path: localizedPath },
            ]
          : isAr
            ? [
                { name: 'الرئيسية', path: '/ar' },
                { name: 'سياسة الخصوصية', path: '/ar/privacy' },
              ]
            : [
                { name: 'Home', path: '/' },
                { name: 'Privacy Policy', path: '/privacy' },
              ],
        baseUrl
      ),
    ],
  };

  const statusBadgeText = (() => {
    if (cmpStatus.hasGoogleFundingChoices) {
      return isAr ? 'Google Funding Choices نشط على صفحات المحتوى' : 'Funding Choices CMP Loaded on Content Pages';
    }
    if (cmpStatus.isExternalCmpActive && cmpStatus.tcfCmpId) {
      return isAr
        ? `منصة TCF CMP خارجية نشطة (ID #${cmpStatus.tcfCmpId})`
        : `External TCF CMP Loaded (ID #${cmpStatus.tcfCmpId})`;
    }
    if (adsense.isConfigured) {
      return isAr
        ? 'AdSense مهيأ ومفعّل بعد الموافقة على /how-we-protect-privacy فقط (0 إعلانات في الأدوات)'
        : 'AdSense Configured Post-Consent on /how-we-protect-privacy Only (0 Ads on Tool Pages)';
    }
    return isAr ? 'الإعلانات غير مفعّلة' : 'Advertising Disabled';
  })();

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title={pageTitle}
        description={pageDescription}
        path="/privacy"
        schema={schema}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs items={[{ label: pp ? pp.seoH1 : isAr ? 'سياسة الخصوصية' : 'Privacy Policy' }]} />

          <div className="pt-5 text-start">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#047857] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#047857]" />
              <span>{pp ? pp.badge : isAr ? 'معمارية الخصوصية أولاً' : 'Privacy-First Architecture'}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
              {pp ? pp.seoH1 : isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
            </h1>
            <p className="text-xs text-[#475569] font-mono">
              {pp
                ? pp.effectiveDate.replace('{date}', operator.effectiveDate)
                : isAr
                  ? `تاريخ السريان: ${operator.effectiveDate} · إفصاحات الخصوصية وضوابط الموافقة (EEA/UK)`
                  : `Effective Date: ${operator.effectiveDate} · Plain Language Privacy & EEA/UK Consent Disclosures`}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        <div className="pq-card p-6 sm:p-10 space-y-8 text-sm text-[#0F172A] leading-relaxed">
          {pp ? (
            <>
              <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                <h2 className="text-base font-bold text-[#102A56] mb-2 flex items-center gap-2">
                  <EyeOff className="w-4 h-4 text-[#2563EB]" />
                  {pp.summaryHeading}
                </h2>
                <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">{pp.summaryBody}</p>
              </div>

              {pp.sections.map((section) => (
                <section key={section.heading}>
                  <h2 className="text-lg font-bold text-[#102A56] mb-3">{section.heading}</h2>
                  {section.paragraphs.map((p, idx) => (
                    <p key={idx} className={idx > 0 ? 'mt-2 text-[#475569]' : 'text-[#475569]'}>
                      {p}
                    </p>
                  ))}
                  {section.bullets && section.bullets.length > 0 && (
                    <ul className="list-disc ps-5 space-y-1.5 mt-2 text-[#475569]">
                      {section.bullets.map((b, bIdx) => (
                        <li key={bIdx}>{b}</li>
                      ))}
                    </ul>
                  )}
                  {section.afterParagraph && (
                    <p className="mt-2 text-[#475569]">{section.afterParagraph}</p>
                  )}
                </section>
              ))}

              <section id="consent-settings" className="scroll-mt-20">
                <h2 className="text-lg font-bold text-[#102A56] mb-3">{pp.consentHeading}</h2>
                <p className="text-[#475569]">{pp.consentBody}</p>

                <div className="mt-4 p-5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-2xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                    <div className="flex items-center gap-2">
                      <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
                      <h3 className="text-sm font-bold text-[#102A56]">{pp.consentHeading}</h3>
                    </div>
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 text-[#102A56]">
                      {pp.consentUpdatedPrefix} {consentState.ad_storage}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                      <div className="text-[#475569] text-[11px]">ad_storage</div>
                      <div className="font-mono font-bold text-[#102A56] mt-0.5">
                        {consentState.ad_storage}
                      </div>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                      <div className="text-[#475569] text-[11px]">ad_user_data</div>
                      <div className="font-mono font-bold text-[#102A56] mt-0.5">
                        {consentState.ad_user_data}
                      </div>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                      <div className="text-[#475569] text-[11px]">ad_personalization</div>
                      <div className="font-mono font-bold text-[#102A56] mt-0.5">
                        {consentState.ad_personalization}
                      </div>
                    </div>
                    <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                      <div className="text-[#475569] text-[11px]">analytics_storage</div>
                      <div className="font-mono font-bold text-[#102A56] mt-0.5">
                        {consentState.analytics_storage}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={handleRejectAll}
                      className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-[#102A56] text-white hover:bg-[#1A3C75] transition-colors cursor-pointer"
                    >
                      {pp.consentEssentialBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleAcceptEssential}
                      className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-white border border-[#E2E8F0] text-[#17243A] hover:border-[#2563EB] transition-colors cursor-pointer"
                    >
                      {pp.consentAcceptBtn}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetDefault}
                      className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#102A56] transition-colors cursor-pointer"
                    >
                      {t('consent.decline')}
                    </button>
                    {hasExternalCmp && (
                      <button
                        type="button"
                        onClick={handleOpenExternalCmp}
                        className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                      >
                        {t('consent.settings')}
                      </button>
                    )}
                  </div>

                  {savedNotice && (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{consentState.ad_storage === 'granted' ? pp.consentAcceptBtn : pp.consentEssentialBtn}</span>
                    </div>
                  )}
                </div>
              </section>

              <section>
                <h2 className="text-lg font-bold text-[#102A56] mb-3">{pp.contactHeading}</h2>
                <p className="text-[#475569]">
                  {pp.contactBody}{' '}
                  <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                    {t('footer.contact')}
                  </Link>
                  {operator.privacyEmail ? ` (${operator.privacyEmail})` : ''}
                </p>
              </section>
            </>
          ) : (
            <>
          {/* Executive Summary Card */}
          <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <h2 className="text-base font-bold text-[#102A56] mb-2.5 flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-[#2563EB]" />
              {isAr ? 'ملخص التزاماتنا بالخصوصية' : 'Summary of Our Privacy Commitments'}
            </h2>
            <ul className="text-xs space-y-2 text-[#475569]">
              {isAr ? (
                <>
                  <li>
                    • <strong className="text-[#17243A]">لا يتم رفع أي مستند:</strong> عند استخدام الدمج أو التقسيم أو الضغط أو OCR أو الحجب أو فك القفل أو التحويل، تُحمَّل الملفات داخل ذاكرة متصفحك المحلية فقط ولا تُرسل أبداً إلى خوادمنا.
                  </li>
                  <li>
                    • <strong className="text-[#17243A]">دون حسابات أو تسجيل:</strong> لا تحتاج إلى إنشاء حساب أو إدخال بريد إلكتروني لاستخدام أي أداة في PDFQuick.
                  </li>
                  <li>
                    • <strong className="text-[#17243A]">عدم تتبع محتوى الملفات:</strong> لا يمكننا الاطلاع على نصوص مستنداتك أو صورها أو أسمائها أو كشوفك البنكية أو بياناتها الوصفية.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    • <strong className="text-[#17243A]">No Document Uploads:</strong> When you use Merge, Split, Compress, OCR, Redaction, Unlock, or conversion tools, files load directly into your browser&apos;s local sandbox memory. They are never transmitted across the network to our servers.
                  </li>
                  <li>
                    • <strong className="text-[#17243A]">No Accounts Required:</strong> You do not need to register, provide an email address, or create a profile to use PDFQuick.
                  </li>
                  <li>
                    • <strong className="text-[#17243A]">No Tracking of Document Content:</strong> We cannot inspect, log, or read your document text, images, filenames, bank statements, or metadata.
                  </li>
                </>
              )}
            </ul>
          </div>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              {isAr ? '1. كيف تتم معالجة المستندات محلياً' : '1. How Local Document Processing Works'}
            </h2>
            <p className="text-[#475569]">
              {isAr
                ? 'بخلاف خدمات PDF السحابية التقليدية التي ترفع مستنداتك إلى خوادم خارجية، تم تصميم PDFQuick كتطبيق ويب يعمل بالكامل على طرف العميل داخل متصفحك.'
                : 'Unlike traditional cloud-based PDF web services that upload your documents to backend servers, PDFQuick is engineered as a client-side web application.'}
            </p>
            <p className="mt-2 text-[#475569]">
              {isAr ? (
                <>
                  باستخدام HTML5 File API وHTML5 Canvas ومكتبات JavaScript/WebAssembly المحلية (pdf-lib وPDF.js وJSZip وTesseract.js)، تجري جميع عمليات التحليل وOCR وتعبئة النماذج المالية والحجب الفعلي وضغط الملفات على جهازك مباشرة. وعند اكتمال المعالجة، يتم تنزيل الملف الناتج من ذاكرة المتصفح عبر روابط محلية بصيغة{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    blob:
                  </code>
                  .
                </>
              ) : (
                <>
                  Using the HTML5 File API, HTML5 Canvas, and local WebAssembly/JavaScript libraries (pdf-lib, PDF.js, JSZip, and Tesseract.js), all PDF parsing, OCR text recognition, financial form filling, true redaction, and document compression happen locally on your computer, tablet, or smartphone. When processing finishes, output files download directly from browser memory via local{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    blob:
                  </code>{' '}
                  URLs.
                </>
              )}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              {isAr
                ? '2. إدارة الذاكرة، ذاكرة العمل دون اتصال (PWA)، وتحرير الموارد'
                : '2. Memory Management, Offline PWA Cache & Resource Disposal'}
            </h2>
            <p className="text-[#475569]">
              {isAr ? 'عند تحميل أي مستند:' : 'When a document is loaded:'}
            </p>
            <ul className="list-disc ps-5 space-y-1.5 mt-2 text-[#475569]">
              {isAr ? (
                <>
                  <li>تبقى المخازن الثنائية المؤقتة حصرياً في ذاكرة RAM المتقلبة المخصّصة لتبويب المتصفح فقط.</li>
                  <li>
                    يتم تحرير روابط التنزيل المؤقتة عبر{' '}
                    <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                      URL.revokeObjectURL()
                    </code>{' '}
                    بعد انتهاء التحميل.
                  </li>
                  <li>إغلاق تبويب المتصفح أو تحديثه يمسح مخازن المستندات من الذاكرة فوراً.</li>
                  <li>
                    يخزّن مشغّل الخدمة (Service Worker) الخاص بـ PDFQuick الهيكل الأساسي للتطبيق مسبقاً فقط، ثم يحفظ سكربتات PDF.js والخطوط وحزم qpdf وOCR عند الطلب بعد أول استخدام—ولا يخزّن أبداً ملفات PDF الخاصة بالمستخدم.
                  </li>
                </>
              ) : (
                <>
                  <li>
                    Temporary binary buffers reside exclusively in your web browser&apos;s volatile RAM allocated to that tab.
                  </li>
                  <li>
                    Generated download URLs are revoked via{' '}
                    <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                      URL.revokeObjectURL()
                    </code>{' '}
                    once complete.
                  </li>
                  <li>
                    Closing or refreshing the browser tab purges allocated document buffers from RAM.
                  </li>
                  <li>
                    PDFQuick&apos;s Service Worker precaches only the lightweight app shell, and caches PDF worker scripts, fonts, qpdf, and optional OCR language packs on demand when used—never user-selected PDF files.
                  </li>
                </>
              )}
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-amber-800">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              {isAr
                ? '3. إرشاد أمني مهم للمستخدمين (الأجهزة المشتركة والعامة)'
                : '3. Important User Security Guidance (Shared & Public Devices)'}
            </h2>
            <div className="p-4 bg-amber-50/75 border border-amber-200 rounded-xl text-xs text-amber-950 leading-relaxed">
              <p className="font-semibold mb-1">
                {isAr
                  ? 'لا تعالج المستندات الحساسة على أجهزة عامة أو غير موثوقة:'
                  : 'Do not process sensitive documents on untrusted or public devices:'}
              </p>
              <p>
                {isAr
                  ? 'رغم أن PDFQuick لا يرسل ملفاتك عبر الإنترنت، فإن المتصفح يحفظ النسخ التي تقوم بتنزيلها في مجلد التنزيلات على الجهاز. على الأجهزة المشتركة، استخدم التصفح المتخفي واحذف الملفات المنزّلة قبل تسجيل الخروج.'
                  : "While PDFQuick does not transmit your files over the Internet, your browser still writes downloaded output to your device's Downloads folder. On a shared or public computer, always use a Private/Incognito window and delete downloaded files before signing out."}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              {isAr
                ? '4. ملفات الارتباط، التخزين المحلي، وتتبع الخصوصية'
                : '4. Cookies, Local Storage & Privacy Tracking'}
            </h2>
            <p className="text-[#475569]">
              {isAr
                ? adsense.isConfigured
                  ? 'لا تشغّل برمجيات PDFQuick الخاصة أو أدوات المستندات أي بكسلات تتبع أو سكربتات بصمة متصفح ولا تقرأ أو تخزّن محتوى مستنداتك أبداً. غير أن سكربتات الإعلانات الخارجية المهيأة على صفحة المحتوى المؤهلة فقط (الموضّحة في القسم 5) قد تضع ملفات ارتباط أو تخزيناً محلياً أو تستقبل إشارات عرض الإعلانات وفق سياسات الخصوصية وإعدادات الموافقة الخاصة بها.'
                  : 'لا تشغّل برمجيات PDFQuick الخاصة أو أدوات المستندات أي بكسلات تتبع أو سكربتات بصمة متصفح ولا تقرأ أو تخزّن محتوى مستنداتك أبداً. الإعلانات الخارجية غير مهيأة وغير مفعّلة حالياً؛ وإذا فُعّلت مستقبلاً على صفحة المحتوى المؤهلة الموضّحة في القسم 5، فقد تضع ملفات ارتباط أو تستقبل إشارات عرض الإعلانات وفق سياسات الخصوصية وإعدادات الموافقة الخاصة بها.'
                : adsense.isConfigured
                  ? 'PDFQuick’s own application code and document tools do not run analytics pixels, fingerprinting scripts, or cross-site trackers, and never store or inspect document contents. However, third-party advertising scripts configured on the allowlisted content page only (as disclosed in Section 5) may set cookies, use browser storage, or collect standard ad-delivery signals under their own privacy policies and consent settings.'
                  : 'PDFQuick’s own application code and document tools do not run analytics pixels, fingerprinting scripts, or cross-site trackers, and never store or inspect document contents. External advertising scripts are currently disabled and not configured; if enabled later on the allowlisted content page disclosed in Section 5, they may set cookies or collect standard ad-delivery signals under their own privacy policies and consent settings.'}
            </p>
            <p className="mt-2 text-[#475569]">
              {isAr ? (
                <>
                  التفضيلات المحلية البحتة — مثل لغة الواجهة المختارة (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    pdfquick_lang
                  </code>
                  )، وعدادات العمليات الاختيارية المعطّلة افتراضياً (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    pdfquick_local_history_opt_in
                  </code>
                  )، وتفضيل الموافقة الإعلانية المحلي (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    pdfquick_consent_v1
                  </code>
                  ) — تبقى داخل localStorage في متصفحك فقط.
                </>
              ) : (
                <>
                  Strictly local preferences—your selected UI language (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    pdfquick_lang
                  </code>
                  ), optional opt-in operation counters disabled by default (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    pdfquick_local_history_opt_in
                  </code>
                  ), and your local ad-consent preference (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                    pdfquick_consent_v1
                  </code>
                  )—stay solely inside your browser&apos;s localStorage.
                </>
              )}
            </p>
            <p className="mt-2 text-[#475569]">
              {isAr
                ? 'قد يسجّل مزود الاستضافة سجلات HTTP القياسية (مثل عنوان IP لطلب الصفحة وسلسلة المتصفح) لأغراض الأمان والحماية من الهجمات فقط، ولا تتضمن هذه السجلات أي محتوى من مستنداتك.'
                : 'Standard web hosting logs (such as HTTP request IP addresses and user-agent strings) may be recorded by infrastructure providers strictly for reliability, security headers, and DDoS mitigation. These logs never contain document contents.'}
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              {isAr
                ? '5. الأطراف الثالثة، الإعلانات (Google AdSense)، وملفات الارتباط الإعلانية'
                : '5. Third-Party Scripts, Advertising (Google AdSense) & Ad Cookies'}
            </h2>
            <p className="text-[#475569]">
              {isAr ? (
                <>
                  <strong className="text-[#0F172A]">
                    {`صفحات أدوات PDF التفاعلية (${SITE_COUNTS.totalTools} أداة وصفحة التحقق باللغتين العربية والإنجليزية):`}
                  </strong>{' '}
                  لا تحمّل أي سكربتات إعلانية أو شبكات تتبع أو منصات إدارة موافقة من طرف ثالث إطلاقاً. ولا يُحمّل سوى مشغّل الخدمة المحلي الخاص بـ PDFQuick (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">/sw.js</code>
                  ) للعمل دون اتصال.
                </>
              ) : (
                <>
                  <strong className="text-[#0F172A]">
                    {`Interactive PDF Tool & Verify Pages (all ${SITE_COUNTS.totalTools} tools + /verify in EN & AR):`}
                  </strong>{' '}
                  Zero third-party advertising networks, CMP scripts, or analytics trackers ever load on tool workspace pages. Only PDFQuick&apos;s own offline PWA Service Worker (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">/sw.js</code>
                  ) is registered.
                </>
              )}
            </p>
            <p className="mt-2.5 text-[#475569]">
              {isAr ? (
                <>
                  <strong className="text-[#0F172A]">صفحة المحتوى المؤهلة حالياً فقط (/how-we-protect-privacy و/ar/how-we-protect-privacy):</strong>{' '}
                  نضبط أولاً إشارات Google Consent Mode v2 (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">ad_storage</code>
                  ،{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">ad_user_data</code>
                  ،{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">ad_personalization</code>
                  ، و
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">analytics_storage</code>
                  ) على الحالة الافتراضية{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">denied</code>
                  . وتبقى الصفحة الرئيسية والأدلة البنكية والمقالات الإرشادية (/guides/*) وأدلة التصفح والصفحات القانونية مستبعدة حالياً من القائمة المسموح بها للإعلانات.{' '}
                  {adsense.isConfigured ? (
                    <>
                      تتولى منصة CMP المهيأة (مثل Google Funding Choices عبر{' '}
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        fundingchoicesmessages.google.com
                      </code>
                      ) إدارة قرارات الموافقة لحساب الناشر (
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        {adsense.clientId || 'ca-pub-1175958520157388'}
                      </code>
                      ) على صفحة المحتوى المؤهلة فقط. ولا يُحمّل Google AdSense إلا بعد استلام قرار TCF مكتمل وإشارة موافقة صالحة لـ ad_storage، وبعيداً عن أزرار الأدوات.
                    </>
                  ) : (
                    <>
                      الإعلانات وسكربتات CMP الخارجية غير مفعّلة حالياً؛ ولا يُحمّل سكربت Google AdSense ولا منصة Google Funding Choices (
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        fundingchoicesmessages.google.com
                      </code>
                      ). وعند تهيئتها وتفعيلها لاحقاً لحساب الناشر (
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        {adsense.clientId || 'ca-pub-1175958520157388'}
                      </code>
                      )، لن تُحمّل إلا على صفحة المحتوى المؤهلة وبعد استلام موافقة صالحة عبر CMP.
                    </>
                  )}
                </>
              ) : (
                <>
                  <strong className="text-[#0F172A]">Currently allowlisted content page only (/how-we-protect-privacy and /ar/how-we-protect-privacy):</strong>{' '}
                  Google Consent Mode v2 signals (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">ad_storage</code>,{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">ad_user_data</code>,{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">ad_personalization</code>, and{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">analytics_storage</code>
                  ) default strictly to{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">denied</code>{' '}
                  prior to any choice. The homepage, banking guides, guide articles (/guides/*), directories, and legal pages are currently excluded from the ad allowlist.{' '}
                  {adsense.isConfigured ? (
                    <>
                      The configured CMP (such as Google Funding Choices at{' '}
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        fundingchoicesmessages.google.com
                      </code>
                      ) manages consent decisions for publisher account{' '}
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        {adsense.clientId || 'ca-pub-1175958520157388'}
                      </code>{' '}
                      on the allowlisted content page only. Google AdSense is injected only after the CMP returns a completed TCF decision and a valid ad_storage consent signal, separated from tool controls.
                    </>
                  ) : (
                    <>
                      Advertising and external CMP scripts are currently disabled; neither Google AdSense nor Google Funding Choices (
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        fundingchoicesmessages.google.com
                      </code>
                      ) is loaded. When configured and enabled for publisher account{' '}
                      <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">
                        {adsense.clientId || 'ca-pub-1175958520157388'}
                      </code>
                      , scripts load only on the allowlisted content page after a valid CMP consent decision.
                    </>
                  )}
                </>
              )}
            </p>
            <p className="mt-2.5 text-[#475569]">
              {isAr ? (
                <>
                  عند السماح بـ Google AdSense على صفحات المحتوى، قد يستخدم مزود Google وشركاؤه ملفات ارتباط لعرض الإعلانات وقياس تكرارها ومنع الاحتيال (بما في ذلك ملفات مثل{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">__gads</code>
                  ،{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">__gpi</code>
                  ، أو{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">IDE</code>
                  {' '}عند تفعيل التخصيص). يمكنك تعطيل الإعلانات المخصّصة في أي وقت عبر اختيار «السماح بالإعلانات غير المخصّصة فقط» أو «رفض جميع تخزينات الإعلانات» أدناه، أو مباشرة عبر{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2563EB] font-semibold underline"
                  >
                    إعدادات إعلانات Google (adssettings.google.com)
                  </a>
                  . للاطلاع على كيفية استخدام Google للبيانات عند استخدام مواقع أو تطبيقات شركائها، راجع{' '}
                  <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-[#2563EB] font-semibold underline">
                    كيفية استخدام Google للبيانات على مواقع الشركاء
                  </a>
                  . لا يصل Google AdSense ولا شركاء الإعلانات إلى محتوى ملفات PDF التي تعالجها الأدوات محلياً في متصفحك.
                </>
              ) : (
                <>
                  When Google AdSense is permitted on content pages, Google and certified partners may set standard advertising cookies for delivery, frequency capping, and fraud prevention (such as{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">__gads</code>,{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">__gpi</code>, or{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 rounded text-xs text-[#102A56]">IDE</code>{' '}
                  when personalization is enabled). You can disable personalized ads anytime by choosing &ldquo;Allow Non-Personalized Ads Only&rdquo; or &ldquo;Deny All Ad &amp; Analytics Storage&rdquo; below, or via{' '}
                  <a
                    href="https://adssettings.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#2563EB] font-semibold underline"
                  >
                    Google Ads Settings (adssettings.google.com)
                  </a>
                  . For details about Google's data use on partner sites and apps, read{' '}
                  <a href="https://policies.google.com/technologies/partner-sites" target="_blank" rel="noopener noreferrer" className="text-[#2563EB] font-semibold underline">
                    How Google uses data when you use our partners' sites or apps
                  </a>
                  . AdSense and advertising partners do not receive the PDF file contents processed locally by the tools in your browser.
                </>
              )}
            </p>
          </section>

          <section id="consent-settings" className="scroll-mt-20">
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              {isAr
                ? '6. ضوابط موافقة الإعلانات وحالة Google Consent Mode v2'
                : '6. Ad Consent Controls & Google Consent Mode v2 Status'}
            </h2>
            <p className="text-[#475569]">
              {isAr ? (
                <>
                  يهيّئ PDFQuick إشارات Google Consent Mode v2 (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    ad_storage
                  </code>
                  ،{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    ad_user_data
                  </code>
                  ،{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    ad_personalization
                  </code>
                  ، و{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    analytics_storage
                  </code>
                  ) بالحالة الافتراضية{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    denied
                  </code>{' '}
                  {`قبل تحميل أي سكربت إعلاني. لا يُحقن Google AdSense إطلاقاً قبل الموافقة، ويبقى معزولاً بالكامل عن جميع مساحات أدوات PDF الـ ${SITE_COUNTS.totalTools} وصفحة التحقق باللغتين العربية والإنجليزية.`}
                </>
              ) : (
                <>
                  PDFQuick initializes Google Consent Mode v2 signals (
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    ad_storage
                  </code>
                  ,{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    ad_user_data
                  </code>
                  ,{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    ad_personalization
                  </code>
                  , and{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    analytics_storage
                  </code>{' '}
                  defaulting to{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    denied
                  </code>
                  {`) before any ad script can run. AdSense never loads prior to consent resolution and is permanently blocked on all ${SITE_COUNTS.totalTools} EN + ${SITE_COUNTS.totalTools} AR interactive PDF tool routes and /verify.`}
                </>
              )}
            </p>

            {/* Interactive Privacy & Consent Preferences Panel */}
            <div className="mt-4 p-5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
                  <h3 className="text-sm font-bold text-[#102A56]">
                    {isAr
                      ? 'ضوابط الخصوصية المحلية وتعطيل الإعلانات'
                      : 'Local Privacy & Ad Opt-Out Controls'}
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    cmpStatus.hasGoogleFundingChoices ||
                    (cmpStatus.isExternalCmpActive && cmpStatus.tcfCmpId)
                      ? 'bg-emerald-100 text-emerald-800'
                      : adsense.isConfigured
                        ? 'bg-blue-100 text-blue-900'
                        : 'bg-slate-100 text-[#102A56]'
                  }`}
                >
                  {statusBadgeText}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#475569] text-[11px]">ad_storage</div>
                  <div className="font-mono font-bold text-[#102A56] mt-0.5">
                    {consentState.ad_storage}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#475569] text-[11px]">ad_user_data</div>
                  <div className="font-mono font-bold text-[#102A56] mt-0.5">
                    {consentState.ad_user_data}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#475569] text-[11px]">ad_personalization</div>
                  <div className="font-mono font-bold text-[#102A56] mt-0.5">
                    {consentState.ad_personalization}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#475569] text-[11px]">analytics_storage</div>
                  <div className="font-mono font-bold text-[#102A56] mt-0.5">
                    {consentState.analytics_storage}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRejectAll}
                  className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-[#102A56] text-white hover:bg-[#1A3C75] transition-colors cursor-pointer"
                >
                  {isAr
                    ? 'رفض جميع تخزينات الإعلانات والتحليلات'
                    : 'Deny All Ad & Analytics Storage'}
                </button>
                <button
                  type="button"
                  onClick={handleAcceptEssential}
                  className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-white border border-[#E2E8F0] text-[#17243A] hover:border-[#2563EB] transition-colors cursor-pointer"
                >
                  {isAr
                    ? 'السماح بالإعلانات غير المخصّصة فقط'
                    : 'Allow Non-Personalized Ads Only'}
                </button>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-white border border-[#E2E8F0] text-[#475569] hover:text-[#102A56] transition-colors cursor-pointer"
                >
                  {isAr ? 'إعادة التعيين للافتراضي' : 'Reset Default'}
                </button>
                {hasExternalCmp && (
                  <button
                    type="button"
                    onClick={handleOpenExternalCmp}
                    className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                  >
                    {isAr ? 'فتح تفضيلات CMP الخارجية' : 'Open External CMP Preferences'}
                  </button>
                )}
              </div>

              {savedNotice && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{savedNotice}</span>
                </div>
              )}

              <p className="text-[11px] text-[#475569] leading-relaxed">
                {isAr ? (
                  <>
                    تُحفظ تفضيلاتك محلياً في{' '}
                    <code className="bg-white px-1 rounded border border-[#E2E8F0]">pdfquick_consent_v1</code>{' '}
                    وتُحدّث إشارات Google Consent Mode v2 فوراً. {adsense.isConfigured && cmp.isConfigured ? 'تتولى منصة الموافقة الخارجية المهيأة عرض خيارات الموافقة على صفحة المحتوى المؤهلة (/how-we-protect-privacy) قبل السماح بتحميل AdSense.' : 'الإعلانات وسكربتات إدارة الموافقة الخارجية غير مفعّلة حالياً؛ ولا تؤدي التفضيلات المحلية وحدها إلى تفعيل الإعلانات.'} لتعطيل الإعلانات المخصّصة عبر حسابك في Google كذلك، تفضّل بزيارة{' '}
                    <a
                      href="https://adssettings.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] underline font-semibold"
                    >
                      adssettings.google.com
                    </a>
                    .
                  </>
                ) : (
                  <>
                    Preferences are saved locally in{' '}
                    <code className="bg-white px-1 rounded border border-[#E2E8F0]">pdfquick_consent_v1</code>{' '}
                    and update Google Consent Mode v2 immediately. {adsense.isConfigured && cmp.isConfigured ? 'The configured external consent platform presents consent choices on the allowlisted content page (/how-we-protect-privacy) before AdSense can load.' : 'Advertising and external consent scripts are currently disabled; local preferences alone do not activate ads.'} To opt out of personalized Google ads across the web, visit{' '}
                    <a
                      href="https://adssettings.google.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] underline font-semibold"
                    >
                      adssettings.google.com
                    </a>
                    .
                  </>
                )}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              {isAr ? '7. التواصل بشأن الخصوصية' : '7. Contacting Us Regarding Privacy'}
            </h2>
            {operator.privacyEmail ? (
              <p className="text-[#475569]">
                {isAr ? 'لاستفسارات الخصوصية أو طلبات حماية البيانات، راسلنا على ' : 'For privacy inquiries, data protection questions, or EEA/UK consent requests, email '}
                <a
                  href={`mailto:${operator.privacyEmail}`}
                  className="text-[#2563EB] underline font-semibold"
                >
                  {operator.privacyEmail}
                </a>{' '}
                {operator.legalName ? `(${operator.legalName}) ` : ''}
                {isAr ? 'أو راجع إرشادات التواصل في ' : 'or review troubleshooting guidance on our '}
                <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                  {isAr ? 'صفحة التواصل والدعم' : 'Contact & Support page'}
                </Link>
                .
              </p>
            ) : (
              <p className="text-[#475569]">
                {isAr ? (
                  <>
                    تُعرض معلومات التواصل الرسمية في{' '}
                    <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                      صفحة التواصل والدعم
                    </Link>
                    .
                  </>
                ) : (
                  <>
                    Operator contact details and support guidance are published on our{' '}
                    <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                      Contact &amp; Support page
                    </Link>
                    .
                  </>
                )}
              </p>
            )}
          </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
