import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { createTextPdfBuffer } from './helpers/pdfFixtures';

test.describe('Phase 3 Item 2: Protect PDF tool (AES-256 via qpdf-wasm)', () => {
  test('Encrypts PDF with password + permissions, enforces unrecoverable warning & password match, and unlocks cleanly on /unlock-pdf', async ({
    page,
  }) => {
    const plainPdf = await createTextPdfBuffer('PROTECT_PDF_E2E_CONFIDENTIAL', 2);

    await page.goto('/protect-pdf', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('[data-unrecoverable-warning="true"]')).toBeVisible();
    await expect(page.locator('[data-unrecoverable-warning="true"]')).toContainText(
      /cannot be recovered/i
    );

    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'contract-plain.pdf',
      mimeType: 'application/pdf',
      buffer: plainPdf,
    });

    // Mismatched passwords must be rejected cleanly
    await page.locator('#protectUserPassword').fill('Secret#2026!');
    await page.locator('#protectConfirmPassword').fill('Mismatch#999');
    await page.locator('#protectPdfSubmitBtn').click();
    await expect(page.locator('[role="alert"]')).toContainText(/do not match/i);

    // Matching passwords with Print disabled and Copy disabled
    await page.locator('#protectConfirmPassword').fill('Secret#2026!');
    await page.locator('#allowPrintCheckbox').uncheck();
    await page.locator('#allowExtractCheckbox').uncheck();

    const downloadBtn = page.getByRole('button', { name: 'Download PDF File' });
    await page.locator('#protectPdfSubmitBtn').click();

    await expect(downloadBtn).toBeVisible({ timeout: 30_000 });
    const [dl] = await Promise.all([page.waitForEvent('download'), downloadBtn.click()]);
    const dlPath = await dl.path();
    const fs = await import('node:fs');
    const protectedBytes = fs.readFileSync(dlPath!);

    // Encrypted bytes must reject passwordless pdf-lib parsing
    await expect(PDFDocument.load(protectedBytes)).rejects.toThrow();

    // Round-trip: unlock the newly encrypted file in /unlock-pdf using the chosen password
    await page.goto('/unlock-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'contract-protected.pdf',
      mimeType: 'application/pdf',
      buffer: protectedBytes,
    });
    const unlockPwInput = page.locator('input[type="password"]').first();
    await expect(unlockPwInput).toBeVisible({ timeout: 20_000 });
    await unlockPwInput.fill('Secret#2026!');
    await page.getByRole('button', { name: /Unlock PDF/i }).click();
    await expect(page.getByRole('button', { name: 'Download PDF File' })).toBeVisible({
      timeout: 30_000,
    });

    // Zero ads and zero inline style tags in main on idle / success views
    expect(await page.locator('.ad-placeholder').count()).toBe(0);
    expect(await page.locator('main [style]').count()).toBe(0);
  });

  test('Arabic /ar/protect-pdf displays RTL interface, warning, and zero inline styles', async ({
    page,
  }) => {
    await page.goto('/ar/protect-pdf', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('h1')).toContainText(/حماية|تشفير|كلمة مرور/);
    await expect(page.locator('[data-unrecoverable-warning="true"]')).toContainText(
      /لا يمكن استعادة كلمة المرور/
    );
    expect(await page.locator('.ad-placeholder').count()).toBe(0);
    expect(await page.locator('main [style]').count()).toBe(0);
  });
});
