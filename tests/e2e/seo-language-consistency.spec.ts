import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { test, expect } from '@playwright/test';
import { ALL_66_ROUTES } from './helpers/routes';
import { SITE_COUNTS } from '../../src/lib/siteCounts';

function normalizeText(value: string | null | undefined): string {
  return (value || '').replace(/\s+/g, ' ').trim();
}

test.describe('SEO, Language/RTL Parity, Tool Counts & Clean DOM Across All 66 Routes', () => {
  test('all 66 EN + AR routes return 200, valid SEO tags, unique titles/descriptions, >=300 words, matching JSON-LD FAQ, and zero console errors', async ({
    page,
  }) => {
    test.setTimeout(240_000);

    const seenTitles = new Map<string, string>();
    const seenDescriptions = new Map<string, string>();
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        // Ignore expected offline/external third-party errors only if none exist; all local assets must be clean
        if (!text.includes('fundingchoicesmessages.google.com')) {
          consoleErrors.push(`${page.url()} -> ${text}`);
        }
      }
    });
    page.on('pageerror', (err) => {
      pageErrors.push(`${page.url()} -> ${err.message}`);
    });

    for (const route of ALL_66_ROUTES) {
      const response = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(response?.status(), `HTTP status for ${route}`).toBe(200);

      // Give React hydration a tick to settle and detect any hydration warnings/errors
      await page.waitForTimeout(80);

      const expectedAr = route === '/ar' || route.startsWith('/ar/');
      const seoData = await page.evaluate(() => {
        const htmlLang = document.documentElement.getAttribute('lang');
        const htmlDir = document.documentElement.getAttribute('dir');
        const title = document.title.trim();
        const desc =
          document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
        const canonical =
          document.querySelector('link[rel="canonical"]')?.getAttribute('href')?.trim() || '';
        const robots =
          document.querySelector('meta[name="robots"]')?.getAttribute('content')?.trim() || '';
        const hreflangs = Array.from(
          document.querySelectorAll('link[rel="alternate"][hreflang]')
        ).map((el) => ({
          lang: el.getAttribute('hreflang'),
          href: el.getAttribute('href'),
        }));

        const h1Count = document.querySelectorAll('h1').length;
        const h1Text = document.querySelector('h1')?.textContent?.trim() || '';

        const mainEl = document.querySelector('main');
        const wordCount = (mainEl?.textContent || '')
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;

        const headingsInsideSummary = document.querySelectorAll(
          'summary h1, summary h2, summary h3, summary h4, summary h5, summary h6'
        ).length;

        const detailsFaqs = Array.from(document.querySelectorAll('main details')).map((det) => {
          const questionText =
            det.querySelector('summary [data-faq-question="true"] span:nth-of-type(2)')?.textContent ||
            det.querySelector('summary h3 span:nth-of-type(2)')?.textContent ||
            det.querySelector('summary h3')?.textContent ||
            det.querySelector('summary')?.textContent ||
            '';
          const answerText =
            det.querySelector(':scope > div > p')?.textContent ||
            det.querySelector(':scope > div')?.textContent ||
            '';
          return {
            q: questionText.replace(/\s+/g, ' ').trim(),
            a: answerText.replace(/\s+/g, ' ').trim(),
          };
        });

        const faqJsonLdRaw =
          document.getElementById('pdfquick-faq-jsonld')?.textContent || '';
        let faqJsonLd: Array<{ q: string; a: string }> = [];
        if (faqJsonLdRaw) {
          try {
            const parsed = JSON.parse(faqJsonLdRaw);
            if (Array.isArray(parsed.mainEntity)) {
              faqJsonLd = parsed.mainEntity.map((item: { name?: string; acceptedAnswer?: { text?: string } }) => ({
                q: (item.name || '').replace(/\s+/g, ' ').trim(),
                a: (item.acceptedAnswer?.text || '').replace(/\s+/g, ' ').trim(),
              }));
            }
          } catch {
            faqJsonLd = [{ q: 'INVALID_JSON', a: 'INVALID_JSON' }];
          }
        }

        const footerLinks = Array.from(document.querySelectorAll('footer a[href]')).map((a) =>
          a.getAttribute('href')
        );

        const fullHtml = document.documentElement.innerHTML.toLowerCase();

        return {
          htmlLang,
          htmlDir,
          title,
          desc,
          canonical,
          robots,
          hreflangs,
          h1Count,
          h1Text,
          headingsInsideSummary,
          wordCount,
          detailsFaqs,
          faqJsonLd,
          footerLinks,
          hasForbiddenStrings:
            fullHtml.includes('quge5.com') ||
            fullHtml.includes('5gvci.com') ||
            fullHtml.includes('316384') ||
            fullHtml.includes('banking & finance (10)'),
        };
      });

      expect(seoData.htmlLang, `lang on ${route}`).toBe(expectedAr ? 'ar' : 'en');
      expect(seoData.htmlDir, `dir on ${route}`).toBe(expectedAr ? 'rtl' : 'ltr');
      expect(seoData.title.length, `empty title on ${route}`).toBeGreaterThan(5);
      expect(seoData.desc.length, `empty description on ${route}`).toBeGreaterThan(20);
      expect(seoData.canonical, `canonical on ${route}`).toMatch(
        /^https:\/\/bdf-mufv\.vercel\.app(\/.*)?$/
      );
      expect(seoData.robots.toLowerCase(), `robots on ${route}`).toContain('index');
      expect(seoData.hreflangs.map((h) => h.lang).sort()).toEqual(['ar', 'en', 'x-default']);
      expect(seoData.h1Count, `single H1 on ${route}`).toBe(1);
      expect(seoData.h1Text.length, `H1 text on ${route}`).toBeGreaterThan(3);
      expect(seoData.headingsInsideSummary, `no heading elements inside <summary> on ${route}`).toBe(0);
      expect(seoData.wordCount, `word count on ${route}`).toBeGreaterThanOrEqual(300);
      expect(seoData.hasForbiddenStrings, `forbidden strings on ${route}`).toBe(false);

      // Verify unique titles and descriptions across all 60 routes
      expect(
        seenTitles.has(seoData.title),
        `Duplicate title "${seoData.title}" on ${route} and ${seenTitles.get(seoData.title)}`
      ).toBe(false);
      seenTitles.set(seoData.title, route);

      expect(
        seenDescriptions.has(seoData.desc),
        `Duplicate description on ${route} and ${seenDescriptions.get(seoData.desc)}`
      ).toBe(false);
      seenDescriptions.set(seoData.desc, route);

      // Verify all visible <details> FAQs match FAQPage JSON-LD exactly when present
      if (seoData.detailsFaqs.length > 0 || seoData.faqJsonLd.length > 0) {
        expect(seoData.detailsFaqs.length, `FAQ count match on ${route}`).toBe(
          seoData.faqJsonLd.length
        );
        for (let i = 0; i < seoData.detailsFaqs.length; i++) {
          expect(normalizeText(seoData.detailsFaqs[i].q)).toBe(
            normalizeText(seoData.faqJsonLd[i].q)
          );
          expect(normalizeText(seoData.detailsFaqs[i].a)).toBe(
            normalizeText(seoData.faqJsonLd[i].a)
          );
        }
      }

      // Footer legal links must match current locale
      const expectedLegal = expectedAr
        ? ['/ar/about', '/ar/privacy', '/ar/terms', '/ar/dmca', '/ar/contact']
        : ['/about', '/privacy', '/terms', '/dmca', '/contact'];
      for (const leg of expectedLegal) {
        expect(seoData.footerLinks, `Footer legal link ${leg} on ${route}`).toContain(leg);
      }
    }

    expect(consoleErrors, 'Zero console errors across 66 routes').toEqual([]);
    expect(pageErrors, 'Zero uncaught page errors across 66 routes').toEqual([]);
  });

  test('consistent 25 tools (23 core + 2 financial), 8 banking workflows + 12 practical guides, no PDF#1 badge, valid /redact-pdf hero link, and live EN<->AR switchers', async ({
    page,
  }) => {
    // 1. Homepage EN checks
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const homeText = await page.locator('main').innerText();
    expect(homeText).toContain(String(SITE_COUNTS.totalTools));
    expect(homeText).toContain(String(SITE_COUNTS.coreTools));
    expect(homeText).toContain(String(SITE_COUNTS.financialWorkflows));
    expect(homeText).not.toContain('PDF#1');
    expect(homeText).not.toContain('Banking & Finance (10)');
    await expect(page.locator('main a[href="/redact-pdf"]').first()).toBeVisible();

    // 2. Tools directory check: 25 tools + 8 banking workflows; 12 practical guides live in the separate /guides index.
    await page.goto('/tools', { waitUntil: 'domcontentloaded' });
    const toolsText = await page.locator('main').innerText();
    expect(toolsText).not.toContain('PDF#1');
    expect(toolsText).not.toContain('Banking & Finance (10)');
    await expect(page.getByRole('button', { name: 'Banking & Finance: 2 tools + 8 guides' })).toBeVisible();

    const addPageNumbersCard = page.locator('main a[href="/add-page-numbers"]').first();
    await expect(addPageNumbersCard).toBeVisible();
    expect(await addPageNumbersCard.innerText()).not.toContain('#1');

    // 3. Language switcher toggles EN <-> AR preserving route
    const switcher = page.getByRole('navigation', { name: 'Language switcher (English / Arabic)' });
    await switcher.locator('a[href="/ar/tools"]').click();
    await expect(page).toHaveURL(/\/ar\/tools$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    // Switch back from AR -> EN
    const arSwitcher = page.getByRole('navigation', { name: 'Language switcher (English / Arabic)' });
    await arSwitcher.locator('a[href="/tools"]').click();
    await expect(page).toHaveURL(/\/tools$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    // 4. Merged Financial Document Privacy URLs permanently redirect to /redact-pdf and /ar/redact-pdf.
    const enMergeResp = await page.request.get('/banking/financial-document-privacy', {
      maxRedirects: 0,
    });
    expect(enMergeResp.status()).toBe(301);
    expect(enMergeResp.headers()['location']).toBe('/redact-pdf');

    const arMergeResp = await page.request.get('/ar/banking/financial-document-privacy', {
      maxRedirects: 0,
    });
    expect(arMergeResp.status()).toBe(301);
    expect(arMergeResp.headers()['location']).toBe('/ar/redact-pdf');

    await page.goto('/banking/financial-document-privacy', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/redact-pdf$/);
    await expect(page.locator('#bank-statements')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://bdf-mufv.vercel.app/redact-pdf'
    );

    await page.goto('/ar/banking/financial-document-privacy', { waitUntil: 'domcontentloaded' });
    await expect(page).toHaveURL(/\/ar\/redact-pdf$/);
    await expect(page.locator('#bank-statements')).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://bdf-mufv.vercel.app/ar/redact-pdf'
    );
  });

  test('ب2: setting SITE_URL updates canonical, hreflang, OG, sitemap, robots, JSON-LD, and gated 301 old-domain redirect without code edits', async () => {
    const rootDir = process.cwd();
    const tmpOut = '.tmp-domain-dist';
    const tmpOutAbs = path.resolve(rootDir, tmpOut);
    const customDomain = 'https://custom-pdfquick.example';

    // Default build must not emit an active self-redirect rule
    const defaultRedirects = JSON.parse(
      fs.readFileSync(path.resolve(rootDir, 'dist/vercel-redirects.json'), 'utf8')
    );
    expect(defaultRedirects.active).toBe(false);
    expect(defaultRedirects.redirects).toEqual([]);

    try {
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        SITE_URL: customDomain,
        BUILD_OUT_DIR: tmpOut,
      };
      delete env.VITE_SITE_URL;
      delete env.VITE_PUBLIC_SITE_URL;

      execFileSync('npx', ['vite', 'build', '--outDir', tmpOut], { cwd: rootDir, env, stdio: 'pipe' });
      execFileSync('node', ['scripts/prerender.mjs'], { cwd: rootDir, env, stdio: 'pipe' });

      const robotsTxt = fs.readFileSync(path.join(tmpOutAbs, 'robots.txt'), 'utf8');
      expect(robotsTxt).toContain(`Sitemap: ${customDomain}/sitemap-index.xml`);
      expect(robotsTxt).not.toContain('bdf-mufv.vercel.app');

      const sitemapIndexXml = fs.readFileSync(path.join(tmpOutAbs, 'sitemap-index.xml'), 'utf8');
      expect(sitemapIndexXml).toContain(`<loc>${customDomain}/sitemap-en.xml</loc>`);
      expect(sitemapIndexXml).toContain(`<loc>${customDomain}/sitemap-ar.xml</loc>`);
      const sitemapXml = fs.readFileSync(path.join(tmpOutAbs, 'sitemap.xml'), 'utf8');
      expect(sitemapXml).toContain(`<loc>${customDomain}/</loc>`);
      expect(sitemapXml).toContain(`<loc>${customDomain}/ar/merge-pdf</loc>`);
      expect(sitemapXml).not.toContain('bdf-mufv.vercel.app');

      const homeHtml = fs.readFileSync(path.join(tmpOutAbs, 'index.html'), 'utf8');
      expect(homeHtml).toContain(`<link rel="canonical" href="${customDomain}/" />`);
      expect(homeHtml).toContain(`hreflang="en" href="${customDomain}/"`);
      expect(homeHtml).toContain(`hreflang="ar" href="${customDomain}/ar"`);
      expect(homeHtml).toContain(`hreflang="x-default" href="${customDomain}/"`);
      expect(homeHtml).toContain(`<meta property="og:url" content="${customDomain}/" />`);
      expect(homeHtml).toContain(`<meta property="og:image" content="${customDomain}/og-image.png" />`);
      expect(homeHtml).toContain(`<meta name="twitter:image" content="${customDomain}/og-image.png" />`);
      expect(homeHtml).toContain(`"${customDomain}/#organization"`);
      expect(homeHtml).not.toContain('bdf-mufv.vercel.app');

      const arMergeHtml = fs.readFileSync(path.join(tmpOutAbs, 'ar/merge-pdf/index.html'), 'utf8');
      expect(arMergeHtml).toContain(`<link rel="canonical" href="${customDomain}/ar/merge-pdf" />`);
      expect(arMergeHtml).not.toContain('bdf-mufv.vercel.app');

      const customRedirects = JSON.parse(
        fs.readFileSync(path.join(tmpOutAbs, 'vercel-redirects.json'), 'utf8')
      );
      expect(customRedirects.active).toBe(true);
      expect(customRedirects.redirects).toEqual([
        {
          source: '/:path*',
          has: [{ type: 'host', value: 'bdf-mufv.vercel.app' }],
          destination: `${customDomain}/:path*`,
          permanent: true,
        },
      ]);
    } finally {
      fs.rmSync(tmpOutAbs, { recursive: true, force: true });
    }
  });
});
