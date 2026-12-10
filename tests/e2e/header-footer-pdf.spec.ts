import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import {
  createTextPdfBuffer,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

test.describe('Phase هـ2.3: Header & Footer (/header-footer-pdf)', () => {
  test('renders live preview, stamps custom tokens and Arabic RTL headers/footers via Web Worker, skips cover page, and keeps zero inline styles', async ({
    page,
  }) => {
    const samplePdf = await createTextPdfBuffer('HFPACKET', 3);

    // 1. Desktop EN with live preview + placeholder tokens + skip cover page
    await page.goto('/header-footer-pdf', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('[style]').count()).toBe(0);

    const drop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(drop).toBeVisible();
    await drop.locator('input[type="file"]').setInputFiles({
      name: 'board-brief.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await expect(page.getByTestId('live-header-footer-preview')).toBeVisible();

    await page.locator('#hfHeaderLeft').fill('EXHIBIT-{page}');
    await page.locator('#hfFooterCenter').fill('FILE:{filename}-TOT:{total}');

    // Check live preview text reflects Page 1 expansion
    await expect(page.getByTestId('live-preview-stamp-text')).toContainText('EXHIBIT-1');
    await expect(page.getByTestId('live-preview-stamp-text')).toContainText('FILE:board-brief-TOT:3');

    // Toggle Skip First Cover Page -> preview page 1 updates to Cover page skipped
    await page.getByLabel(/Skip first cover page/i).check();
    await expect(page.getByTestId('live-preview-stamp-text')).toContainText(/Cover page skipped/i);

    await page.getByRole('button', { name: 'Add Header & Footer Now' }).click();
    const dlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn).toBeVisible({ timeout: 20_000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);

    const outBuf = await readDownloadBuffer(dl);
    const outDoc = await PDFDocument.load(outBuf);
    expect(outDoc.getPageCount()).toBe(3);

    const textOut = await runPdftotext(outBuf);
    // Page 1 was skipped, so EXHIBIT-1 must not be stamped, while EXHIBIT-2 and EXHIBIT-3 must exist
    expect(textOut).not.toContain('EXHIBIT-1');
    expect(textOut).toContain('EXHIBIT-2');
    expect(textOut).toContain('EXHIBIT-3');
    expect(textOut).toContain('FILE:board-brief-TOT:3');

    // 2. Arabic RTL route + Arabic header test
    await page.goto('/ar/header-footer-pdf', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('رأس وتذييل PDF');

    const arDrop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await arDrop.locator('input[type="file"]').setInputFiles({
      name: 'arabic-report.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await page.locator('#hfHeaderRight').fill('تقرير سري {page}');
    await page.getByRole('button', { name: 'إضافة الرأس والتذييل الآن' }).click();
    const arDlBtn = page.getByRole('button', { name: /تحميل ملف PDF/i });
    await expect(arDlBtn).toBeVisible({ timeout: 20_000 });
    const [arDl] = await Promise.all([page.waitForEvent('download'), arDlBtn.click()]);
    const arOutBuf = await readDownloadBuffer(arDl);
    const arDoc = await PDFDocument.load(arOutBuf);
    expect(arDoc.getPageCount()).toBe(3);
    // Custom Unicode font should be embedded when Arabic characters are stamped
    expect(arOutBuf.length).toBeGreaterThan(samplePdf.length);
  });
});
