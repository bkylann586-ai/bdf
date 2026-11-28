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

export const PrivacyPage: React.FC = () => {
  const baseUrl = getProductionBaseUrl();
  const { operator, cmp, adsense, monetag } = getSiteConfig();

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
    setSavedNotice('All optional ad & analytics storage signals set to Denied.');
    setTimeout(() => setSavedNotice(null), 3000);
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
      'Consent Mode v2 updated (Non-personalized ad storage granted; personalization denied).'
    );
    setTimeout(() => setSavedNotice(null), 3000);
  };

  const handleResetDefault = () => {
    const next = resetConsentPreference();
    setConsentState(next);
    setSavedNotice(
      monetag.isConfigured && !monetag.requireConsent
        ? 'Cleared saved preference (restored default state where Monetag loads automatically unless you click Deny).'
        : 'Reset to default privacy-first Denied state.'
    );
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleOpenExternalCmp = () => {
    const opened = openCmpPreferences();
    if (!opened) {
      setSavedNotice(
        'No external CMP script is currently loaded. Use the local Consent controls below.'
      );
      setTimeout(() => setSavedNotice(null), 4000);
    }
  };

  const hasExternalCmp = Boolean(
    cmp.isConfigured ||
      cmpStatus.hasGoogleFundingChoices ||
      (cmpStatus.isExternalCmpActive && cmpStatus.tcfCmpId)
  );

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${baseUrl}/privacy#webpage`,
        name: 'Privacy Policy – Client-Side Data Protection | PDFQuick',
        url: `${baseUrl}/privacy`,
        description:
          'Comprehensive privacy policy for PDFQuick. Learn how documents remain on your device, how browser memory is handled, and our EEA/UK consent controls.',
      },
      buildBreadcrumbSchema(
        [
          { name: 'Home', path: '/' },
          { name: 'Privacy Policy', path: '/privacy' },
        ],
        baseUrl
      ),
    ],
  };

  return (
    <div className="flex-1 bg-[#F8FAFC] pb-16">
      <SeoMeta
        title="Privacy Policy – Client-Side Data Protection | PDFQuick"
        description="Comprehensive privacy policy for PDFQuick. Learn how documents remain on your device, how browser memory is handled, and our EEA/UK consent controls."
        path="/privacy"
        schema={schema}
      />

      {/* Editorial Header Band */}
      <div className="bg-pq-hero border-b border-[#E2E8F0]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-3 pb-10">
          <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />

          <div className="pt-5 text-start">
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#059669] mb-2">
              <ShieldCheck className="w-4 h-4 text-[#10B981]" />
              <span>Privacy-First Architecture</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight mb-2">
              Privacy Policy
            </h1>
            <p className="text-xs text-[#64748B] font-mono">
              Effective Date: {operator.effectiveDate} · Plain Language Privacy &amp; EEA/UK Consent Disclosures
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 text-start">
        <div className="pq-card p-6 sm:p-10 space-y-8 text-sm text-[#0F172A] leading-relaxed">
          {/* Executive Summary Card */}
          <div className="p-5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
            <h2 className="text-base font-bold text-[#102A56] mb-2.5 flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-[#2563EB]" />
              Summary of Our Privacy Commitments
            </h2>
            <ul className="text-xs space-y-2 text-[#64748B]">
              <li>
                • <strong className="text-[#17243A]">No Document Uploads:</strong> When you use Merge, Split, Compress, OCR, Redaction, Unlock, or conversion tools, files load directly into your browser&apos;s local sandbox memory. They are never transmitted across the network to our servers.
              </li>
              <li>
                • <strong className="text-[#17243A]">No Accounts Required:</strong> You do not need to register, provide an email address, or create a profile to use PDFQuick.
              </li>
              <li>
                • <strong className="text-[#17243A]">No Tracking of Document Content:</strong> We cannot inspect, log, or read your document text, images, filenames, bank statements, or metadata.
              </li>
            </ul>
          </div>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              1. How Local Document Processing Works
            </h2>
            <p className="text-[#64748B]">
              Unlike traditional cloud-based PDF web services that upload your documents to backend servers, PDFQuick is engineered as a client-side web application.
            </p>
            <p className="mt-2 text-[#64748B]">
              Using the HTML5 File API, HTML5 Canvas, and local WebAssembly/JavaScript libraries (pdf-lib, PDF.js, JSZip, and Tesseract.js), all PDF parsing, OCR text recognition, financial form filling, true redaction, and document compression happen locally on your computer, tablet, or smartphone. When processing finishes, output files download directly from browser memory via local{' '}
              <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                blob:
              </code>{' '}
              URLs.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              2. Memory Management, Offline PWA Cache &amp; Resource Disposal
            </h2>
            <p className="text-[#64748B]">When a document is loaded:</p>
            <ul className="list-disc ps-5 space-y-1.5 mt-2 text-[#64748B]">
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
                PDFQuick&apos;s Service Worker caches only static application code, PDF worker scripts, fonts, and optional OCR language packs for offline capability—never user-selected PDF files.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold mb-3 flex items-center gap-2 text-amber-800">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              3. Important User Security Guidance (Shared &amp; Public Devices)
            </h2>
            <div className="p-4 bg-amber-50/75 border border-amber-200 rounded-xl text-xs text-amber-950 leading-relaxed">
              <p className="font-semibold mb-1">
                Do not process sensitive documents on untrusted or public devices:
              </p>
              <p>
                While PDFQuick does not transmit your files over the Internet, your browser still writes downloaded output to your device&apos;s Downloads folder. On a shared or public computer, always use a Private/Incognito window and delete downloaded files before signing out.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              4. Cookies, Local Storage &amp; Privacy Tracking
            </h2>
            <p className="text-[#64748B]">
              {adsense.isConfigured || monetag.isConfigured
                ? 'PDFQuick’s own application code and document tools do not run analytics pixels, fingerprinting scripts, or cross-site trackers, and never store or inspect document contents. However, third-party advertising scripts active on this site (as disclosed in Section 5) may set cookies, browser storage, or collect standard ad-delivery signals under their own privacy policies.'
                : 'PDFQuick does not use third-party behavioral advertising cookies, fingerprinting scripts, or cross-site tracking pixels.'}
            </p>
            <p className="mt-2 text-[#64748B]">
              Strictly local preferences—your selected UI language (
              <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                pdfquick_lang
              </code>
              ), optional opt-in operation counters (disabled by default in the Banking &amp; Finance Hub), and your local ad-consent preference (
              <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1.5 py-0.5 rounded text-xs text-[#102A56]">
                pdfquick_consent_v1
              </code>
              )—stay solely inside your browser&apos;s localStorage.
            </p>
            <p className="mt-2 text-[#64748B]">
              Standard web hosting logs (such as HTTP request IP addresses and user-agent strings) may be recorded by infrastructure providers strictly for reliability, security headers, and DDoS mitigation. These logs never contain document contents.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">5. Advertising Disclosures</h2>
            <p className="text-[#64748B]">
              {adsense.isConfigured || monetag.isConfigured ? (
                <>
                  {monetag.isConfigured &&
                    (monetag.requireConsent
                      ? 'To keep PDFQuick free, Monetag advertising scripts are configured with pre-consent gating enabled and load only after explicit ad storage consent is granted in your browser.'
                      : 'To keep PDFQuick free, Monetag advertising scripts and its isolated /monetag/ service worker load automatically by default on page visit without waiting for prior explicit consent (pre-consent gating is disabled). You can opt out locally in this browser at any time using the "Deny All Ad & Analytics Storage" button in Section 6 below, which immediately removes active Monetag script tags, unregisters the /monetag/ worker, and keeps Monetag blocked while that saved opt-out remains in localStorage.')}
                  {monetag.isConfigured && adsense.isConfigured ? ' ' : ''}
                  {adsense.isConfigured &&
                    'Google AdSense is active and subject to the regional Consent Mode v2 and CMP settings below.'}
                  {!adsense.isConfigured &&
                    monetag.isConfigured &&
                    ' Google AdSense is not currently active.'}{' '}
                  PDFQuick&apos;s document tools process files locally in browser memory and do not send your PDF contents to advertising scripts.
                </>
              ) : (
                'PDFQuick currently operates without active advertising networks configured.'
              )}
            </p>
          </section>

          <section id="consent-settings" className="scroll-mt-20">
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              6. Ad Consent Controls &amp; Google Consent Mode v2 Status
            </h2>
            <p className="text-[#64748B]">
              {hasExternalCmp && adsense.isConfigured ? (
                <>
                  PDFQuick initializes Google Consent Mode v2 defaults (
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
                  </code>
                  {' '}set to{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    denied
                  </code>
                  ) for EEA, UK, and Swiss visitors and connects to the active external CMP listed below.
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
                  ) in the document{' '}
                  <code className="bg-[#F4F7FB] border border-[#E2E8F0] px-1 py-0.5 rounded text-xs text-[#102A56]">
                    &lt;head&gt;
                  </code>{' '}
                  for Google tag compatibility.{' '}
                  {monetag.isConfigured && !monetag.requireConsent ? (
                    <>
                      <strong className="text-[#0F172A]">Important runtime behavior:</strong> Google AdSense is currently disabled,{' '}
                      <strong className="text-[#0F172A]">no external Consent Management Platform (CMP) is active</strong>, and Monetag pre-consent gating is disabled. Consequently, Monetag advertising loads automatically by default without waiting for prior consent. To disable Monetag in this browser, click{' '}
                      <strong className="text-[#0F172A]">Deny All Ad &amp; Analytics Storage</strong> below.
                    </>
                  ) : (
                    'Google AdSense is currently disabled and no external IAB TCF v2.2 or Google Funding Choices CMP is loaded on this site.'
                  )}
                </>
              )}
            </p>

            {/* Interactive Privacy & Consent Preferences Panel */}
            <div className="mt-4 p-5 bg-[#F4F7FB] border border-[#E2E8F0] rounded-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-[#E2E8F0] pb-3">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-[#2563EB]" />
                  <h3 className="text-sm font-bold text-[#102A56]">
                    Local Privacy &amp; Ad Opt-Out Controls
                  </h3>
                </div>
                <span
                  className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                    cmpStatus.hasGoogleFundingChoices ||
                    (cmpStatus.isExternalCmpActive && cmpStatus.tcfCmpId)
                      ? 'bg-emerald-100 text-emerald-800'
                      : adsense.isConfigured || monetag.isConfigured
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-slate-100 text-[#102A56]'
                  }`}
                >
                  {cmpStatus.hasGoogleFundingChoices
                    ? 'Funding Choices Loaded'
                    : cmpStatus.isExternalCmpActive && cmpStatus.tcfCmpId
                      ? `External TCF CMP Loaded (ID #${cmpStatus.tcfCmpId})`
                      : adsense.isConfigured && monetag.isConfigured
                        ? 'AdSense & Monetag Active (No External CMP Detected)'
                        : adsense.isConfigured
                          ? 'AdSense Active (Verify External CMP)'
                          : monetag.isConfigured
                            ? monetag.requireConsent
                              ? 'Monetag Active (Pre-Consent Gating Enabled; No External CMP)'
                              : 'Monetag Active (Loads Automatically · No External CMP)'
                            : 'No Advertising Networks Configured'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#64748B] text-[11px]">ad_storage</div>
                  <div className="font-mono font-bold text-[#102A56] mt-0.5">
                    {consentState.ad_storage}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#64748B] text-[11px]">ad_user_data</div>
                  <div className="font-mono font-bold text-[#102A56] mt-0.5">
                    {consentState.ad_user_data}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#64748B] text-[11px]">ad_personalization</div>
                  <div className="font-mono font-bold text-[#102A56] mt-0.5">
                    {consentState.ad_personalization}
                  </div>
                </div>
                <div className="bg-white border border-[#E2E8F0] rounded-xl p-3">
                  <div className="text-[#64748B] text-[11px]">analytics_storage</div>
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
                  Deny All Ad &amp; Analytics Storage
                </button>
                <button
                  type="button"
                  onClick={handleAcceptEssential}
                  className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-white border border-[#E2E8F0] text-[#17243A] hover:border-[#2563EB] transition-colors cursor-pointer"
                >
                  Allow Non-Personalized Ads Only
                </button>
                <button
                  type="button"
                  onClick={handleResetDefault}
                  className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#102A56] transition-colors cursor-pointer"
                >
                  Reset Default
                </button>
                {hasExternalCmp && (
                  <button
                    type="button"
                    onClick={handleOpenExternalCmp}
                    className="px-4 min-h-[40px] text-xs font-semibold rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                  >
                    Open External CMP Preferences
                  </button>
                )}
              </div>

              {savedNotice && (
                <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                  <span>{savedNotice}</span>
                </div>
              )}

              <p className="text-[11px] text-[#64748B] leading-relaxed">
                Technical note: This local browser panel stores preferences in{' '}
                <code className="bg-white px-1 rounded border border-[#E2E8F0]">pdfquick_consent_v1</code>{' '}
                and updates Google Consent Mode v2 in-memory defaults; it is{' '}
                <strong className="text-[#0F172A]">not</strong> an external IAB TCF v2.2 CMP and does not emit a{' '}
                <code className="bg-white px-1 rounded border border-[#E2E8F0]">TCString</code>.
                {monetag.isConfigured && !monetag.requireConsent
                  ? ' Because Monetag is currently configured to load automatically without prior consent, only clicking "Deny All Ad & Analytics Storage" keeps Monetag disabled in this browser; clicking "Reset Default" removes that opt-out and allows automatic Monetag loading again.'
                  : ''}
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#102A56] mb-3">
              7. Contacting Us Regarding Privacy
            </h2>
            {operator.privacyEmail ? (
              <p className="text-[#64748B]">
                For privacy inquiries, data protection questions, or EEA/UK consent requests, email{' '}
                <a
                  href={`mailto:${operator.privacyEmail}`}
                  className="text-[#2563EB] underline font-semibold"
                >
                  {operator.privacyEmail}
                </a>{' '}
                {operator.legalName ? `(${operator.legalName}) ` : ''}
                or review troubleshooting guidance on our{' '}
                <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                  Contact &amp; Support page
                </Link>
                .
              </p>
            ) : (
              <p className="text-[#64748B]">
                The operator&apos;s verified privacy contact email is awaiting owner configuration prior to commercial launch. Current operator contact status and guidance are published on our{' '}
                <Link to="/contact" className="text-[#2563EB] font-semibold hover:underline">
                  Contact &amp; Support page
                </Link>
                .
              </p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
