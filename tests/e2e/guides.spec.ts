import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import {
  ALL_GUIDES,
  PENDING_GUIDES,
  PUBLISHED_GUIDES,
  collectGuideArticleText,
  countGuideWords,
  findForbiddenClaimMatches,
  isGuidePublishable,
  resolveGuideImageSrc,
} from '../../src/lib/guidesCatalog';

function normalizeWordTokens(text: string): string[] {
  return text
    .replace(/[^\p{L}\p{N}\s'-]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function jaccardSimilarity(aWords: string[], bWords: string[]): number {
  const aSet = new Set(aWords.map((w) => w.toLowerCase()));
  const bSet = new Set(bWords.map((w) => w.toLowerCase()));
  let intersection = 0;
  for (const word of aSet) {
    if (bSet.has(word)) intersection += 1;
  }
  const union = aSet.size + bSet.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

test.describe('Guides Section (Pre-Publication Review Gate & Batches 1–2)', () => {
  test('all 12 reviewed guides pass the publish gate, 600-900 word, metadata, originality, and claim checks', () => {
    expect(ALL_GUIDES).toHaveLength(12);
    expect(ALL_GUIDES.every((g) => g.reviewed === true)).toBe(true);
    expect(PUBLISHED_GUIDES).toHaveLength(12);
    expect(PENDING_GUIDES).toHaveLength(0);
    expect(ALL_GUIDES.every((g) => g.pendingTodos.length === 0)).toBe(true);

    // Explicit unit checks for manual review gate
    const sampleGuide = ALL_GUIDES[0];
    expect(isGuidePublishable({ ...sampleGuide, reviewed: false, pendingTodos: [] })).toBe(false);
    expect(isGuidePublishable({ ...sampleGuide, reviewed: true, pendingTodos: ['TODO: benchmark'] })).toBe(false);
    expect(isGuidePublishable({ ...sampleGuide, reviewed: true, pendingTodos: [] })).toBe(true);

    // Image path helper & absence of fake placeholder files in public/guides/
    expect(resolveGuideImageSrc('redact-pdf-what-happens', 'step1.png')).toBe(
      '/guides/redact-pdf-what-happens/step1.png'
    );
    const publicGuidesDir = path.resolve(process.cwd(), 'public', 'guides');
    if (fs.existsSync(publicGuidesDir)) {
      const files = fs.readdirSync(publicGuidesDir, { recursive: true }) as string[];
      const imageFiles = files.filter((f) => /\.(png|jpe?g|webp|gif|svg)$/i.test(f));
      expect(imageFiles).toEqual([]);
    }

    // Ensure forbidden claim detector catches both English and Arabic semi-absolute/absolute phrases
    for (const sampleBadClaim of [
      'This is the best PDF converter 100% guaranteed.',
      'Every byte will literally cease to exist.',
      'هذه الأداة تمنع الخطأ جذرياً ولا يبقى شيء أبداً.',
      'تُحفظ البيانات كلياً ودائماً وبشكل نهائي.',
      'يستحيل استرجاع النص تماماً وكل بايت محذوف.',
    ]) {
      expect(
        findForbiddenClaimMatches(sampleBadClaim).length,
        `Guard must flag sample claim: ${sampleBadClaim}`
      ).toBeGreaterThan(0);
    }

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();
    const openingsEn: { slug: string; firstPara: string; tokens: string[] }[] = [];
    const openingsAr: { slug: string; firstPara: string; tokens: string[] }[] = [];

    for (const guide of ALL_GUIDES) {
      expect(guide.authorEn).toBe('PDFQuick Team');
      expect(guide.authorAr).toBe('فريق PDFQuick');
      expect(guide.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(guide.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);

      for (const [lang, localized] of [
        ['en', guide.en],
        ['ar', guide.ar],
      ] as const) {
        const wordCount = countGuideWords(localized);
        const normWordCount = normalizeWordTokens(collectGuideArticleText(localized)).length;
        expect(wordCount, `${guide.slug} (${lang}) catalog word count`).toBeGreaterThanOrEqual(600);
        expect(wordCount, `${guide.slug} (${lang}) catalog word count`).toBeLessThanOrEqual(900);
        expect(normWordCount, `${guide.slug} (${lang}) normalized word count`).toBeGreaterThanOrEqual(600);
        expect(normWordCount, `${guide.slug} (${lang}) normalized word count`).toBeLessThanOrEqual(900);

        expect(localized.title.length, `${guide.slug} (${lang}) title length`).toBeLessThanOrEqual(60);
        expect(localized.description.length, `${guide.slug} (${lang}) description length`).toBeLessThanOrEqual(160);

        expect(seenTitles.has(localized.title), `Duplicate guide title: ${localized.title}`).toBe(false);
        seenTitles.add(localized.title);

        expect(
          seenDescriptions.has(localized.description),
          `Duplicate guide description: ${localized.description}`
        ).toBe(false);
        seenDescriptions.add(localized.description);

        expect(localized.faqs.length, `${guide.slug} (${lang}) FAQ count`).toBeGreaterThanOrEqual(3);
        expect(localized.faqs.length, `${guide.slug} (${lang}) FAQ count`).toBeLessThanOrEqual(5);
        expect(localized.cannotDoItems.length).toBeGreaterThanOrEqual(3);
        expect(localized.testedSteps.length).toBeGreaterThanOrEqual(3);
        expect(localized.manualTested).toBeUndefined();

        const fullCopy = [
          localized.title,
          localized.description,
          collectGuideArticleText(localized),
        ].join(' ');
        const forbiddenHits = findForbiddenClaimMatches(fullCopy);
        expect(
          forbiddenHits,
          `Forbidden absolute marketing claim(s) in ${guide.slug} (${lang}): ${forbiddenHits.join(', ')}`
        ).toEqual([]);
        expect(fullCopy, `Literal TODO leaked into visitor prose for ${guide.slug} (${lang})`).not.toMatch(
          /\bTODO\b/i
        );
      }

      openingsEn.push({
        slug: guide.slug,
        firstPara: guide.en.openingOutcome[0],
        tokens: normalizeWordTokens(guide.en.openingOutcome[0]),
      });
      openingsAr.push({
        slug: guide.slug,
        firstPara: guide.ar.openingOutcome[0],
        tokens: normalizeWordTokens(guide.ar.openingOutcome[0]),
      });
    }

    // Pairwise opening distinctiveness checks
    for (const group of [openingsEn, openingsAr]) {
      for (let i = 0; i < group.length; i += 1) {
        for (let j = i + 1; j < group.length; j += 1) {
          const aPrefix = group[i].tokens.slice(0, 6).join(' ').toLowerCase();
          const bPrefix = group[j].tokens.slice(0, 6).join(' ').toLowerCase();
          expect(aPrefix, `Identical opening prefix between ${group[i].slug} and ${group[j].slug}`).not.toBe(
            bPrefix
          );
          const sim = jaccardSimilarity(group[i].tokens, group[j].tokens);
          expect(
            sim,
            `High opening similarity (${sim.toFixed(2)}) between ${group[i].slug} and ${group[j].slug}`
          ).toBeLessThan(0.45);
        }
      }
    }
  });

  test('published guides are indexable, included in EN/AR sitemaps, hub navigation, footer, and build report', async ({ page }) => {
    const distDir = path.resolve(process.cwd(), 'dist');
    const reportPath = path.join(distDir, 'guides-build-report.json');
    expect(fs.existsSync(reportPath), 'dist/guides-build-report.json must be generated').toBe(true);

    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8')) as {
      totalGuides: number;
      publishedCount: number;
      pendingCount: number;
      publishedSlugs: string[];
      pendingGuides: { slug: string; missingItems: string[] }[];
    };

    expect(report.totalGuides).toBe(12);
    expect(report.publishedCount).toBe(12);
    expect(report.pendingCount).toBe(0);
    expect(report.publishedSlugs).toEqual(ALL_GUIDES.map((g) => g.slug));
    expect(report.pendingGuides).toEqual([]);
    expect(PENDING_GUIDES).toHaveLength(0);

    const sitemapCombined = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
    const sitemapEn = fs.readFileSync(path.join(distDir, 'sitemap-en.xml'), 'utf8');
    const sitemapAr = fs.readFileSync(path.join(distDir, 'sitemap-ar.xml'), 'utf8');
    for (const guide of ALL_GUIDES) {
      expect(sitemapEn).toContain(`/guides/${guide.slug}`);
      expect(sitemapAr).toContain(`/ar/guides/${guide.slug}`);
      expect(sitemapCombined).toContain(`/guides/${guide.slug}`);
      expect(sitemapCombined).toContain(`/ar/guides/${guide.slug}`);
    }
    expect(sitemapEn).toContain('/guides</loc>');
    expect(sitemapAr).toContain('/ar/guides</loc>');

    for (const homePath of ['/', '/ar']) {
      await page.goto(homePath, { waitUntil: 'networkidle' });
      await expect(page.getByTestId('footer-guides-link')).toHaveCount(1);
      await expect(page.locator('footer a[href="/guides"], footer a[href="/ar/guides"]')).toHaveCount(1);
    }

    for (const hubPath of ['/guides', '/ar/guides']) {
      const res = await page.goto(hubPath, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`\\${hubPath}$`));
      const hrefs = await page.locator('a[href]').evaluateAll((els) =>
        els.map((el) => el.getAttribute('href') || '')
      );
      for (const guide of ALL_GUIDES) {
        expect(hrefs.some((h) => h.includes(guide.slug))).toBe(true);
      }
    }
  });

  test('all 12 EN & AR guide pages render as indexable SSR articles with canonical, Article/FAQ schema, zero fake images, zero ads/styles/external requests', async ({
    page,
  }) => {
    const externalUrls: string[] = [];
    page.on('request', (req) => {
      const u = req.url();
      if (
        !u.startsWith('http://127.0.0.1') &&
        !u.startsWith('http://localhost') &&
        !u.startsWith('data:') &&
        !u.startsWith('blob:')
      ) {
        externalUrls.push(u);
      }
    });

    for (const guide of ALL_GUIDES) {
      for (const lang of ['en', 'ar'] as const) {
        const urlPath = lang === 'en' ? `/guides/${guide.slug}` : `/ar/guides/${guide.slug}`;
        const res = await page.goto(urlPath, { waitUntil: 'networkidle' });
        expect(res?.status()).toBe(200);

        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${urlPath}import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import {
  ALL_GUIDES,
  PENDING_GUIDES,
  PUBLISHED_GUIDES,
  collectGuideArticleText,
  countGuideWords,
  findForbiddenClaimMatches,
  isGuidePublishable,
  resolveGuideImageSrc,
} from '../../src/lib/guidesCatalog';

function normalizeWordTokens(text: string): string[] {
  return text
    .replace(/[^\p{L}\p{N}\s'-]+/gu, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function jaccardSimilarity(aWords: string[], bWords: string[]): number {
  const aSet = new Set(aWords.map((w) => w.toLowerCase()));
  const bSet = new Set(bWords.map((w) => w.toLowerCase()));
  let intersection = 0;
  for (const word of aSet) {
    if (bSet.has(word)) intersection += 1;
  }
  const union = aSet.size + bSet.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

test.describe('Guides Section (Pre-Publication Review Gate & Batches 1–2)', () => {
  test('all 12 reviewed guides pass the publish gate, 600-900 word, metadata, originality, and claim checks', () => {
    expect(ALL_GUIDES).toHaveLength(12);
    expect(ALL_GUIDES.every((g) => g.reviewed === true)).toBe(true);
    expect(PUBLISHED_GUIDES).toHaveLength(12);
    expect(PENDING_GUIDES).toHaveLength(0);
    expect(ALL_GUIDES.every((g) => g.pendingTodos.length === 0)).toBe(true);

    // Explicit unit checks for manual review gate
    const sampleGuide = ALL_GUIDES[0];
    expect(isGuidePublishable({ ...sampleGuide, reviewed: false, pendingTodos: [] })).toBe(false);
    expect(isGuidePublishable({ ...sampleGuide, reviewed: true, pendingTodos: ['TODO: benchmark'] })).toBe(false);
    expect(isGuidePublishable({ ...sampleGuide, reviewed: true, pendingTodos: [] })).toBe(true);

    // Image path helper & absence of fake placeholder files in public/guides/
    expect(resolveGuideImageSrc('redact-pdf-what-happens', 'step1.png')).toBe(
      '/guides/redact-pdf-what-happens/step1.png'
    );
    const publicGuidesDir = path.resolve(process.cwd(), 'public', 'guides');
    if (fs.existsSync(publicGuidesDir)) {
      const files = fs.readdirSync(publicGuidesDir, { recursive: true }) as string[];
      const imageFiles = files.filter((f) => /\.(png|jpe?g|webp|gif|svg)$/i.test(f));
      expect(imageFiles).toEqual([]);
    }

    // Ensure forbidden claim detector catches both English and Arabic semi-absolute/absolute phrases
    for (const sampleBadClaim of [
      'This is the best PDF converter 100% guaranteed.',
      'Every byte will literally cease to exist.',
      'هذه الأداة تمنع الخطأ جذرياً ولا يبقى شيء أبداً.',
      'تُحفظ البيانات كلياً ودائماً وبشكل نهائي.',
      'يستحيل استرجاع النص تماماً وكل بايت محذوف.',
    ]) {
      expect(
        findForbiddenClaimMatches(sampleBadClaim).length,
        `Guard must flag sample claim: ${sampleBadClaim}`
      ).toBeGreaterThan(0);
    }

    const seenTitles = new Set<string>();
    const seenDescriptions = new Set<string>();
    const openingsEn: { slug: string; firstPara: string; tokens: string[] }[] = [];
    const openingsAr: { slug: string; firstPara: string; tokens: string[] }[] = [];

    for (const guide of ALL_GUIDES) {
      expect(guide.authorEn).toBe('PDFQuick Team');
      expect(guide.authorAr).toBe('فريق PDFQuick');
      expect(guide.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(guide.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);

      for (const [lang, localized] of [
        ['en', guide.en],
        ['ar', guide.ar],
      ] as const) {
        const wordCount = countGuideWords(localized);
        const normWordCount = normalizeWordTokens(collectGuideArticleText(localized)).length;
        expect(wordCount, `${guide.slug} (${lang}) catalog word count`).toBeGreaterThanOrEqual(600);
        expect(wordCount, `${guide.slug} (${lang}) catalog word count`).toBeLessThanOrEqual(900);
        expect(normWordCount, `${guide.slug} (${lang}) normalized word count`).toBeGreaterThanOrEqual(600);
        expect(normWordCount, `${guide.slug} (${lang}) normalized word count`).toBeLessThanOrEqual(900);

        expect(localized.title.length, `${guide.slug} (${lang}) title length`).toBeLessThanOrEqual(60);
        expect(localized.description.length, `${guide.slug} (${lang}) description length`).toBeLessThanOrEqual(160);

        expect(seenTitles.has(localized.title), `Duplicate guide title: ${localized.title}`).toBe(false);
        seenTitles.add(localized.title);

        expect(
          seenDescriptions.has(localized.description),
          `Duplicate guide description: ${localized.description}`
        ).toBe(false);
        seenDescriptions.add(localized.description);

        expect(localized.faqs.length, `${guide.slug} (${lang}) FAQ count`).toBeGreaterThanOrEqual(3);
        expect(localized.faqs.length, `${guide.slug} (${lang}) FAQ count`).toBeLessThanOrEqual(5);
        expect(localized.cannotDoItems.length).toBeGreaterThanOrEqual(3);
        expect(localized.testedSteps.length).toBeGreaterThanOrEqual(3);
        expect(localized.manualTested).toBeUndefined();

        const fullCopy = [
          localized.title,
          localized.description,
          collectGuideArticleText(localized),
        ].join(' ');
        const forbiddenHits = findForbiddenClaimMatches(fullCopy);
        expect(
          forbiddenHits,
          `Forbidden absolute marketing claim(s) in ${guide.slug} (${lang}): ${forbiddenHits.join(', ')}`
        ).toEqual([]);
        expect(fullCopy, `Literal TODO leaked into visitor prose for ${guide.slug} (${lang})`).not.toMatch(
          /\bTODO\b/i
        );
      }

      openingsEn.push({
        slug: guide.slug,
        firstPara: guide.en.openingOutcome[0],
        tokens: normalizeWordTokens(guide.en.openingOutcome[0]),
      });
      openingsAr.push({
        slug: guide.slug,
        firstPara: guide.ar.openingOutcome[0],
        tokens: normalizeWordTokens(guide.ar.openingOutcome[0]),
      });
    }

    // Pairwise opening distinctiveness checks
    for (const group of [openingsEn, openingsAr]) {
      for (let i = 0; i < group.length; i += 1) {
        for (let j = i + 1; j < group.length; j += 1) {
          const aPrefix = group[i].tokens.slice(0, 6).join(' ').toLowerCase();
          const bPrefix = group[j].tokens.slice(0, 6).join(' ').toLowerCase();
          expect(aPrefix, `Identical opening prefix between ${group[i].slug} and ${group[j].slug}`).not.toBe(
            bPrefix
          );
          const sim = jaccardSimilarity(group[i].tokens, group[j].tokens);
          expect(
            sim,
            `High opening similarity (${sim.toFixed(2)}) between ${group[i].slug} and ${group[j].slug}`
          ).toBeLessThan(0.45);
        }
      }
    }
  });

  test('published guides are indexable, included in EN/AR sitemaps, hub navigation, footer, and build report', async ({ page }) => {
    const distDir = path.resolve(process.cwd(), 'dist');
    const reportPath = path.join(distDir, 'guides-build-report.json');
    expect(fs.existsSync(reportPath), 'dist/guides-build-report.json must be generated').toBe(true);

    const report = JSON.parse(fs.readFileSync(reportPath, 'utf8')) as {
      totalGuides: number;
      publishedCount: number;
      pendingCount: number;
      publishedSlugs: string[];
      pendingGuides: { slug: string; missingItems: string[] }[];
    };

    expect(report.totalGuides).toBe(12);
    expect(report.publishedCount).toBe(12);
    expect(report.pendingCount).toBe(0);
    expect(report.publishedSlugs).toEqual(ALL_GUIDES.map((g) => g.slug));
    expect(report.pendingGuides).toEqual([]);
    expect(PENDING_GUIDES).toHaveLength(0);

    const sitemapCombined = fs.readFileSync(path.join(distDir, 'sitemap.xml'), 'utf8');
    const sitemapEn = fs.readFileSync(path.join(distDir, 'sitemap-en.xml'), 'utf8');
    const sitemapAr = fs.readFileSync(path.join(distDir, 'sitemap-ar.xml'), 'utf8');
    for (const guide of ALL_GUIDES) {
      expect(sitemapEn).toContain(`/guides/${guide.slug}`);
      expect(sitemapAr).toContain(`/ar/guides/${guide.slug}`);
      expect(sitemapCombined).toContain(`/guides/${guide.slug}`);
      expect(sitemapCombined).toContain(`/ar/guides/${guide.slug}`);
    }
    expect(sitemapEn).toContain('/guides</loc>');
    expect(sitemapAr).toContain('/ar/guides</loc>');

    for (const homePath of ['/', '/ar']) {
      await page.goto(homePath, { waitUntil: 'networkidle' });
      await expect(page.getByTestId('footer-guides-link')).toHaveCount(1);
      await expect(page.locator('footer a[href="/guides"], footer a[href="/ar/guides"]')).toHaveCount(1);
    }

    for (const hubPath of ['/guides', '/ar/guides']) {
      const res = await page.goto(hubPath, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow');
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`\\${hubPath}$`));
      const hrefs = await page.locator('a[href]').evaluateAll((els) =>
        els.map((el) => el.getAttribute('href') || '')
      );
      for (const guide of ALL_GUIDES) {
        expect(hrefs.some((h) => h.includes(guide.slug))).toBe(true);
      }
    }
  });

  test('all 12 EN & AR guide pages render as indexable SSR articles with canonical, Article/FAQ schema, zero fake images, zero ads/styles/external requests', async ({
    page,
  }) => {
    const externalUrls: string[] = [];
    page.on('request', (req) => {
      const u = req.url();
      if (
        !u.startsWith('http://127.0.0.1') &&
        !u.startsWith('http://localhost') &&
        !u.startsWith('data:') &&
        !u.startsWith('blob:')
      ) {
        externalUrls.push(u);
      }
    });

    for (const guide of ALL_GUIDES) {
      for (const lang of ['en', 'ar'] as const) {
        const urlPath = lang === 'en' ? `/guides/${guide.slug}` : `/ar/guides/${guide.slug}`;
        const res = await page.goto(urlPath, { waitUntil: 'networkidle' });
        expect(res?.status()).toBe(200);

        await expect(page.locator('html')).toHaveAttribute('lang', lang);
        await expect(page.locator('html')).toHaveAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
        ));
        expect(await page.locator('#pdfquick-seo-structured-data').count()).toBe(1);
        expect(await page.locator('#pdfquick-faq-jsonld').count()).toBe(1);

        // Exactly 1 H1 and live DOM <article> word count 600-900
        await expect(page.locator('h1')).toHaveCount(1);
        const articleText = await page.locator('article[data-guide-slug]').innerText();
        const articleWordCount = normalizeWordTokens(articleText).length;
        expect(articleWordCount, `Rendered <article> word count on ${urlPath}`).toBeGreaterThanOrEqual(600);
        expect(articleWordCount, `Rendered <article> word count on ${urlPath}`).toBeLessThanOrEqual(900);

        // Automated vs manual testing separation
        const expectedAutoHeading =
          lang === 'ar' ? 'اختبارات آلية في مشروعنا' : 'automated tests in our project';
        expect(articleText.toLowerCase()).toContain(expectedAutoHeading);
        expect(articleText).not.toContain('تجربة يدوية');
        expect(articleText.toLowerCase()).not.toContain('manual testing');

        // Zero fake images rendered unless explicit section.image exists
        expect(await page.locator('article img').count()).toBe(0);

        // Zero literal TODO and zero absolute claims in rendered DOM
        expect(articleText).not.toMatch(/\bTODO\b/i);
        expect(findForbiddenClaimMatches(articleText)).toEqual([]);

        // Zero ads, zero inline [style], zero horizontal overflow
        expect(await page.locator('script[src*="googlesyndication"]').count()).toBe(0);
        expect(await page.locator('[style]').count()).toBe(0);

        const overflow = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          innerWidth: window.innerWidth,
        }));
        expect(overflow.scrollWidth).toBeLessThanOrEqual(overflow.innerWidth);
      }
    }

    expect(externalUrls).toEqual([]);
  });

  test('disabled languages never serve /guides routes (404) and generate zero /es|/fr guide files', async ({
    page,
  }) => {
    const distDir = path.resolve(process.cwd(), 'dist');
    for (const disabledLang of ['es', 'pt', 'id', 'de', 'hi', 'fr', 'ru', 'tr']) {
      expect(fs.existsSync(path.join(distDir, disabledLang, 'guides'))).toBe(false);
    }

    for (const path404 of ['/es/guides', '/fr/guides/merge-pdf-without-uploading']) {
      const res = await page.goto(path404, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(404);
    }
  });
});
