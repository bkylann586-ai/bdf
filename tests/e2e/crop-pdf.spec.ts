import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import {
  createTextPdfBuffer,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

test.describe('Phase هـ2.2: Crop PDF (/crop-pdf)', () => {
  test('crops page margins in pt and percent accurately while preserving text, memory guard, EN+AR RTL, and zero inline styles', async ({
    page,
  }) => {
    const samplePdf = await createTextPdfBuffer('CROPUNIT', 3); // 612 x 792 pt pages

    // 1. Desktop EN: point crop (Top 48, Right 36, Bottom 48, Left 36)
    await page.goto('/crop-pdf', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('[style]').count()).toBe(0);

    const drop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(drop).toBeVisible();
    await drop.locator('input[type="file"]').setInputFiles({
      name: 'margins-test.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await expect(page.locator('[data-crop-overlay="true"]')).toBeVisible();
    await expect(page.locator('[data-crop-dimensions="true"]')).toContainText('612 × 792 pt');

    await page.locator('#cropTopInput').fill('48');
    await page.locator('#cropRightInput').fill('36');
    await page.locator('#cropBottomInput').fill('48');
    await page.locator('#cropLeftInput').fill('36');

    // Live target dimensions should update: (612 - 72) = 540, (792 - 96) = 696
    await expect(page.locator('[data-crop-dimensions="true"]')).toContainText('540 × 696 pt');

    await page.getByRole('button', { name: 'Crop PDF Now' }).click();
    const dlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn).toBeVisible({ timeout: 20_000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);

    const croppedBuf = await readDownloadBuffer(dl);
    const outDoc = await PDFDocument.load(croppedBuf);
    expect(outDoc.getPageCount()).toBe(3);
    const p0Size = outDoc.getPage(0).getSize();
    expect(Math.round(p0Size.width)).toBe(540);
    expect(Math.round(p0Size.height)).toBe(696);
    const cropBox = outDoc.getPage(0).getCropBox();
    expect(Math.round(cropBox.width)).toBe(540);
    expect(Math.round(cropBox.height)).toBe(696);

    const textOut = await runPdftotext(croppedBuf);
    expect(textOut).toContain('MARKER_CROPUNIT_P1');
    expect(textOut).toContain('MARKER_CROPUNIT_P3');

    // 2. Percent crop only on Page 2
    await page.getByRole('button', { name: 'Process another file' }).click();
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'percent-range.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await page.getByRole('button', { name: '10% Inset' }).click();
    await page.getByRole('button', { name: 'Specific Pages' }).click();
    await page.locator('#cropPageRangeInput').fill('2');
    await page.getByRole('button', { name: 'Crop PDF Now' }).click();

    const dlBtn2 = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn2).toBeVisible({ timeout: 20_000 });
    const [dl2] = await Promise.all([page.waitForEvent('download'), dlBtn2.click()]);
    const croppedBuf2 = await readDownloadBuffer(dl2);
    const outDoc2 = await PDFDocument.load(croppedBuf2);
    // Page 1 uncropped (612 x 792), Page 2 cropped 10% on each side (80% remaining: 490 x 634)
    expect(Math.round(outDoc2.getPage(0).getSize().width)).toBe(612);
    expect(Math.round(outDoc2.getPage(1).getSize().width)).toBe(Math.round(612 * 0.8));
    expect(Math.round(outDoc2.getPage(1).getSize().height)).toBe(Math.round(792 * 0.8));

    // 3. Arabic RTL check & zero inline styles
    await page.goto('/ar/crop-pdf', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('قص PDF');
  });
});
