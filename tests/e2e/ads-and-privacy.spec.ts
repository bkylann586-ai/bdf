import { test, expect, type Page } from '@playwright/test';
import { ALL_TOOL_WORKSPACE_ROUTES } from './helpers/routes';
import { isAdEligibleRoute } from '../../src/lib/ads/adsense';

const FORBIDDEN_TOOL_WORKSPACE_PATTERNS = [
  /quge5\.com/i,
  /5gvci\.com/i,
  /googlesyndication\.com/i,
  /doubleclick\.net/i,
  /google-analytics\.com/i,
  /googletagmanager\.com/i,
  /fundingchoicesmessages\.google\.com/i,
];

const FORBIDDEN_CONTENT_PRECONSENT_PATTERNS = [
  /quge5\.com/i,
  /5gvci\.com/i,
  /googlesyndication\.com/i,
  /doubleclick\.net/i,
  /google-analytics\.com/i,
  /googletagmanager\.com/i,
];

async function collectBlockedRequestsDuring(
  page: Page,
  patterns: RegExp[],
  action: () => Promise<void>
): Promise<string[]> {
  const matched: string[] = [];
  const onRequest = (req: { url: () => string }) => {
    const url = req.url();
    if (patterns.some((re) => re.test(url))) {
      matched.push(url);
    }
  };
  page.on('request', onRequest);
  try {
    await action();
  } finally {
    page.off('request', onRequest);
  }
  return matched;
}

test.describe('Ads, Consent Mode v2 & Privacy Policy Compliance', () => {
  test('ads are excluded from homepage, tool directories, legal pages, and unpublished guide drafts', () => {
    for (const route of ['/', '/tools', '/about', '/contact', '/privacy', '/terms', '/dmca', '/banking-finance', '/banking/us-banks', '/banking/financial-templates', '/guides', '/guides/merge-pdf-without-uploading']) {
      expect(isAdEligibleRoute(route), `Ads must stay off ${route}`).toBe(false);
    }
    expect(isAdEligibleRoute('/how-we-protect-privacy')).toBe(true);
  });

  test('ads.txt exists with exact AdSense publisher record and zero Monetag entries', async ({
    request,
  }) => {
    const res = await request.get('/ads.txt');
    expect(res.status()).toBe(200);
    const body = (await res.text()).trim();
    expect(body).toContain('google.com, pub-1175958520157388, DIRECT, f08c47fec0942fa0');
    expect(body.toLowerCase()).not.toContain('monetag');
    expect(body.toLowerCase()).not.toContain('quge5');
    expect(body.toLowerCase()).not.toContain('5gvci');
    expect(body).not.toContain('316384');
  });

  test('ب1: ads & CMP are disabled by default (ADS_ENABLED=false), Consent Mode v2 stays denied, and env var enables ads cleanly', async ({
    page,
  }) => {
    const preConsentBlocked = await collectBlockedRequestsDuring(
      page,
      FORBIDDEN_TOOL_WORKSPACE_PATTERNS,
      async () => {
        await page.goto('/', { waitUntil: 'networkidle' });
      }
    );
    expect(preConsentBlocked).toEqual([]);

    const consentInit = await page.evaluate(() => {
      const w = window as unknown as {
        __pdfquickConsentDefaultSet?: boolean;
        dataLayer?: unknown[];
      };
      const entries = (w.dataLayer || []).map((entry) =>
        Array.isArray(entry) ? entry : Array.from(entry as ArrayLike<unknown>)
      );
      return {
        flagSet: Boolean(w.__pdfquickConsentDefaultSet),
        entries,
      };
    });

    expect(consentInit.flagSet).toBe(true);
    const defaultCall = consentInit.entries.find(
      (arr) => arr[0] === 'consent' && arr[1] === 'default'
    );
    expect(defaultCall).toBeTruthy();
    expect(defaultCall?.[2]).toMatchObject({
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });

    // With ADS_ENABLED defaulting to false, neither ConsentBanner nor AdSense/CMP scripts load
    await expect(page.locator('[data-consent-banner="true"]')).toHaveCount(0);
    const loadedScripts = await page.evaluate(() => ({
      adsenseScripts: document.querySelectorAll('script[src*="googlesyndication.com"]').length,
      cmpScripts: document.querySelectorAll('script[src*="fundingchoicesmessages.google.com"]').length,
      adPlaceholders: document.querySelectorAll('[data-ad-placement]').length,
    }));
    expect(loadedScripts).toEqual({
      adsenseScripts: 0,
      cmpScripts: 0,
      adPlaceholders: 0,
    });

    // Confirm Privacy page shows Advertising Disabled by default in both EN & AR
    await page.goto('/privacy', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toContainText('Advertising Disabled');
    await page.goto('/ar/privacy', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('main')).toContainText('الإعلانات غير مفعّلة');

    // Confirm privacy policy page never injects Monetag/affiliate clutter and lists accurate cookies & opt-out
    for (const privacyPath of ['/privacy', '/ar/privacy']) {
      await page.goto(privacyPath, { waitUntil: 'domcontentloaded' });
      const text = (await page.locator('main').innerText()).toLowerCase();
      expect(text).toContain('__gads');
      expect(text).toContain('__gpi');
      expect(text).toContain('ide');
      expect(text).toContain('pdfquick_consent_v1');
      // The current policy accurately states that external CMP scripts are disabled.
      // Do not require a CMP vendor URL to appear as visible copy when no CMP is active.
      expect(text).toContain('external cmp scripts are currently disabled');
      expect(text).not.toContain('fundingchoicesmessages.google.com');
      expect(text).not.toContain('monetag');
      expect(text).not.toContain('quge5');
      expect(text).not.toContain('5gvci');
      await expect(page.locator('a[href*="adssettings.google.com"]').first()).toBeVisible();
    }

    // Verify env-var configurability via getSiteConfig without modifying any source code
    const { getSiteConfig } = await import('../../src/lib/siteConfig');
    const prevAds = process.env.ADS_ENABLED;
    const prevViteAds = process.env.VITE_ADS_ENABLED;
    const prevAdsense = process.env.VITE_ADSENSE_ENABLED;
    try {
      delete process.env.ADS_ENABLED;
      delete process.env.VITE_ADS_ENABLED;
      delete process.env.VITE_ADSENSE_ENABLED;
      expect(getSiteConfig().adsense.enabled).toBe(false);
      expect(getSiteConfig().adsense.isConfigured).toBe(false);

      process.env.ADS_ENABLED = 'true';
      expect(getSiteConfig().adsense.enabled).toBe(true);
      expect(getSiteConfig().adsense.isConfigured).toBe(true);
    } finally {
      if (prevAds === undefined) delete process.env.ADS_ENABLED;
      else process.env.ADS_ENABLED = prevAds;
      if (prevViteAds === undefined) delete process.env.VITE_ADS_ENABLED;
      else process.env.VITE_ADS_ENABLED = prevViteAds;
      if (prevAdsense === undefined) delete process.env.VITE_ADSENSE_ENABLED;
      else process.env.VITE_ADSENSE_ENABLED = prevAdsense;
    }
  });

  test('all 30 EN+AR tool workspace routes emit zero ad/analytics requests and register no foreign SW before & after consent', async ({
    page,
  }) => {
    test.setTimeout(180_000);

    // Phase 1: Before consent (fresh load on sample tool routes + check every tool route)
    for (const route of ALL_TOOL_WORKSPACE_ROUTES) {
      const blocked = await collectBlockedRequestsDuring(
        page,
        FORBIDDEN_TOOL_WORKSPACE_PATTERNS,
        async () => {
          await page.goto(route, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(150);
        }
      );
      expect(blocked, `Pre-consent blocked requests on ${route}`).toEqual([]);
      await expect(page.locator('[data-consent-banner="true"]')).toHaveCount(0);
    }

    // Phase 2: Visit '/' and simulate stored consent, then navigate directly to all 30 tool routes
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const acceptBtn = page.locator('[data-consent-banner="true"] button', { hasText: 'Accept All' });
    if (await acceptBtn.isVisible()) {
      await acceptBtn.click();
    }

    // Navigate directly to all 30 tool routes AFTER consent is stored in localStorage
    for (const route of ALL_TOOL_WORKSPACE_ROUTES) {
      const blocked = await collectBlockedRequestsDuring(
        page,
        FORBIDDEN_TOOL_WORKSPACE_PATTERNS,
        async () => {
          await page.goto(route, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(150);
        }
      );
      expect(blocked, `Post-consent blocked requests on ${route}`).toEqual([]);

      const scriptAudit = await page.evaluate(async () => {
        const adScripts = Array.from(document.querySelectorAll('script[src]'))
          .map((s) => (s as HTMLScriptElement).src)
          .filter(
            (src) =>
              /googlesyndication|doubleclick|fundingchoices|quge5|5gvci|googletagmanager|google-analytics/i.test(
                src
              )
          );
        const regs = navigator.serviceWorker
          ? await navigator.serviceWorker.getRegistrations()
          : [];
        const swUrls = regs.map((r) => r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || '');
        return { adScripts, swUrls };
      });

      expect(scriptAudit.adScripts, `Injected ad/CMP script tags on ${route}`).toEqual([]);
      for (const swUrl of scriptAudit.swUrls) {
        if (swUrl) {
          const parsed = new URL(swUrl);
          expect(parsed.pathname).toBe('/sw.js');
        }
      }
    }

    // Also test client-side SPA transition from '/' (with injected AdSense scripts) -> '/merge-pdf'
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(200);
    await page.locator('header a[href="/merge-pdf"]').first().click();
    await expect(page).toHaveURL(/\/merge-pdf$/);
    await expect
      .poll(async () =>
        page.evaluate(
          () =>
            document.querySelectorAll(
              'script[src*="googlesyndication.com"], script[src*="fundingchoicesmessages.google.com"]'
            ).length
        )
      )
      .toBe(0);
  });
});
