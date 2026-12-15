import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { execFileSync } from 'node:child_process';
import { test, expect } from '@playwright/test';
import {
  ALL_LANGUAGE_CODES,
  DEFAULT_ENABLED_LANGUAGES,
  getLanguageMeta,
  parseEnabledLangs,
} from '../../src/lib/i18nConfig';
import {
  BASE_CANONICAL_ROUTES,
  BASE_NOINDEX_ROUTES,
  LOCALIZED_SUBPATHS,
  buildFullLocalizedPath,
} from '../../src/lib/localizedSlugs';
import {
  SEO_MAX_DESCRIPTION_LENGTH,
  SEO_MAX_TITLE_LENGTH,
  SEO_OVERRIDES,
  type NonCoreLanguageCode,
} from '../../src/lib/seoOverrides';

function createStaticServer(distDir: string): Promise<{ server: http.Server; url: string }> {
  const MIME: Record<string, string> = {
    '.html': 'text/html; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.mjs': 'application/javascript; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.xml': 'application/xml; charset=utf-8',
    '.txt': 'text/plain; charset=utf-8',
  };

  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const pathname = decodeURIComponent((req.url || '/').split('?')[0]);
      const normalized = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');
      const ext = path.posix.extname(normalized);
      let filePath = ext
        ? path.join(distDir, normalized.replace(/^\//, ''))
        : normalized === '/'
          ? path.join(distDir, 'index.html')
          : path.join(distDir, normalized.replace(/^\//, ''), 'index.html');

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(distDir, '404.html');
        res.statusCode = 404;
      } else {
        res.statusCode = 200;
      }
      const outExt = path.extname(filePath).toLowerCase();
      res.setHeader('Content-Type', MIME[outExt] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      if (addr && typeof addr === 'object') {
        resolve({ server, url: `http://127.0.0.1:${addr.port}` });
      }
    });
  });
}

test.describe('Phase ز1: Feature-Flagged Multi-Language Architecture, Localized Slugs, Lazy Locales, Hreflang & Sitemaps', () => {
  test('every language has unique bijective localized ASCII slugs for all tools and landing pages', () => {
    const optionalLangs = ALL_LANGUAGE_CODES.filter((c) => c !== 'en' && c !== 'ar') as Array<
      Exclude<keyof typeof LOCALIZED_SUBPATHS, never>
    >;

    expect(parseEnabledLangs('')).toEqual([...DEFAULT_ENABLED_LANGUAGES]);
    expect(parseEnabledLangs('es,pt-BR,id,de,hi')).toEqual([
      'en',
      'ar',
      'es',
      'pt',
      'id',
      'de',
      'hi',
    ]);

    for (const lang of optionalLangs) {
      const map = LOCALIZED_SUBPATHS[lang];
      const seen = new Set<string>();
      for (const route of [...BASE_CANONICAL_ROUTES, ...BASE_NOINDEX_ROUTES]) {
        const sub = map[route];
        expect(sub, `Missing localized slug for ${lang}:${route}`).toBeTruthy();
        expect(sub, `Slug for ${lang}:${route} must be lowercase ASCII`).toMatch(/^\/[a-z0-9-/]*$/);
        expect(seen.has(sub), `Duplicate slug "${sub}" in ${lang}`).toBe(false);
        seen.add(sub);
      }
    }
  });

  test('default build keeps es/pt/id/de/hi/fr/ru/tr disabled in switcher, sitemaps, robots.txt, hreflang, zero links, and returns 404', async ({
    page,
    request,
  }) => {
    const distDir = path.resolve(process.cwd(), 'dist');

    // Only EN and AR sitemaps exist in default build; disabled language directories are NOT generated
    expect(fs.existsSync(path.join(distDir, 'sitemap-en.xml'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'sitemap-ar.xml'))).toBe(true);
    for (const disabled of ['es', 'pt', 'id', 'de', 'hi', 'fr', 'ru', 'tr']) {
      expect(fs.existsSync(path.join(distDir, `sitemap-${disabled}.xml`))).toBe(false);
      expect(
        fs.existsSync(path.join(distDir, disabled)),
        `Disabled language folder dist/${disabled} must NOT be generated`
      ).toBe(false);
    }

    const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
    const sitemapIndexXml = fs.readFileSync(path.join(distDir, 'sitemap-index.xml'), 'utf8');
    const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');

    expect(sitemapIndexXml).toContain('sitemap-en.xml');
    expect(sitemapIndexXml).toContain('sitemap-ar.xml');
    expect(robotsTxt).toContain('Sitemap: ');
    expect(robotsTxt).toContain('sitemap-index.xml');
    expect(robotsTxt).toContain('sitemap-en.xml');
    expect(robotsTxt).toContain('sitemap-ar.xml');

    // /sitemap.xml returns 301 redirect to /sitemap-index.xml
    const sitemapRes = await request.get('/sitemap.xml', { maxRedirects: 0 });
    expect(sitemapRes.status()).toBe(301);
    expect(sitemapRes.headers()['location']).toMatch(/\/sitemap-index\.xml$/);

    // index.html & prerendered pages contain AdSense account meta ONLY (zero AdSense <script> in <head>)
    const rootIndexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    const distHomeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    expect(rootIndexHtml).toContain('<meta name="google-adsense-account" content="ca-pub-1175958520157388" />');
    expect(rootIndexHtml).not.toContain('pagead2.googlesyndication.com');
    expect(distHomeHtml).toContain('<meta name="google-adsense-account" content="ca-pub-1175958520157388" />');
    expect(distHomeHtml).not.toContain('pagead2.googlesyndication.com');

    for (const disabled of ['es', 'pt', 'id', 'de', 'hi', 'fr', 'ru', 'tr']) {
      expect(sitemapXml).not.toContain(`/${disabled}/`);
      expect(sitemapXml).not.toContain(`/${disabled}<`);
      expect(sitemapIndexXml).not.toContain(`sitemap-${disabled}.xml`);
      expect(robotsTxt).not.toContain(`sitemap-${disabled}.xml`);
    }

    // Header only shows EN | العربية switcher pill and zero internal links to disabled languages
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('navigation', { name: 'Language switcher (English / Arabic)' })
    ).toBeVisible();
    await expect(page.getByTestId('language-switcher-trigger')).toHaveCount(0);

    for (const route of ['/', '/ar']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const badLinks = await page.locator('a[href]').evaluateAll((els) =>
        els
          .map((a) => a.getAttribute('href') || '')
          .filter((href) => /^\/(es|pt|id|de|hi|fr|ru|tr)(\/|$)/.test(href))
      );
      expect(badLinks, `No internal links to disabled languages on ${route}`).toEqual([]);
    }

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const homeHreflangs = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('hreflang')));
    expect(homeHreflangs.sort()).toEqual(['ar', 'en', 'x-default']);

    // Disabled language pages MUST return HTTP 404 until enabled via VITE_ENABLED_LANGS
    const disabledSamples = [
      '/es',
      '/es/unir-pdf',
      '/pt/juntar-pdf',
      '/id/gabung-pdf',
      '/de/pdf-zusammenfuegen',
      '/hi/pdf-jodein',
      '/fr/fusionner-pdf',
      '/ru/obedinit-pdf',
      '/tr/pdf-birlestir',
    ];

    for (const route of disabledSamples) {
      const resp = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(resp?.status(), `HTTP 404 for disabled route ${route}`).toBe(404);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow'
      );
    }
  });

  test('enabling VITE_ENABLED_LANGS=es,pt,id,de,hi exposes Tier-1 sitemaps, hreflang (with pt-BR), header switcher & keeps Tier-2 noindex', async ({
    browser,
  }) => {
    test.setTimeout(180_000);
    const rootDir = process.cwd();
    const tmpOut = '.tmp-multilang-dist';
    const tmpOutAbs = path.resolve(rootDir, tmpOut);

    try {
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        VITE_ENABLED_LANGS: 'es,pt,id,de,hi',
        BUILD_OUT_DIR: tmpOut,
      };
      execFileSync('npx', ['vite', 'build', '--outDir', tmpOut], { cwd: rootDir, env, stdio: 'pipe' });
      execFileSync('node', ['scripts/prerender.mjs'], { cwd: rootDir, env, stdio: 'pipe' });

      // Enabled languages emit per-language sitemaps; Tier 2 (fr, ru, tr) remain excluded
      for (const enabled of ['en', 'ar', 'es', 'pt', 'id', 'de', 'hi']) {
        expect(fs.existsSync(path.join(tmpOutAbs, `sitemap-${enabled}.xml`))).toBe(true);
      }
      for (const tier2 of ['fr', 'ru', 'tr']) {
        expect(fs.existsSync(path.join(tmpOutAbs, `sitemap-${tier2}.xml`))).toBe(false);
      }

      const ptSitemap = fs.readFileSync(path.join(tmpOutAbs, 'sitemap-pt.xml'), 'utf8');
      expect(ptSitemap).toContain('/pt/juntar-pdf');
      expect(ptSitemap).toContain('/pt/jpg-para-pdf');

      const robotsTxt = fs.readFileSync(path.join(tmpOutAbs, 'robots.txt'), 'utf8');
      expect(robotsTxt).toContain('sitemap-es.xml');
      expect(robotsTxt).toContain('sitemap-pt.xml');
      expect(robotsTxt).not.toContain('sitemap-fr.xml');

      // Check pt-BR hreflang & lang attribute on /pt/juntar-pdf HTML
      const ptMergeHtml = fs.readFileSync(path.join(tmpOutAbs, 'pt/juntar-pdf/index.html'), 'utf8');
      expect(ptMergeHtml).toContain('<html lang="pt-BR" dir="ltr">');
      expect(ptMergeHtml).toContain('<meta name="robots" content="index, follow" />');
      expect(ptMergeHtml).toContain('hreflang="pt-BR"');
      expect(ptMergeHtml).toContain('hreflang="es"');
      expect(ptMergeHtml).not.toContain('hreflang="fr"');
      expect(ptMergeHtml).not.toContain('hreflang="ru"');
      expect(ptMergeHtml).not.toContain('hreflang="tr"');

      // Tier 2 stays disabled (not generated -> returns 404) even when Tier 1 is enabled
      for (const tier2 of ['fr', 'ru', 'tr']) {
        expect(fs.existsSync(path.join(tmpOutAbs, tier2))).toBe(false);
      }

      // Spin temporary static preview server and verify ز1 switcher, Tier-2 404, ز3 core pages/tools, ز4 5 natural FAQs, and ز5 Devanagari UI & PDF fonts
      const { server, url } = await createStaticServer(tmpOutAbs);
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
        for (const tier2Route of ['/fr/fusionner-pdf', '/ru/obedinit-pdf', '/tr/pdf-birlestir']) {
          const t2Resp = await page.goto(`${url}${tier2Route}`, { waitUntil: 'domcontentloaded' });
          expect(t2Resp?.status(), `Tier-2 disabled route ${tier2Route} returns 404`).toBe(404);
        }
        await page.goto(`${url}/merge-pdf`, { waitUntil: 'networkidle' });
        const trigger = page.getByTestId('language-switcher-trigger');
        await expect(trigger).toBeVisible();
        await trigger.click();

        const menu = page.getByTestId('language-switcher-menu');
        await expect(menu).toBeVisible();
        // Should contain all 7 enabled languages and zero Tier-2 languages
        const menuText = await menu.innerText();
        for (const enabled of ['en', 'ar', 'es', 'pt', 'id', 'de', 'hi'] as const) {
          expect(menuText).toContain(getLanguageMeta(enabled).shortLabel);
        }
        expect(menuText).not.toContain('FR');
        expect(menuText).not.toContain('RU');
        expect(menuText).not.toContain('TR');

        await menu.locator(`a[href="${buildFullLocalizedPath('/merge-pdf', 'es')}"]`).click();
        await expect(page).toHaveURL(/\/es\/unir-pdf$/);
        await expect(page.locator('html')).toHaveAttribute('lang', 'es');

        // ز3 & ز4 verification across all 5 Tier-1 languages: Home, AllTools, Privacy, HowWeProtectPrivacy, Verify, Merge PDF, JPG to PDF
        const tier1Checks: Array<{
          lang: 'es' | 'pt' | 'id' | 'de' | 'hi';
          expectedHtmlLang: string;
          homeH1: string;
          mergeH1: string;
        }> = [
          {
            lang: 'es',
            expectedHtmlLang: 'es',
            homeH1: 'Herramientas PDF',
            mergeH1: 'Unir PDF',
          },
          {
            lang: 'pt',
            expectedHtmlLang: 'pt-BR',
            homeH1: 'Ferramentas de PDF',
            mergeH1: 'Juntar PDF',
          },
          {
            lang: 'id',
            expectedHtmlLang: 'id',
            homeH1: 'Alat PDF',
            mergeH1: 'Gabung PDF',
          },
          {
            lang: 'de',
            expectedHtmlLang: 'de',
            homeH1: 'PDF-Tools',
            mergeH1: 'PDF zusammenfügen',
          },
          {
            lang: 'hi',
            expectedHtmlLang: 'hi',
            homeH1: 'PDF टूल्स',
            mergeH1: 'PDF जोड़ें',
          },
        ];

        for (const item of tier1Checks) {
          const checkRoutes = [
            { base: '/', expect5Faqs: true, h1Text: item.homeH1 },
            { base: '/tools', expect5Faqs: false, h1Text: '' },
            { base: '/privacy', expect5Faqs: false, h1Text: '' },
            { base: '/how-we-protect-privacy', expect5Faqs: true, h1Text: '' },
            { base: '/verify', expect5Faqs: true, h1Text: '' },
            { base: '/merge-pdf', expect5Faqs: true, h1Text: item.mergeH1 },
            { base: '/jpg-to-pdf', expect5Faqs: true, h1Text: '' },
          ];

          for (const route of checkRoutes) {
            const locPath = buildFullLocalizedPath(route.base, item.lang);
            await page.goto(`${url}${locPath}`, { waitUntil: 'networkidle' });
            await expect(page.locator('html')).toHaveAttribute('lang', item.expectedHtmlLang);
            await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

            const title = await page.title();
            const desc =
              (await page.locator('meta[name="description"]').getAttribute('content')) || '';
            const expectedSeo = SEO_OVERRIDES[item.lang][route.base];
            expect(title).toBe(expectedSeo.title);
            expect(title.length, `SEO title <= 60 on ${locPath}`).toBeLessThanOrEqual(60);
            expect(desc).toBe(expectedSeo.description);
            expect(desc.length, `SEO desc <= 160 on ${locPath}`).toBeLessThanOrEqual(160);

            const h1 = page.locator('h1');
            await expect(h1).toHaveCount(1);
            if (route.h1Text) {
              await expect(h1).toContainText(route.h1Text);
            }

            const bodyText = await page.locator('body').innerText();
            expect(bodyText).not.toContain('NEEDS_NATIVE_REVIEW');
            expect(bodyText).not.toMatch(/\bTODO\b/);

            if (route.expect5Faqs) {
              const faqJson = await page
                .locator('#pdfquick-faq-jsonld')
                .evaluate((el) => JSON.parse(el.textContent || '{}'));
              expect(faqJson.mainEntity?.length, `5 FAQs JSON-LD on ${locPath}`).toBe(5);
            }
          }
        }

        // ز5: Hindi Devanagari UI font & browser-generated PDF Devanagari font embedding
        await page.goto(`${url}${buildFullLocalizedPath('/', 'hi')}`, { waitUntil: 'networkidle' });
        const hiFontCheck = await page.evaluate(async () => {
          await document.fonts.ready;
          const computedFamily = getComputedStyle(document.body).fontFamily;
          const devLoaded = Array.from(document.fonts).some(
            (f) => f.family.includes('Noto Sans Devanagari') && f.status === 'loaded'
          );
          return { computedFamily, devLoaded };
        });
        expect(hiFontCheck.computedFamily).toContain('Noto Sans Devanagari');
        expect(hiFontCheck.devLoaded).toBe(true);

        // Verify real Hindi Devanagari PDF generation inside browser Web Worker
        const hiMarkdownRoute = buildFullLocalizedPath('/markdown-to-pdf', 'hi');
        await page.goto(`${url}${hiMarkdownRoute}`, { waitUntil: 'networkidle' });
        const editor = page.getByTestId('markdown-source-input');
        await editor.fill('# गोपनीय दस्तावेज़\n\nयह PDF फ़ाइल पूरी तरह ब्राउज़र में बनी है।');

        await page.getByTestId('generate-markdown-pdf-btn').click();
        const downloadTrigger = page.getByTestId('download-result-btn');
        await expect(downloadTrigger).toBeVisible({ timeout: 30_000 });

        const [download] = await Promise.all([
          page.waitForEvent('download'),
          downloadTrigger.click(),
        ]);
        const downloadedPath = await download.path();
        expect(downloadedPath).toBeTruthy();
        const pdfBytes = fs.readFileSync(downloadedPath!);
        const { PDFDocument, PDFName } = await import('pdf-lib');
        const generatedDoc = await PDFDocument.load(pdfBytes);
        const baseFonts: string[] = [];
        for (const [, obj] of generatedDoc.context.enumerateIndirectObjects()) {
          const bf = (obj as { get?: (k: unknown) => { toString?: () => string } | undefined })
            .get?.(PDFName.of('BaseFont'))
            ?.toString?.();
          if (bf) baseFonts.push(bf);
        }
        expect(
          baseFonts.some((f) => f.includes('NotoSansDevanagari')),
          `Expected NotoSansDevanagari embedded in generated PDF, got: ${baseFonts.join(', ')}`
        ).toBe(true);
      } finally {
        await context.close();
        await new Promise<void>((res) => server.close(() => res()));
      }
    } finally {
      fs.rmSync(tmpOutAbs, { recursive: true, force: true });
    }
  });
});

test.describe('Phase ز2: SEO Titles (<= 60 chars) & Descriptions (<= 160 chars) Guard', () => {
  test('all localized SEO overrides enforce <=60 char titles, <=160 char descriptions, TODO markers, and global uniqueness', async () => {
    expect(SEO_MAX_TITLE_LENGTH).toBe(60);
    expect(SEO_MAX_DESCRIPTION_LENGTH).toBe(160);

    const allBaseRoutes = [...BASE_CANONICAL_ROUTES, ...BASE_NOINDEX_ROUTES];
    const langs = Object.keys(SEO_OVERRIDES) as NonCoreLanguageCode[];
    const seenTitles = new Map<string, string>();
    const seenDescriptions = new Map<string, string>();

    for (const lang of langs) {
      const table = SEO_OVERRIDES[lang];
      for (const baseRoute of allBaseRoutes) {
        const entry = table[baseRoute];
        expect(entry, `Missing SEO override for ${lang}:${baseRoute}`).toBeTruthy();
        expect(entry.slug, `Slug mismatch for ${lang}:${baseRoute}`).toBe(
          buildFullLocalizedPath(baseRoute, lang)
        );
        expect(entry.title.length, `Title too short for ${lang}:${baseRoute}`).toBeGreaterThan(8);
        expect(
          entry.title.length,
          `Title exceeds 60 chars (${entry.title.length}) for ${lang}:${baseRoute}: "${entry.title}"`
        ).toBeLessThanOrEqual(60);
        expect(
          entry.description.length,
          `Description too short for ${lang}:${baseRoute}`
        ).toBeGreaterThan(20);
        expect(
          entry.description.length,
          `Description exceeds 160 chars (${entry.description.length}) for ${lang}:${baseRoute}: "${entry.description}"`
        ).toBeLessThanOrEqual(160);
        if (entry.todo) {
          expect(entry.title).toContain('TODO');
          expect(entry.description).toContain('TODO');
        }

        expect(
          seenTitles.has(entry.title),
          `Duplicate SEO title "${entry.title}" across ${seenTitles.get(entry.title)} and ${lang}:${baseRoute}`
        ).toBe(false);
        seenTitles.set(entry.title, `${lang}:${baseRoute}`);

        expect(
          seenDescriptions.has(entry.description),
          `Duplicate SEO description across ${seenDescriptions.get(entry.description)} and ${lang}:${baseRoute}`
        ).toBe(false);
        seenDescriptions.set(entry.description, `${lang}:${baseRoute}`);
      }
    }
  });
});

test.describe('AdSense Consent & Route Gating (ADS_ENABLED=true)', () => {
  test('loads AdSense script ONLY when ADS_ENABLED=true, ONLY on Home/content routes, and strictly AFTER consent', async ({
    browser,
  }) => {
    test.setTimeout(120_000);
    const rootDir = process.cwd();
    const tmpOut = '.tmp-ads-enabled-dist';
    const tmpOutAbs = path.resolve(rootDir, tmpOut);

    try {
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        ADS_ENABLED: 'true',
        BUILD_OUT_DIR: tmpOut,
      };
      delete env.VITE_ADS_ENABLED;
      delete env.VITE_ADSENSE_ENABLED;

      execFileSync('npx', ['vite', 'build', '--outDir', tmpOut], { cwd: rootDir, env, stdio: 'pipe' });
      execFileSync('node', ['scripts/prerender.mjs'], { cwd: rootDir, env, stdio: 'pipe' });

      // Generated HTML still contains ONLY meta tag and zero inline/static AdSense <script>
      const homeHtml = fs.readFileSync(path.join(tmpOutAbs, 'index.html'), 'utf8');
      expect(homeHtml).toContain('<meta name="google-adsense-account" content="ca-pub-1175958520157388" />');
      expect(homeHtml).not.toContain('pagead2.googlesyndication.com');

      const { server, url } = await createStaticServer(tmpOutAbs);
      const context = await browser.newContext();
      const page = await context.newPage();

      const adScriptRequests: string[] = [];
      await page.route(/pagead2\.googlesyndication\.com|fundingchoicesmessages\.google\.com/, async (route) => {
        adScriptRequests.push(route.request().url());
        await route.fulfill({ status: 200, contentType: 'application/javascript', body: '' });
      });

      try {
        // 1. Home before consent: banner visible, zero AdSense script
        await page.goto(`${url}/`, { waitUntil: 'networkidle' });
        await expect(page.locator('[data-consent-banner="true"]')).toBeVisible();
        expect(
          await page.locator('script[src*="pagead2.googlesyndication.com"]').count()
        ).toBe(0);
        expect(adScriptRequests.filter((u) => u.includes('googlesyndication.com'))).toEqual([]);

        // 2. Grant consent on Home -> AdSense loads cleanly
        await page.locator('[data-consent-banner="true"] button', { hasText: 'Accept' }).first().click();
        await expect
          .poll(async () =>
            page.locator('script[src*="pagead2.googlesyndication.com"]').count()
          )
          .toBe(1);
        expect(adScriptRequests.some((u) => u.includes('ca-pub-1175958520157388'))).toBe(true);

        // 3. Content route (/privacy) retains AdSense after consent
        await page.goto(`${url}/privacy`, { waitUntil: 'networkidle' });
        await expect
          .poll(async () =>
            page.locator('script[src*="pagead2.googlesyndication.com"]').count()
          )
          .toBe(1);

        // 4. Tool workspace route (/merge-pdf) MUST NOT load AdSense even after consent
        adScriptRequests.length = 0;
        await page.goto(`${url}/merge-pdf`, { waitUntil: 'networkidle' });
        expect(
          await page.locator('script[src*="pagead2.googlesyndication.com"]').count()
        ).toBe(0);
        expect(adScriptRequests.filter((u) => u.includes('googlesyndication.com'))).toEqual([]);
      } finally {
        await context.close();
        await new Promise<void>((res) => server.close(() => res()));
      }
    } finally {
      fs.rmSync(tmpOutAbs, { recursive: true, force: true });
    }
  });
});

test.describe('Phase ز5: Arabic RTL Layout & Font Audit', () => {
  const rtlRoutes = ['/ar', '/ar/merge-pdf', '/ar/tools', '/ar/privacy'];

  for (const viewport of [
    { name: 'desktop', width: 1280, height: 800 },
    { name: 'mobile', width: 390, height: 844 },
  ]) {
    test(`Arabic RTL routes have dir="rtl", loaded Noto Sans Arabic, and zero horizontal overflow on ${viewport.name}`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      for (const route of rtlRoutes) {
        await page.goto(route, { waitUntil: 'networkidle' });
        await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
        await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

        const metrics = await page.evaluate(async () => {
          await document.fonts.ready;
          const arFontLoaded = Array.from(document.fonts).some(
            (f) => f.family.includes('Noto Sans Arabic') && f.status === 'loaded'
          );
          return {
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            computedFont: getComputedStyle(document.body).fontFamily,
            arFontLoaded,
          };
        });

        expect(metrics.computedFont).toContain('Noto Sans Arabic');
        expect(metrics.arFontLoaded, `Noto Sans Arabic loaded on ${route}`).toBe(true);
        expect(
          metrics.scrollWidth,
          `Horizontal overflow on ${route} (${viewport.name}): scrollWidth=${metrics.scrollWidth}, innerWidth=${metrics.innerWidth}`
        ).toBeLessThanOrEqual(metrics.innerWidth);
      }
    });
  }
});
