import { test, expect } from '@playwright/test';
import { PDFDocument, PDFName } from 'pdf-lib';
import { createTextPdfBuffer, readDownloadBuffer } from './helpers/pdfFixtures';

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

test.describe('Phase 3 (Item 3): Sign PDF with Draw/Type/Upload, Drag & Drop Page Placement, and Web Worker', () => {
  test('supports canvas draw, typed signature, image upload, dragging onto page 2, and embeds signature via Web Worker', async ({
    page,
  }) => {
    test.setTimeout(60_000);
    await page.addInitScript(() => {
      (window as any).__workerCreations = 0;
      const OrigWorker = window.Worker;
      window.Worker = class TrackedWorker extends OrigWorker {
        constructor(url: string | URL, options?: WorkerOptions) {
          (window as any).__workerCreations += 1;
          super(url, options);
        }
      };
    });

    const inputPdf = await createTextPdfBuffer('SIGN_CONTRACT_PAGE', 2);

    await page.goto('/sign-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });

    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'contract-2pages.pdf',
      mimeType: 'application/pdf',
      buffer: inputPdf,
    });

    // Wait for page preview canvas render
    const pageCanvas = page.locator('[data-sign-page-canvas="true"]');
    await expect(pageCanvas).toBeVisible({ timeout: 15_000 });
    await expect
      .poll(async () => pageCanvas.evaluate((el: HTMLCanvasElement) => el.width))
      .toBeGreaterThan(100);

    // 1) Draw mode: stroke signature on Canvas pad
    const drawPad = page.locator('[data-sign-pad="true"]');
    await expect(drawPad).toBeVisible();
    await drawPad.scrollIntoViewIfNeeded();
    const padBox = await drawPad.boundingBox();
    expect(padBox).not.toBeNull();
    await page.mouse.move(padBox!.x + 40, padBox!.y + 70);
    await page.mouse.down();
    await page.mouse.move(padBox!.x + 140, padBox!.y + 45, { steps: 6 });
    await page.mouse.move(padBox!.x + 220, padBox!.y + 85, { steps: 6 });
    await page.mouse.up();

    // Preview of active drawn signature renders
    await expect(page.locator('img[alt="Signature preview"]')).toBeVisible({ timeout: 5_000 });

    // 2) Type mode: verify typed signature also produces active PNG preview
    await page.getByRole('tab', { name: 'Type' }).click();
    await page.locator('#signTypedText').fill('Jordan Taylor');
    await expect(page.locator('img[alt="Signature preview"]')).toBeVisible({ timeout: 5_000 });

    // 3) Upload mode: verify PNG/SVG-less canvas PNG signature upload works cleanly
    const pngSignatureBase64 = await page.evaluate(() => {
      const c = document.createElement('canvas');
      c.width = 220;
      c.height = 80;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#0F172A';
      ctx.font = 'italic bold 36px Georgia';
      ctx.fillText('Uploaded Sig', 16, 52);
      return c.toDataURL('image/png').split(',')[1];
    });
    await page.getByRole('tab', { name: 'Upload' }).click();
    await page.locator('#signImageUploadInput').setInputFiles({
      name: 'signature-stamp.png',
      mimeType: 'image/png',
      buffer: Buffer.from(pngSignatureBase64, 'base64'),
    });
    await expect(page.locator('img[alt="Signature preview"]')).toBeVisible({ timeout: 5_000 });

    // 4) Switch to Page 2 and click + drag on overlay canvas to place & reposition signature
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('Page 2 of 2')).toBeVisible();

    const overlay = page.locator('[data-sign-overlay="true"]');
    await overlay.scrollIntoViewIfNeeded();
    const box = await overlay.boundingBox();
    expect(box).not.toBeNull();

    const startX = box!.x + box!.width * 0.55;
    const startY = box!.y + box!.height * 0.7;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(box!.x + box!.width * 0.65, box!.y + box!.height * 0.78, { steps: 6 });
    await page.mouse.up();

    await expect(page.getByText('P.2 (1)')).toBeVisible();

    // 5) Save PDF inside Web Worker
    await page.locator('#signSavePdfBtn').click();

    const downloadBtn = page.getByRole('button', { name: 'Download PDF File' });
    await expect(downloadBtn).toBeVisible({ timeout: 25_000 });

    const dlPromise = page.waitForEvent('download');
    await downloadBtn.click();
    const outBytes = await readDownloadBuffer(await dlPromise);

    // Verify Web Worker was created
    const workerCount = await page.evaluate(() => (window as any).__workerCreations);
    expect(workerCount).toBeGreaterThanOrEqual(1);

    // Verify output PDF structure: Page 1 has NO signature image; Page 2 HAS embedded Image XObject
    const outDoc = await PDFDocument.load(outBytes);
    expect(outDoc.getPageCount()).toBe(2);
    expect(pageHasEmbeddedImageXObject(outDoc, 0)).toBe(false);
    expect(pageHasEmbeddedImageXObject(outDoc, 1)).toBe(true);
  });

  test('Arabic /ar/sign-pdf renders RTL workspace cleanly with zero inline style violations', async ({
    page,
  }) => {
    await page.goto('/ar/sign-pdf', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText('توقيع');

    const inlineStylesCount = await page.locator('main [style]').count();
    expect(inlineStylesCount).toBe(0);
  });
});
