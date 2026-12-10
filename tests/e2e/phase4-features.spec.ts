import { test, expect } from '@playwright/test';
import { PDFDocument, PDFName } from 'pdf-lib';
import {
  createSensitiveRedactionPdfBuffer,
  createTextPdfBuffer,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

function pageHasEmbeddedImageXObject(doc: PDFDocument, pageIndex: number): boolean {
  const page = doc.getPages()[pageIndex];
  const resources = page.node.Resources();
  const xObjDict = resources?.lookup(PDFName.of('XObject'));
  if (!xObjDict || typeof (xObjDict as any).keys !== 'function') return false;
  for (const key of (xObjDict as any).keys()) {
    const entry = (xObjDict as any).lookup(key);
    const subtype = entry?.dict?.lookup?.(PDFName.of('Subtype'));
    if (subtype === PDFName.of('Image')) {
      return true;
    }
  }
  return false;
}

test.describe('Phase 4 Deliverables: Protect Hygiene, Sign Mobile/Arabic, Redact Quality/DPI, Dark Mode', () => {
  test('Item 2 (Protect PDF): keeps password out of storage/URL, clears inputs after processing, and shows advisory permissions warning', async ({
    page,
  }) => {
    const plainPdf = await createTextPdfBuffer('PHASE4_PROTECT_HYGIENE', 1);
    const secretSentinel = 'SecretPhase4!Pass#99';
    const ownerSentinel = 'OwnerPhase4!Secret#77';

    // Check Arabic route advisory wording first
    await page.goto('/ar/protect-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'ar-doc.pdf',
      mimeType: 'application/pdf',
      buffer: plainPdf,
    });
    await expect(page.locator('[data-advisory-permissions-warning="true"]')).toContainText(
      'الصلاحيات استشارية'
    );

    // Run full encryption flow on EN route and verify scrubbing
    await page.goto('/protect-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'en-hygiene.pdf',
      mimeType: 'application/pdf',
      buffer: plainPdf,
    });

    await expect(page.locator('[data-advisory-permissions-warning="true"]')).toContainText(
      /Permissions are advisory/i
    );

    await page.locator('#protectUserPassword').fill(secretSentinel);
    await page.locator('#protectConfirmPassword').fill(secretSentinel);
    await page.locator('#protectOwnerPassword').fill(ownerSentinel);

    await page.locator('#protectPdfSubmitBtn').click();

    const downloadBtn = page.getByRole('button', { name: 'Download PDF File' });
    await expect(downloadBtn).toBeVisible({ timeout: 30_000 });

    // Confirm passwords were never stored in localStorage, sessionStorage, cookies, or URL
    const leakageReport = await page.evaluate(
      ({ userSec, ownerSec }) => {
        const ls = JSON.stringify(localStorage);
        const ss = JSON.stringify(sessionStorage);
        const href = window.location.href;
        const cookies = document.cookie;
        return {
          inLocalStorage: ls.includes(userSec) || ls.includes(ownerSec),
          inSessionStorage: ss.includes(userSec) || ss.includes(ownerSec),
          inUrl: href.includes(userSec) || href.includes(ownerSec),
          inCookies: cookies.includes(userSec) || cookies.includes(ownerSec),
        };
      },
      { userSec: secretSentinel, ownerSec: ownerSentinel }
    );
    expect(leakageReport).toEqual({
      inLocalStorage: false,
      inSessionStorage: false,
      inUrl: false,
      inCookies: false,
    });

    // Reset back to form and ensure DOM input values were scrubbed empty
    await page.getByRole('button', { name: /Process another file/i }).click();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'en-hygiene-2.pdf',
      mimeType: 'application/pdf',
      buffer: plainPdf,
    });
    expect(await page.locator('#protectUserPassword').inputValue()).toBe('');
    expect(await page.locator('#protectConfirmPassword').inputValue()).toBe('');
    expect(await page.locator('#protectOwnerPassword').inputValue()).toBe('');
  });

  test('Item 3 (Sign PDF): shows visual signature notice, fixes mobile touch-action, and exports typed Arabic name', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const page = await context.newPage();

    try {
      const samplePdf = await createTextPdfBuffer('SIGN_AR_MOBILE_TEST', 1);

      await page.goto('/ar/sign-pdf', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

      await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
      await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
        name: 'arabic-contract.pdf',
        mimeType: 'application/pdf',
        buffer: samplePdf,
      });

      // Visual image-only notice on Arabic Sign page
      await expect(page.locator('[data-visual-signature-notice="true"]')).toContainText(
        'توقيع صورة وليس توقيعاً رقمياً معتمداً'
      );

      // Draw pad must enforce touch-action: none and user-select: none on mobile
      const drawPad = page.locator('[data-sign-pad="true"]');
      await expect(drawPad).toBeVisible({ timeout: 15_000 });
      const drawPadTouchAction = await drawPad.evaluate((el) => getComputedStyle(el).touchAction);
      expect(drawPadTouchAction).toBe('none');

      // Overlay starts in Place/Drag mode (touch-action: none) and toggles cleanly to Scroll mode (pan-x pan-y)
      const overlay = page.locator('[data-sign-overlay="true"]');
      await expect(overlay).toBeVisible();
      expect(await overlay.evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');

      await page.locator('[data-sign-touch-mode="scroll"]').click();
      const scrollTouchAction = await overlay.evaluate((el) => getComputedStyle(el).touchAction);
      expect(scrollTouchAction).toContain('pan-x');
      expect(scrollTouchAction).toContain('pan-y');

      await page.locator('[data-sign-touch-mode="place"]').click();
      expect(await overlay.evaluate((el) => getComputedStyle(el).touchAction)).toBe('none');

      // Switch to Type tab and enter an Arabic signature name
      await page.getByRole('tab', { name: 'كتابة' }).click();
      const typedInput = page.locator('#signTypedText');
      await expect(typedInput).toHaveAttribute('dir', 'auto');
      await typedInput.fill('سارة المنصور');

      // Wait for typed preview image to decode and verify non-empty rendered ink pixels
      const previewImg = page.locator('img[alt="معاينة التوقيع"]');
      await expect(previewImg).toBeVisible({ timeout: 10_000 });
      const inkPixelStats = await previewImg.evaluate(async (img: HTMLImageElement) => {
        if (!img.complete) {
          await new Promise<void>((res) => {
            img.onload = () => res();
          });
        }
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d')!;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, c.width, c.height).data;
        let opaqueCount = 0;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] > 20) opaqueCount += 1;
        }
        return { width: c.width, height: c.height, opaqueCount };
      });
      expect(inkPixelStats.width).toBeGreaterThan(100);
      expect(inkPixelStats.opaqueCount).toBeGreaterThan(80);

      // Place centered on current page & download PDF
      await page.getByRole('button', { name: 'إدراج في الصفحة' }).click();
      await expect(page.getByText('ص.1 (1)')).toBeVisible();

      await page.locator('#signSavePdfBtn').click();
      const dlBtn = page.getByRole('button', { name: 'تحميل ملف PDF' });
      await expect(dlBtn).toBeVisible({ timeout: 25_000 });

      const dlPromise = page.waitForEvent('download');
      await dlBtn.click();
      const outBytes = await readDownloadBuffer(await dlPromise);
      const outDoc = await PDFDocument.load(outBytes);
      expect(pageHasEmbeddedImageXObject(outDoc, 0)).toBe(true);
    } finally {
      await context.close();
    }
  });

  test('Item 4 (Redact PDF): shows flattened-to-images rename & impact notice and adjusts output size by Quality/DPI', async ({
    page,
  }) => {
    test.setTimeout(90_000);
    const sensitivePdf = await createSensitiveRedactionPdfBuffer();

    // Verify Arabic route title + notice + DPI selector
    await page.goto('/ar/redact-pdf', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('h1')).toContainText('الطمس الآمن لملفات PDF (يتم تسطيح الصفحات إلى صور)');
    await expect(page.locator('[data-flatten-impact-notice="true"]')).toContainText(
      'يتم تسطيح الصفحات إلى صور'
    );

    // Verify EN route rename, impact notice & test Compact (108 DPI) vs High (216 DPI) output
    const runWithPreset = async (preset: 'compact' | 'high'): Promise<Buffer> => {
      await page.goto('/redact-pdf', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('h1')).toContainText(
        'Secure Redaction (pages are flattened to images)'
      );
      await expect(page.locator('[data-flatten-impact-notice="true"]')).toContainText(
        /no longer selectable or searchable/i
      );

      await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
        name: `sensitive-${preset}.pdf`,
        mimeType: 'application/pdf',
        buffer: sensitivePdf,
      });

      const searchInput = page.locator('input[placeholder*="Find & auto-mark"]');
      await searchInput.fill('123-45-6789');
      await page.getByRole('button', { name: 'Auto-Mark Text Matches' }).click();
      await expect(page.getByText(/Marked 1 matching region/i)).toBeVisible();

      await page.locator('[data-testid="redact-dpi-selector"]').waitFor();
      await page.locator(`[data-dpi-option="${preset}"]`).click();

      await page.getByRole('button', { name: 'Apply True Redaction & Scrub Metadata' }).click();
      await expect(page.getByText('Post-Export Automated Security Verification')).toBeVisible({
        timeout: 60_000,
      });
      await expect(page.getByText('0 extractable')).toBeVisible();

      const dlPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download Sanitized PDF' }).click();
      return readDownloadBuffer(await dlPromise);
    };

    const compactBytes = await runWithPreset('compact');
    const highBytes = await runWithPreset('high');

    // High DPI (216 DPI) flattened page must carry meaningfully higher pixel bytes than Compact (108 DPI)
    expect(highBytes.byteLength).toBeGreaterThan(compactBytes.byteLength);

    // Destructive guarantee holds across both DPI presets
    for (const outBytes of [compactBytes, highBytes]) {
      const txt = await runPdftotext(outBytes);
      expect(txt).not.toContain('123-45-6789');
      expect(txt).not.toContain('CONFIDENTIAL FINANCIAL STATEMENT');
    }
  });

  test('Item 5 (Dark Mode): respects prefers-color-scheme, toggles via CSS variables, persists across routes, with 0 CSP/hydration errors', async ({
    browser,
  }) => {
    const context = await browser.newContext({ colorScheme: 'dark' });
    const page = await context.newPage();
    const pageErrors: string[] = [];
    page.on('pageerror', (err) => pageErrors.push(err.message));

    try {
      await page.goto('/', { waitUntil: 'domcontentloaded' });

      // Respects prefers-color-scheme: dark automatically
      await expect(page.locator('html')).toHaveClass(/dark/);
      const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      expect(darkBg).toBe('rgb(11, 18, 32)');

      // Toggle back to Light Mode via Header button (wait for 160ms CSS transition)
      const toggle = page.getByTestId('theme-toggle');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await toggle.click();
      await expect(page.locator('html')).not.toHaveClass(/dark/);
      await expect(toggle).toHaveAttribute('aria-pressed', 'false');
      await expect
        .poll(() => page.evaluate(() => getComputedStyle(document.body).backgroundColor))
        .toBe('rgb(255, 255, 255)');

      // Toggle back to Dark Mode and confirm persistence across reload & /ar route
      await toggle.click();
      await expect(page.locator('html')).toHaveClass(/dark/);
      expect(await page.evaluate(() => localStorage.getItem('pdfquick_theme_v1'))).toBe('dark');

      await page.goto('/ar/sign-pdf', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveClass(/dark/);
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe(
        'rgb(11, 18, 32)'
      );

      expect(pageErrors).toEqual([]);
      expect(await page.locator('main [style]').count()).toBe(0);
    } finally {
      await context.close();
    }
  });
});
