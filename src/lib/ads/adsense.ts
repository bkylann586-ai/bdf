import { notifyCmpStatusChanged, syncExternalCmpListeners, type ConsentState } from '../consent';
import { isLanguageEnabled } from '../i18nConfig';
import { getPathLanguage, stripLocalePrefix } from '../router';
import { getSiteConfig } from '../siteConfig';

export const ADSENSE_PUBLISHER_ID = 'pub-1175958520157388';
export const ADSENSE_CLIENT_ID = 'ca-pub-1175958520157388';

export const TOOL_WORKSPACE_ROUTES = new Set<string>([
  '/merge-pdf',
  '/split-pdf',
  '/extract-pdf-pages',
  '/crop-pdf',
  '/compress-pdf',
  '/images-to-pdf',
  '/pdf-to-images',
  '/jpg-to-pdf',
  '/png-to-pdf',
  '/image-to-pdf',
  '/pdf-to-jpg',
  '/pdf-to-png',
  '/markdown-to-pdf',
  '/rotate-pdf',
  '/delete-pdf-pages',
  '/reorder-pdf-pages',
  '/add-page-numbers',
  '/header-footer-pdf',
  '/fill-pdf-form',
  '/compare-pdfs',
  '/repair-pdf',
  '/watermark-pdf',
  '/ocr-pdf',
  '/edit-pdf-metadata',
  '/unlock-pdf',
  '/protect-pdf',
  '/sign-pdf',
  '/edit-pdf',
  '/redact-pdf',
  '/verify',
  '/banking/financial-pdf-form-filler',
  '/banking/financial-document-privacy',
]);

// Keep monetization on genuine editorial destinations only. The homepage is a
// tool-discovery/navigation surface, so it remains ad-free with all workspaces,
// directories, legal/support pages, and other task-focused screens.
export const CONTENT_AD_ELIGIBLE_ROUTES = new Set<string>([
  // Substantial standalone educational content only. Hub and directory pages are excluded.
  '/how-we-protect-privacy',
]);

// Keep this tiny allowlist separate from the guide catalog so unpublished article
// drafts are not bundled into the app-wide ad controller. Add a slug only after
// its editorial review gate is passed and it is publicly indexed.
const PUBLISHED_GUIDE_AD_SLUGS = new Set<string>();

export function isToolWorkspaceRoute(pathname: string): boolean {
  const base = stripLocalePrefix(pathname);
  return TOOL_WORKSPACE_ROUTES.has(base);
}

export function isAdEligibleRoute(pathname: string): boolean {
  const routeLang = getPathLanguage(pathname);
  if (!isLanguageEnabled(routeLang)) return false;
  const base = stripLocalePrefix(pathname);
  if (TOOL_WORKSPACE_ROUTES.has(base)) return false;
  if (base.startsWith('/guides/')) {
    const slug = base.slice('/guides/'.length);
    return PUBLISHED_GUIDE_AD_SLUGS.has(slug);
  }
  return CONTENT_AD_ELIGIBLE_ROUTES.has(base);
}

export function hasResolvedAdConsent(consent: ConsentState): boolean {
  const { cmp } = getSiteConfig();
  const hasExplicitGrant = consent.updatedAt !== null && consent.ad_storage === 'granted';
  // When an external CMP is configured, only its completed TCF decision can unlock ads.
  // A local preference alone must never bypass the CMP on regulated traffic.
  if (cmp.provider === 'funding-choices' || cmp.provider === 'iab-tcf') {
    return Boolean(hasExplicitGrant && consent.source === 'tcf_cmp');
  }
  return Boolean(hasExplicitGrant);
}

function removeInjectedAdTags(): void {
  if (typeof document === 'undefined') return;
  document
    .querySelectorAll('script[data-pdfquick-adsense="true"], script[src*="pagead2.googlesyndication.com"]')
    .forEach((el) => el.remove());
  document
    .querySelectorAll('meta[name="google-adsense-account"][data-pdfquick-adsense="true"]')
    .forEach((el) => el.remove());
}

function removeInjectedCmpTags(): void {
  if (typeof document === 'undefined') return;
  document
    .querySelectorAll('script[data-pdfquick-cmp="true"], script[src*="fundingchoicesmessages.google.com"]')
    .forEach((el) => el.remove());
  document.querySelectorAll('iframe[name="googlefcPresent"]').forEach((el) => el.remove());
}

function ensureGoogleFcPresent(): void {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  if (window.frames && (window.frames as unknown as Record<string, unknown>)['googlefcPresent']) {
    return;
  }
  if (document.querySelector('iframe[name="googlefcPresent"]')) return;
  if (!document.body) return;
  const iframe = document.createElement('iframe');
  iframe.style.width = '0px';
  iframe.style.height = '0px';
  iframe.style.border = 'none';
  iframe.style.zIndex = '-1000';
  iframe.style.left = '-1000px';
  iframe.style.top = '-1000px';
  iframe.style.display = 'none';
  iframe.style.position = 'fixed';
  iframe.name = 'googlefcPresent';
  iframe.setAttribute('aria-hidden', 'true');
  iframe.title = 'CMP Communication Frame';
  document.body.appendChild(iframe);
}

function isEmbeddedCrossOriginFrame(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    if (window.self === window.top) return false;
    void window.top?.document;
    return false;
  } catch {
    return true;
  }
}

/**
 * Synchronize Google AdSense & CMP script presence with the active route and consent state.
 * - Tool workspace routes (EN & AR): ZERO ad or CMP scripts load (both before and after consent).
 * - Content routes: CMP may load for EEA/UK/CH consent resolution; AdSense loads strictly after consent is granted.
 */
export function syncAdSenseAndCmpForRoute(pathname: string, consent: ConsentState): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (!isAdEligibleRoute(pathname)) {
    removeInjectedAdTags();
    removeInjectedCmpTags();
    return;
  }

  // Funding Choices CMP walks window.parent/window.top.document and throws an uncaught
  // cross-origin SecurityError ("Script error.") inside sandboxed/cross-origin preview iframes.
  if (isEmbeddedCrossOriginFrame()) {
    removeInjectedAdTags();
    removeInjectedCmpTags();
    return;
  }

  const { adsense, cmp } = getSiteConfig();

  if (!adsense.isConfigured) {
    removeInjectedAdTags();
    removeInjectedCmpTags();
    return;
  }

  // Do not fire external ad/CMP network requests while offline
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return;
  }

  // Load Google-certified CMP script on eligible content routes if configured
  if (cmp.isConfigured && cmp.scriptUrl) {
    if (cmp.provider === 'funding-choices') {
      ensureGoogleFcPresent();
    }
    const existingCmp = document.querySelector(
      `script[data-pdfquick-cmp="true"], script[src="${cmp.scriptUrl}"]`
    );
    if (!existingCmp) {
      const cmpScript = document.createElement('script');
      cmpScript.async = true;
      cmpScript.src = cmp.scriptUrl;
      cmpScript.setAttribute('data-pdfquick-cmp', 'true');
      cmpScript.onload = () => {
        syncExternalCmpListeners();
        notifyCmpStatusChanged();
      };
      cmpScript.onerror = () => {
        notifyCmpStatusChanged();
      };
      document.head.appendChild(cmpScript);
    }
  }

  // Never load AdSense before consent is resolved & ad_storage is granted
  if (!adsense.isConfigured || !adsense.clientId || !hasResolvedAdConsent(consent)) {
    removeInjectedAdTags();
    return;
  }

  if (!document.querySelector('meta[name="google-adsense-account"]')) {
    const meta = document.createElement('meta');
    meta.name = 'google-adsense-account';
    meta.content = adsense.clientId;
    meta.setAttribute('data-pdfquick-adsense', 'true');
    document.head.appendChild(meta);
  }

  const adsSrc = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(
    adsense.clientId
  )}`;
  const existingAdScript = document.querySelector(
    'script[data-pdfquick-adsense="true"], script[src*="pagead2.googlesyndication.com"]'
  );
  if (!existingAdScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = adsSrc;
    script.crossOrigin = 'anonymous';
    script.setAttribute('data-pdfquick-adsense', 'true');
    document.head.appendChild(script);
  }
}
