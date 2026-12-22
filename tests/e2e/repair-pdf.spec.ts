import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import {
  createTextPdfBuffer,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

function createDamagedXrefBuffer(cleanBuf: Buffer): Buffer {
  const raw = cleanBuf.toString('latin1');
  const damaged = raw
    .replace(/startxref\s+\d+/g, 'startxref\n999999')
    .replace(/(\d{10} 00000 n)/g, '0000000042 00000 n');
  return Buffer.from(damaged, 'latin1');
}

test.describe('Phase هـ2.6: Repair PDF (/repair-pdf)', () => {
  test('repairs broken XRef PDF via qpdf-wasm locally, enforces honest corruption error on garbage bytes, and works in Arabic RTL', async ({
    page,
  }) => {
    const cleanBuf = await createTextPdfBuffer('REPAIR_OK', 2);
    const brokenXrefBuf = createDamagedXrefBuffer(cleanBuf);

    // 1. Navigate to /repair-pdf -> verify zero inline styles & honest notice
    await page.goto('/repair-pdf', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.getByTestId('repair-honest-notice')).toBeVisible();

    // 2. Upload damaged XRef PDF and run QPDF Recovery
    const drop1 = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(drop1).toBeVisible();
    await drop1.locator('input[type="file"]').setInputFiles({
      name: 'damaged-invoice.pdf',
      mimeType: 'application/pdf',
      buffer: brokenXrefBuf,
    });

    await page.getByRole('button', { name: 'Repair PDF Now' }).click();
    const dlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn).toBeVisible({ timeout: 30_000 });
    await expect(page.getByTestId('repair-diagnostics')).toBeVisible();

    const [download] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);
    const repairedBuf = await readDownloadBuffer(download);

    // Verify pdf-lib cleanly loads repaired output and preserves selectable text
    const parsed = await PDFDocument.load(repairedBuf);
    expect(parsed.getPageCount()).toBe(2);
    const txt = await runPdftotext(repairedBuf);
    expect(txt).toContain('REPAIR_OK');

    // 3. Test honest failure on truncated/garbage non-PDF header bytes masked with .pdf
    await page.getByRole('button', { name: /Start over/i }).click();
    const drop2 = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await drop2.locator('input[type="file"]').setInputFiles({
      name: 'severely-corrupt.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('NOT_A_VALID_HEADER_TRUNCATED_GARBAGE_00000000', 'utf8'),
    });
    // Should reject invalid signature either during upload validation or repair cleanly without crashing
    const alertOrError = page.locator('[role="alert"]');
    await expect(alertOrError).toBeVisible({ timeout: 10_000 });

    // 4. Test Arabic RTL route & damaged sample PDF recovery
    await page.goto('/ar/repair-pdf', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('إصلاح ملفات PDF');
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').first().waitFor();

    await page.getByRole('button', { name: /تجربة ملف PDF تالف/i }).click();
    await page.getByRole('button', { name: 'إصلاح ملف PDF الآن' }).click();
    await expect(page.getByRole('button', { name: /تحميل ملف PDF/i })).toBeVisible({ timeout: 30_000 });
  });
});
