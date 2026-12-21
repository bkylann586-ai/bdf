import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { test, expect } from '@playwright/test';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { readDownloadBuffer, runPdftotext } from './helpers/pdfFixtures';

const LEGACY_BANK_SLUGS = [
  'chase',
  'bank-of-america',
  'wells-fargo',
  'citi',
  'us-bank',
] as const;

test.describe('Phase و: Trust Architecture, Build Metadata, Comparisons, Bank Guide Unification & Redact Audit', () => {
  test('و1: /how-we-protect-privacy (EN + AR) shows conditional ADS_ENABLED copy, no absolute guarantees, no inline styles, and links from Footer & /verify', async ({
    page,
  }) => {
    for (const [route, isAr] of [
      ['/how-we-protect-privacy', false],
      ['/ar/how-we-protect-privacy', true],
    ] as const) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveAttribute('lang', isAr ? 'ar' : 'en');
      await expect(page.locator('html')).toHaveAttribute('dir', isAr ? 'rtl' : 'ltr');
      await expect(page.locator('h1')).toHaveCount(1);

      const mainText = await page.locator('main').innerText();
      expect(mainText).not.toContain('100% مضمون');
      expect(mainText).not.toContain('100% guaranteed');
      expect(await page.locator('[style]').count()).toBe(0);

      const adsStatement = await page.getByTestId('privacy-ads-status-statement').innerText();
      if (isAr) {
        expect(adsStatement).toContain('الإعلانات غير مفعّلة حالياً، وعند تفعيلها ستكون في صفحات المحتوى فقط');
      } else {
        expect(adsStatement).toContain('Ads are currently disabled; when enabled, they will appear strictly on content pages only');
      }

      // Should link cleanly to /verify (with or without /ar prefix)
      const verifyLink = page.getByTestId('privacy-page-verify-link');
      await expect(verifyLink).toHaveAttribute('href', isAr ? '/ar/verify' : '/verify');
    }

    // Verify links from Footer and /verify
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('footer').getByTestId('footer-privacy-arch-link')).toHaveAttribute(
      'href',
      '/how-we-protect-privacy'
    );

    await page.goto('/verify', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('verify-to-privacy-arch-link')).toHaveAttribute(
      'href',
      '/how-we-protect-privacy'
    );

    await page.goto('/ar/verify', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('verify-to-privacy-arch-link')).toHaveAttribute(
      'href',
      '/ar/how-we-protect-privacy'
    );

    // Verify ADS_ENABLED=true flips conditional copy in SSR HTML
    const rootDir = process.cwd();
    const tmpOut = '.tmp-ads-privacy-dist';
    const tmpOutAbs = path.resolve(rootDir, tmpOut);
    try {
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        ADS_ENABLED: 'true',
        BUILD_OUT_DIR: tmpOut,
      };
      delete env.VITE_ADS_ENABLED;
      execFileSync('npx', ['vite', 'build', '--outDir', tmpOut], { cwd: rootDir, env, stdio: 'pipe' });
      execFileSync('node', ['scripts/prerender.mjs'], { cwd: rootDir, env, stdio: 'pipe' });

      const arPrivacyHtml = fs.readFileSync(
        path.join(tmpOutAbs, 'ar/how-we-protect-privacy/index.html'),
        'utf8'
      );
      expect(arPrivacyHtml).toContain('الإعلانات مفعّلة حالياً');
      expect(arPrivacyHtml).not.toContain('الإعلانات غير مفعّلة حالياً، وعند تفعيلها');
    } finally {
      fs.rmSync(tmpOutAbs, { recursive: true, force: true });
    }
  });

  test('و2 + و3: Footer renders build fingerprint; GitHub link requires VITE_GITHUB_URL and has zero open-source claims', async ({
    page,
  }) => {
    // 1. Default build: build date visible, GitHub link hidden across Footer, /verify, /how-we-protect-privacy
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const fp = page.locator('footer').getByTestId('footer-build-fingerprint');
    await expect(fp).toBeVisible();
    await expect(fp).toContainText(/\d{4}-\d{2}-\d{2}/);
    await expect(page.locator('footer').getByTestId('footer-github-link')).toHaveCount(0);

    await page.goto('/verify', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('verify-github-link')).toHaveCount(0);

    await page.goto('/how-we-protect-privacy', { waitUntil: 'domcontentloaded' });
    await expect(page.getByTestId('privacy-trust-github-link')).toHaveCount(0);

    // 2. Custom env build: verify commit SHA + date + VITE_GITHUB_URL without "مفتوح المصدر" / "open source"
    const rootDir = process.cwd();
    const tmpOut = '.tmp-meta-dist';
    const tmpOutAbs = path.resolve(rootDir, tmpOut);
    const repoUrl = 'https://github.com/pdfquick-org/pdfquick-app';

    try {
      const env: NodeJS.ProcessEnv = {
        ...process.env,
        VITE_BUILD_SHA: '9f8e7d6c5b4a321',
        VITE_BUILD_DATE: '2026-12-12',
        VITE_GITHUB_URL: repoUrl,
        BUILD_OUT_DIR: tmpOut,
      };
      execFileSync('npx', ['vite', 'build', '--outDir', tmpOut], { cwd: rootDir, env, stdio: 'pipe' });
      execFileSync('node', ['scripts/prerender.mjs'], { cwd: rootDir, env, stdio: 'pipe' });

      const homeHtml = fs.readFileSync(path.join(tmpOutAbs, 'index.html'), 'utf8');
      expect(homeHtml).toContain('9f8e7d6');
      expect(homeHtml).toContain('2026-12-12');
      expect(homeHtml).toContain(repoUrl);

      const arHomeHtml = fs.readFileSync(path.join(tmpOutAbs, 'ar/index.html'), 'utf8');
      expect(arHomeHtml).toContain(repoUrl);
      expect(arHomeHtml).not.toContain('المصدر المفتوح على GitHub');
      expect(arHomeHtml).not.toContain('مفتوح المصدر على GitHub');

      const verifyHtml = fs.readFileSync(path.join(tmpOutAbs, 'verify/index.html'), 'utf8');
      expect(verifyHtml).toContain(repoUrl);
      expect(verifyHtml).not.toMatch(/open[- ]source on github/i);

      const privacyArchHtml = fs.readFileSync(
        path.join(tmpOutAbs, 'how-we-protect-privacy/index.html'),
        'utf8'
      );
      expect(privacyArchHtml).toContain(repoUrl);
    } finally {
      fs.rmSync(tmpOutAbs, { recursive: true, force: true });
    }
  });

  test('و4: All /compare/* pages (EN + AR) have noindex, hide Last reviewed while TODO exists, and are excluded from Footer, AllTools & sitemap', async ({
    page,
  }) => {
    const slugs = [
      'pdfquick-vs-ilovepdf',
      'pdfquick-vs-smallpdf',
      'pdfquick-vs-pdf24',
    ] as const;

    // 1. Excluded from Footer, AllTools, and sitemap.xml
    const sitemapXml = fs.readFileSync(path.resolve(process.cwd(), 'dist/sitemap.xml'), 'utf8');
    expect(sitemapXml).not.toContain('/compare/pdfquick-vs-');

    for (const checkRoute of ['/', '/ar', '/tools', '/ar/tools']) {
      await page.goto(checkRoute, { waitUntil: 'domcontentloaded' });
      const compareLinksCount = await page.locator('a[href*="/compare/pdfquick-vs-"]').count();
      expect(compareLinksCount, `Unexpected /compare/* link on ${checkRoute}`).toBe(0);
    }

    // 2. Directly navigable /compare/* pages carry noindex, nofollow & omit Last reviewed while TODO exists
    for (const slug of slugs) {
      for (const isAr of [false, true]) {
        const route = isAr ? `/ar/compare/${slug}` : `/compare/${slug}`;
        const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
        expect(res?.status()).toBe(200);
        await expect(page.locator('h1')).toHaveCount(1);

        const robotsContent = await page
          .locator('meta[name="robots"]')
          .getAttribute('content');
        expect(robotsContent?.toLowerCase()).toContain('noindex');

        await expect(page.getByTestId('compare-last-reviewed')).toHaveCount(0);

        const mainText = await page.locator('main').innerText();
        expect(mainText).toContain('TODO');
        expect(mainText).not.toContain('آخر مراجعة');
        expect(mainText.toLowerCase()).not.toContain('last reviewed');

        if (isAr) {
          expect(mainText).toContain('تحقق من الموقع الرسمي للمنافس');
          expect(mainText).toContain('الرفع للسيرفر');
          expect(mainText).toContain('الحدود المجانية');
          expect(mainText).toContain('الأدوات');
          expect(mainText).toContain('العمل أوفلاين');
        } else {
          expect(mainText.toLowerCase()).toContain("verify on the competitor's official website");
          expect(mainText).toContain('Server Upload Model');
          expect(mainText).toContain('Free Limits');
          expect(mainText).toContain('Tools');
          expect(mainText).toContain('Offline Support');
        }
      }
    }
  });

  test('و5: Unified US bank guide shows top non-affiliation disclaimer and all 5 banks; all 10 legacy bank URLs return HTTP 301 with zero internal legacy links', async ({
    page,
    request,
  }) => {
    // 1. Unified pages (EN + AR)
    for (const isAr of [false, true]) {
      const route = isAr ? '/ar/banking/us-banks' : '/banking/us-banks';
      const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(res?.status()).toBe(200);

      const disclaimer = page.getByTestId('us-banks-disclaimer');
      await expect(disclaimer).toBeVisible();
      const disclaimerText = await disclaimer.innerText();
      if (isAr) {
        expect(disclaimerText).toContain('غير تابع لأي بنك، دليل مستقل');
      } else {
        expect(disclaimerText).toContain('Not affiliated with any bank — Independent Guide');
      }

      for (const slug of LEGACY_BANK_SLUGS) {
        await expect(page.getByTestId(`bank-section-${slug}`)).toBeVisible();
      }

      const bodyText = await page.locator('main').innerText();
      expect(bodyText).not.toContain('التحويلات غير المطلوبة');
      expect(bodyText).not.toContain('non-reimbursable line items');
    }

    // 2. Verify zero internal links point to legacy /banking/us-banks/<slug> URLs across key pages
    for (const route of ['/', '/ar', '/tools', '/ar/tools', '/banking-finance', '/ar/banking-finance', '/banking/us-banks', '/ar/banking/us-banks']) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const legacyLinks = await page.evaluate(() =>
        Array.from(document.querySelectorAll('a[href]'))
          .map((a) => a.getAttribute('href') || '')
          .filter((href) => /\/banking\/us-banks\/[^#?/]+/i.test(href))
      );
      expect(legacyLinks, `Legacy bank links found on ${route}`).toEqual([]);
    }

    // 3. Verify vercel.json contains explicit 301 rules AND Vite preview server returns HTTP 301
    const vercelConfig = JSON.parse(
      fs.readFileSync(path.resolve(process.cwd(), 'vercel.json'), 'utf8')
    );

    for (const slug of LEGACY_BANK_SLUGS) {
      for (const isAr of [false, true]) {
        const legacyPath = isAr ? `/ar/banking/us-banks/${slug}` : `/banking/us-banks/${slug}`;
        const expectedDest = isAr ? '/ar/banking/us-banks' : '/banking/us-banks';

        const rule = vercelConfig.redirects.find((r: { source: string }) => r.source === legacyPath);
        expect(rule, `vercel.json redirect missing for ${legacyPath}`).toBeDefined();
        expect(rule.destination).toBe(expectedDest);
        expect(rule.statusCode).toBe(301);

        const httpRes = await request.get(legacyPath, { maxRedirects: 0 });
        expect(httpRes.status(), `HTTP status for ${legacyPath}`).toBe(301);
        expect(httpRes.headers()['location']).toBe(expectedDest);
      }
    }
  });

  test('و6: Redact page clearly explains that only marked pages are flattened in Targeted Mode', async ({
    page,
  }) => {
    await page.goto('/redact-pdf', { waitUntil: 'domcontentloaded' });
    const h1Text = await page.locator('h1').innerText();
    expect(h1Text).toContain('Permanently Redact Sensitive PDF Content');
    const pageText = await page.locator('main').innerText();
    expect(pageText).toContain('Why Redacted Pages Are Flattened to Images');

    await page.goto('/ar/redact-pdf', { waitUntil: 'domcontentloaded' });
    const arH1 = await page.locator('h1').innerText();
    expect(arH1).toContain('حجب محتوى PDF الحساس نهائياً');

    // Verify targeted rasterization on a real 2-page PDF: page 1 marked -> image, page 2 untouched -> vector
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    const p1 = doc.addPage([500, 700]);
    p1.drawText('SECRET_ACCOUNT_9988', { x: 60, y: 600, size: 18, font });
    const p2 = doc.addPage([500, 700]);
    p2.drawText('UNTOUCHED_VECTOR_PAGE_TWO', { x: 60, y: 600, size: 16, font });
    const bytes = await doc.save();

    await page.goto('/redact-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'two-page-statement.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from(bytes),
    });

    const canvas = page.locator('canvas').first();
    await expect
      .poll(async () => canvas.evaluate((c: HTMLCanvasElement) => c.width > 100 && c.height > 100))
      .toBe(true);

    const searchInput = page.locator('input[placeholder*="Find & auto-mark"]');
    await expect(searchInput).toBeVisible({ timeout: 20_000 });
    await searchInput.fill('SECRET_ACCOUNT_9988');
    await page.getByRole('button', { name: 'Auto-Mark Text Matches' }).click();
    await expect(page.getByText(/Marked 1 matching region/i)).toBeVisible();

    await page.getByRole('button', { name: 'Apply True Redaction & Scrub Metadata' }).click();
    await expect(page.getByText('Post-Export Automated Security Verification')).toBeVisible({
      timeout: 60_000,
    });

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download Sanitized PDF' }).click();
    const download = await downloadPromise;
    const outBytes = await readDownloadBuffer(download);
    const extracted = await runPdftotext(outBytes);
    expect(extracted).not.toContain('SECRET_ACCOUNT_9988');
    expect(extracted).toContain('UNTOUCHED_VECTOR_PAGE_TWO');
  });
});
