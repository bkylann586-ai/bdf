import { test, expect } from '@playwright/test';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { readDownloadBuffer } from './helpers/pdfFixtures';

async function createVersionPdf(linesPage1: string[], linesPage2: string[]): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);

  const pages = [linesPage1, linesPage2];
  for (const lines of pages) {
    const page = doc.addPage([612, 792]);
    let y = 720;
    for (const line of lines) {
      page.drawText(line, {
        x: 54,
        y,
        size: 13,
        font,
        color: rgb(0.08, 0.12, 0.2),
      });
      y -= 26;
    }
  }

  return Buffer.from(await doc.save());
}

test.describe('Phase هـ2.5: Compare PDFs (/compare-pdfs)', () => {
  test('compares two PDF revisions line-by-line and visually on Canvas in Worker, exports report, and works in Arabic RTL', async ({
    page,
  }) => {
    const v1Buf = await createVersionPdf(
      ['MASTER SERVICES AGREEMENT', 'Term: 12 months', 'Fee: $1,200 per quarter'],
      ['EXHIBIT A - STANDARD CLAUSES', 'Jurisdiction: Delaware']
    );
    const v2Buf = await createVersionPdf(
      ['MASTER SERVICES AGREEMENT', 'Term: 12 months', 'Fee: $1,450 per quarter', 'Renewal: Auto-renew enabled'],
      ['EXHIBIT A - STANDARD CLAUSES', 'Jurisdiction: Delaware']
    );

    await page.goto('/compare-pdfs', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('[style]').count()).toBe(0);

    const slotADrop = page
      .locator('[data-compare-slot="A"] [data-dropzone="true"][data-hydrated="true"]')
      .first();
    const slotBDrop = page
      .locator('[data-compare-slot="B"] [data-dropzone="true"][data-hydrated="true"]')
      .first();

    await expect(slotADrop).toBeVisible();
    await expect(slotBDrop).toBeVisible();

    await slotADrop.locator('input[type="file"]').setInputFiles({
      name: 'contract-v1.pdf',
      mimeType: 'application/pdf',
      buffer: v1Buf,
    });
    await slotBDrop.locator('input[type="file"]').setInputFiles({
      name: 'contract-v2.pdf',
      mimeType: 'application/pdf',
      buffer: v2Buf,
    });

    await page.getByRole('button', { name: 'Compare PDF Documents' }).click();

    const results = page.getByTestId('compare-results');
    await expect(results).toBeVisible({ timeout: 25_000 });
    expect(await page.locator('[style]').count()).toBe(0);

    // 1 modified page out of 2, +2 added lines, -1 removed line
    await expect(results).toContainText('1 / 2');
    await expect(results).toContainText('+2');
    await expect(results).toContainText('-1');

    const page1Diff = results.locator('[data-compare-page="1"]');
    await expect(page1Diff).toContainText('Modified');
    await expect(page1Diff).toContainText('Fee: $1,200 per quarter');
    await expect(page1Diff).toContainText('Fee: $1,450 per quarter');
    await expect(page1Diff).toContainText('Renewal: Auto-renew enabled');

    await expect(results.locator('[data-compare-page="2"]')).toContainText('Identical');

    // Filter to only modified pages
    await page.getByRole('button', { name: 'Only Modified Pages' }).click();
    await expect(results.locator('[data-compare-page="1"]')).toBeVisible();
    await expect(results.locator('[data-compare-page="2"]')).toHaveCount(0);

    // Switch to Visual Pixel Diff (Canvas) and verify canvases + % difference
    await page.getByRole('button', { name: /Visual Pixel Diff/i }).click();
    const visualPanel = page.getByTestId('visual-diff-panel');
    await expect(visualPanel).toBeVisible();
    await expect(visualPanel).toContainText(/pixel difference/i, { timeout: 20_000 });
    const canvasCount = await visualPanel.locator('canvas').count();
    expect(canvasCount).toBe(3);

    // Download comparison summary (.txt)
    const dlBtn = page.getByRole('button', { name: /Download Comparison Report/i });
    const [download] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);
    const reportBuf = await readDownloadBuffer(download);
    const reportText = reportBuf.toString('utf8');
    expect(reportText).toContain('Document A: contract-v1.pdf (2 pages)');
    expect(reportText).toContain('Document B: contract-v2.pdf (2 pages)');
    expect(reportText).toContain('+ Fee: $1,450 per quarter');
    expect(reportText).toContain('- Fee: $1,200 per quarter');

    // Verify Arabic RTL route with sample pair
    await page.goto('/ar/compare-pdfs', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('مقارنة ملفات PDF');
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').first().waitFor();

    await page.getByRole('button', { name: /تحميل نسختين تجريبيتين/i }).click();
    await page.getByRole('button', { name: /مقارنة ملفات PDF/i }).click();
    await expect(page.getByTestId('compare-results')).toBeVisible({ timeout: 25_000 });
  });
});
