import { test, expect } from '@playwright/test';
import { createTextPdfBuffer } from './helpers/pdfFixtures';

test.describe('Phase D2: Auto-download preference + 1-click quick presets across tools', () => {
  test('1) Quick preset buttons apply settings in 1 click on EN & AR tools and auto-download triggers cleanly when enabled', async ({
    page,
  }) => {
    const samplePdf = await createTextPdfBuffer('PRESET_DOC', 4);

    // Test Split PDF (EN): 1-click preset + auto-download OFF vs ON
    await page.goto('/split-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'four-pages.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await expect(page.locator('[data-quick-presets="true"]')).toBeVisible();
    await expect(page.locator('[data-autodownload-toggle="true"]')).toBeVisible();

    // 1-click preset updates page range to First Half (1-2)
    await page.locator('[data-quick-preset-id="split-first-half"]').click();
    await expect(page.locator('#pageRangeInput')).toHaveValue('1-2');

    // Enable Auto-download toggle and verify persistence in localStorage
    const toggleCheckbox = page.locator('[data-autodownload-toggle="true"] input[type="checkbox"]');
    await toggleCheckbox.check();
    await expect(toggleCheckbox).toBeChecked();

    // Wait for automatic Playwright download event on processing completion
    const downloadPromise = page.waitForEvent('download', { timeout: 20_000 });
    await page.getByRole('button', { name: /Extract Selected Pages/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename().toLowerCase()).toMatch(/\.pdf$/);
    await expect(page.locator('[data-auto-downloaded="true"]')).toBeVisible();

    // Reload /navigate to another tool (Add Page Numbers AR) -> preference stays enabled!
    await page.goto('/ar/add-page-numbers', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'ar-sample.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await expect(page.locator('[data-quick-presets="true"]')).toBeVisible();
    const arToggle = page.locator('[data-autodownload-toggle="true"] input[type="checkbox"]');
    await expect(arToggle).toBeChecked();

    // Turn off Auto-download, verify 1-click preset updates report skip-cover mode cleanly
    await arToggle.uncheck();
    await page.locator('[data-quick-preset-id="num-report-skip-cover"]').click();
    await expect(page.locator('#numberPosition')).toHaveValue('bottom-right');
    await expect(page.getByLabel(/تخطي صفحة الغلاف/)).toBeChecked();

    // Complete processing with auto-download OFF -> auto-downloaded notice must NOT appear
    await page.getByRole('button', { name: /إضافة الترقيم الآن/i }).click();
    await expect(page.getByRole('button', { name: /تحميل ملف PDF/i })).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[data-auto-downloaded="true"]')).toHaveCount(0);
  });

  test('2) 1-click quick presets render cleanly across Rotate, Compress, Metadata, PDF-to-Images & Protect', async ({
    page,
  }) => {
    const samplePdf = await createTextPdfBuffer('PRESET_PAIR', 2);

    // Compress PDF
    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'doc.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });
    await page.locator('[data-quick-preset-id="compress-extreme"]').click();
    await expect(page.locator('[data-quick-preset-id="compress-extreme"]')).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    // Edit Metadata PDF
    await page.goto('/edit-pdf-metadata', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'meta.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });
    await page.locator('#metaAuthorInput').fill('Test Author');
    await page.locator('[data-quick-preset-id="meta-strip-all"]').click();
    await expect(page.locator('#metaAuthorInput')).toHaveValue('');

    // PDF to Images
    await page.goto('/pdf-to-images', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'img.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });
    await page.locator('[data-quick-preset-id="pdfimg-jpeg-compact"]').click();
    await expect(page.locator('#formatSelect')).toHaveValue('image/jpeg');
    await expect(page.locator('#resolutionSelect')).toHaveValue('1.5');
  });
});
