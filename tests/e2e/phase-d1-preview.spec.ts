import { test, expect } from '@playwright/test';
import { createTextPdfBuffer } from './helpers/pdfFixtures';

test.describe('Phase D1 (د1): Live Pre-Apply Canvas Preview for Watermark & Page Numbers', () => {
  test('Watermark PDF updates live Canvas preview immediately across EN & AR before applying', async ({
    page,
  }) => {
    const pdfBuf = await createTextPdfBuffer('WATERMARK_PREVIEW_DOC', 3);

    await page.goto('/watermark-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'watermark-preview.pdf',
      mimeType: 'application/pdf',
      buffer: pdfBuf,
    });

    const previewSection = page.getByTestId('live-watermark-preview');
    const canvas = previewSection.getByTestId('live-preview-canvas');
    await expect(previewSection).toBeVisible();
    await expect(canvas).toBeVisible();
    await expect
      .poll(async () => canvas.evaluate((el: HTMLCanvasElement) => el.width))
      .toBeGreaterThan(200);

    // Wait briefly so initial PDF.js base page bitmap finishes drawing
    await page.waitForTimeout(400);
    const snapshotBefore = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());

    // Change text + ink color + layout style and verify canvas repaints
    await page.locator('#watermarkTextInput').fill('TOP SECRET 2026');
    await page.locator('#watermarkColor').selectOption('red');
    await page.locator('#watermarkPosition').selectOption('tiled');
    await expect(previewSection.getByTestId('live-preview-stamp-text')).toHaveText('TOP SECRET 2026');

    const snapshotAfter = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
    expect(snapshotAfter).not.toBe(snapshotBefore);

    // Restrict range to page 1 and navigate to page 2 -> badge notifies page is outside target range
    await page.getByRole('button', { name: 'Specific Page Range' }).click();
    await page.locator('#watermarkPageRange').fill('1');
    await previewSection.getByRole('button', { name: 'Next preview page' }).click();
    await expect(previewSection.getByTestId('live-preview-stamp-text')).toContainText(
      /Page 2 outside selected range/i
    );

    // Verify zero inline style= attributes inside the preview component
    const inlineStylesCount = await previewSection.evaluate(
      (el) => el.querySelectorAll('[style]').length
    );
    expect(inlineStylesCount).toBe(0);

    // Arabic RTL verification
    await page.goto('/ar/watermark-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'ar-watermark-preview.pdf',
      mimeType: 'application/pdf',
      buffer: pdfBuf,
    });
    const arPreview = page.getByTestId('live-watermark-preview');
    await expect(arPreview).toBeVisible();
    await page.locator('#watermarkTextInput').fill('نسخة سرية');
    await expect(arPreview.getByTestId('live-preview-stamp-text')).toHaveText('نسخة سرية');
  });

  test('Add Page Numbers updates live Canvas preview immediately including skip-cover and RTL Arabic format', async ({
    page,
  }) => {
    const pdfBuf = await createTextPdfBuffer('PAGE_NUMBERS_PREVIEW_DOC', 3);

    await page.goto('/add-page-numbers', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'numbers-preview.pdf',
      mimeType: 'application/pdf',
      buffer: pdfBuf,
    });

    const previewSection = page.getByTestId('live-page-numbers-preview');
    const canvas = previewSection.getByTestId('live-preview-canvas');
    await expect(previewSection).toBeVisible();
    await expect(canvas).toBeVisible();
    await expect
      .poll(async () => canvas.evaluate((el: HTMLCanvasElement) => el.width))
      .toBeGreaterThan(200);

    await page.waitForTimeout(400);
    await expect(previewSection.getByTestId('live-preview-stamp-text')).toHaveText('Page 1 of 3');
    const snapshotInitial = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());

    // Change format, starting number, and position -> label and canvas pixels update
    await page.locator('#numberFormat').selectOption('page_n');
    await page.locator('#startNumberInput').fill('10');
    await page.locator('#numberPosition').selectOption('top-right');
    await expect(previewSection.getByTestId('live-preview-stamp-text')).toHaveText('Page 10');

    const snapshotUpdated = await canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL());
    expect(snapshotUpdated).not.toBe(snapshotInitial);

    // Enable skip cover page -> page 1 shows skipped notice, page 2 starts at Page 10
    await page.getByLabel(/Skip cover page/i).click();
    await expect(previewSection.getByTestId('live-preview-stamp-text')).toContainText(
      /Cover page skipped/i
    );
    await previewSection.getByRole('button', { name: 'Next preview page' }).click();
    await expect(previewSection.getByTestId('live-preview-stamp-text')).toHaveText('Page 10');

    const inlineStylesCount = await previewSection.evaluate(
      (el) => el.querySelectorAll('[style]').length
    );
    expect(inlineStylesCount).toBe(0);

    // Arabic RTL verification
    await page.goto('/ar/add-page-numbers', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'ar-numbers-preview.pdf',
      mimeType: 'application/pdf',
      buffer: pdfBuf,
    });
    const arPreview = page.getByTestId('live-page-numbers-preview');
    await expect(arPreview.getByTestId('live-preview-stamp-text')).toHaveText('الصفحة 1 من 3');
  });
});
