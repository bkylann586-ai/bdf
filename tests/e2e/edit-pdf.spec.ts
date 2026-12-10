import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readDownloadBuffer, runPdftotext } from './helpers/pdfFixtures';

test.describe('Phase هـ2.8: Edit PDF Overlay Studio (/edit-pdf)', () => {
  test('displays honest overlay warning, adds text, highlight, shape, and freehand stroke layers via Web Worker in EN and Arabic RTL', async ({
    page,
  }) => {
    // 1. Visit /edit-pdf, confirm CSP zero inline styles, hydration, and honest warning
    await page.goto('/edit-pdf', { waitUntil: 'load' });
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.locator('[data-hydrated="true"]').first()).toBeVisible();
    await expect(page.getByTestId('edit-honest-notice')).toBeVisible();

    // 2. Load 2-page sample PDF and wait for rendered page preview canvas
    await page.getByRole('button', { name: /Load 2-page sample PDF/i }).click();
    const overlayCanvas = page.getByTestId('edit-overlay-canvas');
    await expect(overlayCanvas).toBeVisible();
    await expect(page.getByTestId('edit-page-canvas')).toBeVisible();

    // 3. Add bilingual English Text Box layer
    await page.locator('[data-edit-tool="text"]').click();
    await page.locator('#editTextLayerInput').fill('OVERLAY_NOTE_E2E');
    await page.getByTestId('edit-add-text-btn').click();
    await expect(page.getByTestId('edit-layers-list')).toContainText('OVERLAY_NOTE_E2E');

    // 4. Add translucent Highlight strip
    await page.locator('[data-edit-tool="highlight"]').click();
    await page.getByTestId('edit-quick-highlight-btn').click();

    // 5. Add Rectangle shape on Page 2
    await page.getByRole('button', { name: /Next page/i }).click();
    await expect(page.getByText('Page 2 of 2')).toBeVisible();
    await page.locator('[data-edit-tool="rect"]').click();
    await page.getByTestId('edit-quick-shape-btn').click();

    // 6. Draw a Freehand Ink stroke directly onto Page 2 canvas
    await page.locator('[data-edit-tool="draw"]').click();
    const box = await overlayCanvas.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      await page.mouse.move(box.x + box.width * 0.25, box.y + box.height * 0.65);
      await page.mouse.down();
      await page.mouse.move(box.x + box.width * 0.45, box.y + box.height * 0.72, { steps: 6 });
      await page.mouse.move(box.x + box.width * 0.58, box.y + box.height * 0.68, { steps: 6 });
      await page.mouse.up();
    }
    await expect(page.getByTestId('edit-layers-list')).toContainText('Freehand Stroke');

    // 7. Save & Download Edited PDF via Web Worker
    await page.locator('#editSavePdfBtn').click();
    const dlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn).toBeVisible({ timeout: 30_000 });

    const [enDownload] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);
    expect(enDownload.suggestedFilename()).toContain('_edited.pdf');
    const enPdfBuf = await readDownloadBuffer(enDownload);
    const enDoc = await PDFDocument.load(enPdfBuf);
    expect(enDoc.getPageCount()).toBe(2);
    const enText = await runPdftotext(enPdfBuf);
    expect(enText).toContain('OVERLAY_NOTE_E2E');

    // 8. Verify Arabic RTL /ar/edit-pdf route & Arabic overlay annotation export
    await page.goto('/ar/edit-pdf', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.locator('[data-hydrated="true"]').first()).toBeVisible();
    await expect(page.getByTestId('edit-honest-notice')).toBeVisible();

    await page.getByRole('button', { name: /تحميل مستند عينة من صفحتين/i }).click();
    await expect(page.getByTestId('edit-overlay-canvas')).toBeVisible();

    await page.locator('[data-edit-tool="text"]').click();
    await page.locator('#editTextLayerInput').fill('تعديل تجريبي للمستند');
    await page.getByTestId('edit-add-text-btn').click();
    await expect(page.getByTestId('edit-layers-list')).toContainText('تعديل تجريبي');

    await page.locator('#editSavePdfBtn').click();
    const arDlBtn = page.getByRole('button', { name: /تحميل ملف PDF/i });
    await expect(arDlBtn).toBeVisible({ timeout: 30_000 });

    const [arDownload] = await Promise.all([page.waitForEvent('download'), arDlBtn.click()]);
    const arPdfBuf = await readDownloadBuffer(arDownload);
    const arDoc = await PDFDocument.load(arPdfBuf);
    expect(arDoc.getPageCount()).toBe(2);
    const arText = await runPdftotext(arPdfBuf);
    expect(arText.trim().length).toBeGreaterThan(20);
  });
});
