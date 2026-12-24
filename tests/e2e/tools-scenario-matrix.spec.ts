import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { PDFDocument, PDFName } from 'pdf-lib';
import { createTextPdfBuffer, encryptPdfWithQpdf } from './helpers/pdfFixtures';

const CORRUPTED_GARBAGE = Buffer.from('not a valid pdf file at all %garbage bytes%');
const CORRUPTED_ZERO_PAGE = Buffer.from(
  '%PDF-1.7\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [] /Count 0 >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF\n'
);

const PDF_ERROR_CHECK_ROUTES = [
  '/merge-pdf',
  '/split-pdf',
  '/rotate-pdf',
  '/delete-pdf-pages',
  '/reorder-pdf-pages',
  '/compress-pdf',
  '/pdf-to-images',
  '/add-page-numbers',
  '/watermark-pdf',
  '/ocr-pdf',
  '/edit-pdf-metadata',
  '/protect-pdf',
  '/sign-pdf',
  '/extract-pdf-pages',
  '/crop-pdf',
  '/header-footer-pdf',
  '/fill-pdf-form',
  '/compare-pdfs',
  '/repair-pdf',
  '/edit-pdf',
  '/redact-pdf',
] as const;

async function createLargeValidPdfBuffer(targetMb = 52): Promise<Buffer> {
  const doc = await PDFDocument.create();
  doc.addPage([612, 792]);
  const payload = Buffer.alloc(targetMb * 1024 * 1024, 0x41);
  const stream = doc.context.stream(payload, { Type: PDFName.of('EmbeddedPadding') });
  doc.catalog.set(PDFName.of('PaddingData'), doc.context.register(stream));
  return Buffer.from(await doc.save({ useObjectStreams: false }));
}

test.describe('Permanent Tool x Scenario Matrix (Corrupted, Encrypted, Large 50MB+, Arabic)', () => {
  let validPdf: Buffer;
  let encryptedPdf: Buffer;

  test.beforeAll(async () => {
    validPdf = await createTextPdfBuffer('MATRIX_BASE', 2);
    encryptedPdf = await encryptPdfWithQpdf(validPdf, 'secret123', 'owner123');
  });

  test('rejects corrupted garbage PDFs with clear error banners on core PDF routes (EN)', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    for (const route of PDF_ERROR_CHECK_ROUTES) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const fileInput = page
        .locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]')
        .first();
      await fileInput.waitFor({ state: 'attached' });
      await fileInput.setInputFiles({
        name: 'corrupted.pdf',
        mimeType: 'application/pdf',
        buffer: CORRUPTED_GARBAGE,
      });
      await expect(
        page.locator('[role="alert"]').first(),
        `Expected error alert on ${route} for corrupted PDF`
      ).toBeVisible();
    }
  });

  test('rejects zero-page PDFs and encrypted PDFs with Arabic localized errors on /ar/* routes', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const arCheckRoutes = [
      '/ar/merge-pdf',
      '/ar/edit-pdf-metadata',
      '/ar/fill-pdf-form',
      '/ar/protect-pdf',
      '/ar/repair-pdf',
      '/ar/redact-pdf',
    ];

    for (const route of arCheckRoutes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const fileInput = page
        .locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]')
        .first();
      await fileInput.waitFor({ state: 'attached' });
      await fileInput.setInputFiles({
        name: 'zero-page.pdf',
        mimeType: 'application/pdf',
        buffer: CORRUPTED_ZERO_PAGE,
      });
      if (route === '/ar/repair-pdf') {
        await page.getByRole('button', { name: 'إصلاح ملف PDF الآن' }).click();
      }
      const zeroAlert = page.locator('[role="alert"]').first();
      await expect(zeroAlert, `Zero-page alert on ${route}`).toBeVisible();
      const zeroText = await zeroAlert.innerText();
      expect(
        zeroText,
        `Zero-page alert on ${route} should be localized in Arabic: ${zeroText}`
      ).toMatch(/[\u0600-\u06FF]/);
    }

    for (const route of arCheckRoutes) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      const fileInput = page
        .locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]')
        .first();
      await fileInput.waitFor({ state: 'attached' });
      await fileInput.setInputFiles({
        name: 'encrypted.pdf',
        mimeType: 'application/pdf',
        buffer: encryptedPdf,
      });
      if (route === '/ar/repair-pdf') {
        await page.getByRole('button', { name: 'إصلاح ملف PDF الآن' }).click();
      }
      const encAlert = page.locator('[role="alert"]').first();
      await expect(encAlert, `Encrypted alert on ${route}`).toBeVisible();
      const encText = await encAlert.innerText();
      expect(
        encText,
        `Encrypted alert on ${route} should be localized in Arabic: ${encText}`
      ).toMatch(/[\u0600-\u06FF]/);
      await expect(encAlert.locator('a[href="/ar/unlock-pdf"]')).toBeVisible();
    }
  });

  test('unlock-pdf accepts the AES-256 fixture and key tools load a 52MB valid PDF cleanly', async ({
    page,
  }) => {
    test.setTimeout(180_000);
    const consoleWarnings: string[] = [];
    page.on('console', (msg) => {
      const txt = msg.text();
      if (/Unable to load font data|standardFontDataUrl/i.test(txt)) {
        consoleWarnings.push(txt);
      }
    });

    // Encrypted fixture works on /unlock-pdf
    await page.goto('/unlock-pdf', { waitUntil: 'domcontentloaded' });
    const unlockInput = page
      .locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]')
      .first();
    await unlockInput.setInputFiles({
      name: 'encrypted.pdf',
      mimeType: 'application/pdf',
      buffer: encryptedPdf,
    });
    const pwInput = page.locator('input[type="password"]').first();
    await expect(pwInput).toBeVisible();
    await pwInput.fill('secret123');
    await page.getByRole('button', { name: /Unlock PDF/i }).click();
    await expect(page.getByRole('button', { name: /Download/i }).first()).toBeVisible({
      timeout: 30_000,
    });

    // Large 52MB valid PDF loads cleanly without crash on desktop memory tier
    const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdfquick-matrix-'));
    const largePdfPath = path.join(tmpDir, 'large-52mb.pdf');
    try {
      const largePdf = await createLargeValidPdfBuffer(52);
      await fs.writeFile(largePdfPath, largePdf);
      for (const route of ['/merge-pdf', '/rotate-pdf', '/edit-pdf-metadata']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });
        const fileInput = page
          .locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]')
          .first();
        await fileInput.waitFor({ state: 'attached' });
        await fileInput.setInputFiles(largePdfPath);
        await expect(
          page.locator('[role="alert"]'),
          `Large 52MB valid PDF should not show an error on ${route}`
        ).toHaveCount(0);
      }
    } finally {
      await fs.rm(tmpDir, { recursive: true, force: true });
    }

    expect(consoleWarnings).toEqual([]);
  });
});
