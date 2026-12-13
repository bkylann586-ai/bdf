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

  test('default build keeps es/pt/id/de/hi/fr/ru/tr disabled in switcher, sitemaps, robots.txt, hreflang, and renders noindex', async ({
    page,
  }) => {
    const distDir = path.resolve(process.cwd(), 'dist');

    // Only EN and AR sitemaps exist in default build
    expect(fs.existsSync(path.join(distDir, 'sitemap-en.xml'))).toBe(true);
    expect(fs.existsSync(path.join(distDir, 'sitemap-ar.xml'))).toBe(true);
    for (const disabled of ['es', 'pt', 'id', 'de', 'hi', 'fr', 'ru', 'tr']) {
      expect(fs.existsSync(path.join(distDir, `sitemap-${disabled}.xml`))).toBe(false);
    }

    const sitemapXml = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
    const sitemapIndexXml = fs.readFileSync(path.join(distDir, 'sitemap-index.xml'), 'utf8');
    const robotsTxt = fs.readFileSync(path.join(distDir, 'robots.txt'), 'utf8');

    expect(sitemapIndexXml).toContain('sitemap-en.xml');
    expect(sitemapIndexXml).toContain('sitemap-ar.xml');
    expect(robotsTxt).toContain('Sitemap: ');
    expect(robotsTxt).toContain('sitemap-en.xml');
    expect(robotsTxt).toContain('sitemap-ar.xml');

    for (const disabled of ['es', 'pt', 'id', 'de', 'hi', 'fr', 'ru', 'tr']) {
      expect(sitemapXml).not.toContain(`/${disabled}/`);
      expect(sitemapXml).not.toContain(`/${disabled}<`);
      expect(sitemapIndexXml).not.toContain(`sitemap-${disabled}.xml`);
      expect(robotsTxt).not.toContain(`sitemap-${disabled}.xml`);
    }

    // Header only shows EN | العربية switcher pill
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(
      page.getByRole('navigation', { name: 'Language switcher (English / Arabic)' })
    ).toBeVisible();
    await expect(page.getByTestId('language-switcher-trigger')).toHaveCount(0);

    const homeHreflangs = await page
      .locator('link[rel="alternate"][hreflang]')
      .evaluateAll((els) => els.map((e) => e.getAttribute('hreflang')));
    expect(homeHreflangs.sort()).toEqual(['ar', 'en', 'x-default']);

    // Disabled language pages render cleanly with noindex, nofollow & no canonical/hreflang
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
      expect(resp?.status(), `HTTP 200 for disabled route ${route}`).toBe(200);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        'noindex, nofollow'
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
      await expect(page.locator('link[rel="alternate"][hreflang]')).toHaveCount(0);
    }

    // Verify lazy locale chunk loading (Spanish label renders after /es/unir-pdf loads its lazy chunk)
    await page.goto('/es/unir-pdf', { waitUntil: 'networkidle' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
    await expect(page.locator('h1')).toContainText('Unir PDF');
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

      // Tier 2 stays noindex even when Tier 1 is enabled
      const frMergeHtml = fs.readFileSync(path.join(tmpOutAbs, 'fr/fusionner-pdf/index.html'), 'utf8');
      expect(frMergeHtml).toContain('<meta name="robots" content="noindex, nofollow" />');

      // Spin temporary static preview server and verify live dropdown switcher navigation across localized slugs
      const { server, url } = await createStaticServer(tmpOutAbs);
      const context = await browser.newContext();
      const page = await context.newPage();
      try {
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
  test('all localized SEO overrides enforce <=60 char titles, <=160 char descriptions, TODO markers, and global uniqueness', async ({
    page,
  }) => {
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

    // Live browser DOM check across all 5 Tier-1 + 1 Tier-2 route
    const sampleRoutes: Array<{ lang: NonCoreLanguageCode; base: string }> = [
      { lang: 'es', base: '/merge-pdf' },
      { lang: 'pt', base: '/merge-pdf' },
      { lang: 'id', base: '/merge-pdf' },
      { lang: 'de', base: '/merge-pdf' },
      { lang: 'hi', base: '/merge-pdf' },
      { lang: 'fr', base: '/' },
    ];

    for (const item of sampleRoutes) {
      const fullPath = buildFullLocalizedPath(item.base, item.lang);
      const expected = SEO_OVERRIDES[item.lang][item.base];
      await page.goto(fullPath, { waitUntil: 'domcontentloaded' });
      const title = await page.title();
      const desc =
        (await page.locator('meta[name="description"]').getAttribute('content')) || '';
      expect(title).toBe(expected.title);
      expect(title.length).toBeLessThanOrEqual(60);
      expect(desc).toBe(expected.description);
      expect(desc.length).toBeLessThanOrEqual(160);
    }
  });
});
