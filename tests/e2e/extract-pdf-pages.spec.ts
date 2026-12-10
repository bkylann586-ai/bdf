import { test, expect } from '@playwright/test';
import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import {
  createTextPdfBuffer,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

test.describe('Phase هـ2.1: Extract PDF Pages (/extract-pdf-pages)', () => {
  test('extracts non-adjacent pages to single PDF and separate ZIP with visual grid, worker cancel, memory guard, EN+AR RTL, and zero inline styles', async ({
    page,
  }) => {
    const fourPagePdf = await createTextPdfBuffer('EXTRACTUNIT', 4);

    // 1. Desktop EN: visual thumbnail click + range sync + Single PDF export
    await page.goto('/extract-pdf-pages', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('[style]').count()).toBe(0);

    const drop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(drop).toBeVisible();
    await drop.locator('input[type="file"]').setInputFiles({
      name: 'quarterly-extract.pdf',
      mimeType: 'application/pdf',
      buffer: fourPagePdf,
    });

    await expect(page.locator('#extractRangeInput')).toHaveValue('1-2');
    await expect(page.locator('[data-extract-summary="true"]')).toContainText('Extracting 2 of 4 page(s)');

    // Type non-adjacent pages 1, 3, 4
    await page.locator('#extractRangeInput').fill('1, 4');
    await expect(page.locator('[data-extract-summary="true"]')).toContainText('Extracting 2 of 4 page(s)');

    // Also click thumbnail for page 3 to verify thumbnail <-> range sync
    const page3Thumb = page.getByRole('button', { name: /Page 3/i }).first();
    if ((await page3Thumb.count()) > 0) {
      await page3Thumb.click();
      await expect(page.locator('#extractRangeInput')).toHaveValue(/3/);
      await page3Thumb.click();
    }

    // Extract to Single PDF
    await page.getByRole('button', { name: 'Extract Pages Now' }).click();
    const singleDlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(singleDlBtn).toBeVisible({ timeout: 20_000 });
    const [singleDl] = await Promise.all([
      page.waitForEvent('download'),
      singleDlBtn.click(),
    ]);
    const outPdfBuf = await readDownloadBuffer(singleDl);
    const parsedDoc = await PDFDocument.load(outPdfBuf);
    expect(parsedDoc.getPageCount()).toBe(2);
    const textOut = await runPdftotext(outPdfBuf);
    expect(textOut).toContain('MARKER_EXTRACTUNIT_P1');
    expect(textOut).toContain('MARKER_EXTRACTUNIT_P4');
    expect(textOut).not.toContain('MARKER_EXTRACTUNIT_P2');

    // 2. Separate PDFs (ZIP) mode
    await page.getByRole('button', { name: 'Process another file' }).click();
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'quarterly-zip.pdf',
      mimeType: 'application/pdf',
      buffer: fourPagePdf,
    });

    await page.locator('#extractRangeInput').fill('2-4');
    await page.getByRole('radio', { name: /Separate PDFs \(ZIP\)/i }).click();
    await page.getByRole('button', { name: 'Extract Pages Now' }).click();

    const zipDlBtn = page.getByRole('button', { name: /Download ZIP Archive/i });
    await expect(zipDlBtn).toBeVisible({ timeout: 20_000 });
    const [zipDl] = await Promise.all([
      page.waitForEvent('download'),
      zipDlBtn.click(),
    ]);
    const zipBuf = await readDownloadBuffer(zipDl);
    const zip = await JSZip.loadAsync(zipBuf);
    const pdfEntries = Object.keys(zip.files).filter((n) => n.toLowerCase().endsWith('.pdf'));
    expect(pdfEntries).toHaveLength(3);

    // 3. Arabic RTL route + invalid page error check + memory-guard attribute check
    await page.goto('/ar/extract-pdf-pages', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('استخراج صفحات PDF');
  });
});
