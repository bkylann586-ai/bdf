import { test, expect } from '@playwright/test';
import { PDFDocument, PDFName } from 'pdf-lib';
import {
  createSensitiveRedactionPdfBuffer,
  inspectQpdfJson,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

test.describe('Redact PDF Destructive Proof & Metadata Sanitization', () => {
  test('destroys SSN, account number, drawn regions, Info keys, XMP Metadata, and underlying text streams', async ({
    page,
  }) => {
    const sensitivePdf = await createSensitiveRedactionPdfBuffer();

    await page.goto('/redact-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'sensitive-tax-statement.pdf',
      mimeType: 'application/pdf',
      buffer: sensitivePdf,
    });

    // File inspection is asynchronous (pdf-lib + PDF.js). Wait for the diagnostics panel
    // and the fixture's known XMP state instead of assuming it appears immediately.
    await expect(page.getByText('sensitive-tax-statement.pdf')).toBeVisible({ timeout: 30_000 });
    const metadataHeading = page.getByRole('heading', { name: 'Detected Hidden Metadata', exact: true });
    await expect(metadataHeading).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Present', { exact: true })).toBeVisible({ timeout: 30_000 });

    const canvas = page.locator('canvas').first();
    await expect
      .poll(async () => canvas.evaluate((c: HTMLCanvasElement) => c.width > 100 && c.height > 100))
      .toBe(true);

    // 1. Auto-mark SSN and Account Number via text search
    const searchInput = page.locator('input[placeholder*="Find & auto-mark"]');
    await searchInput.fill('123-45-6789');
    await page.getByRole('button', { name: 'Auto-Mark Text Matches' }).click();
    await expect(page.getByText(/Marked 1 matching region/i)).toBeVisible();

    await searchInput.fill('9876-5432-1098');
    await page.getByRole('button', { name: 'Auto-Mark Text Matches' }).click();

    // 2. Also draw a manual pointer redaction box inside the visible area of the overlay
    const overlay = page.locator('[aria-label="Drag to draw sensitive redaction regions"]');
    await overlay.scrollIntoViewIfNeeded();
    const visibleRect = await overlay.evaluate((el) => {
      const overlayRect = el.getBoundingClientRect();
      const scrollWrapper = el.closest('.overflow-auto');
      const wrapRect = scrollWrapper ? scrollWrapper.getBoundingClientRect() : overlayRect;
      const left = Math.max(overlayRect.left, wrapRect.left, 0);
      const top = Math.max(overlayRect.top, wrapRect.top, 0);
      const right = Math.min(overlayRect.right, wrapRect.right, window.innerWidth);
      const bottom = Math.min(overlayRect.bottom, wrapRect.bottom, window.innerHeight);
      return { left, top, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
    });
    expect(visibleRect.width).toBeGreaterThan(100);
    expect(visibleRect.height).toBeGreaterThan(100);

    const startX = visibleRect.left + visibleRect.width * 0.08;
    const startY = visibleRect.top + visibleRect.height * 0.14;
    const endX = visibleRect.left + visibleRect.width * 0.55;
    const endY = visibleRect.top + visibleRect.height * 0.24;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(endX, endY, { steps: 10 });
    await page.mouse.up();

    await expect(page.getByText(/Marked Blackout Areas \([3-9]\d*\)/)).toBeVisible({ timeout: 10_000 });

    // Ensure metadata scrub checkbox stays enabled, then apply redaction
    await page.getByRole('button', { name: 'Apply True Redaction & Scrub Metadata' }).click();

    // Wait for post-export verification panel
    await expect(page.getByText('Post-Export Automated Security Verification')).toBeVisible({
      timeout: 60_000,
    });
    await expect(page.getByText('0 extractable')).toBeVisible();
    await expect(page.getByText('0 Remaining')).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download Sanitized PDF' }).click();
    const download = await downloadPromise;
    const redactedBytes = await readDownloadBuffer(download);

    // Independent verification 1: pdftotext across the whole sanitized PDF (Page 1 was flattened destructively)
    const extractedText = await runPdftotext(redactedBytes);
    expect(extractedText).not.toContain('123-45-6789');
    expect(extractedText).not.toContain('9876-5432-1098');
    expect(extractedText).not.toContain('Jordan');
    expect(extractedText).not.toContain('CONFIDENTIAL FINANCIAL STATEMENT');
    // Page 2 (untouched in Targeted mode) should still exist cleanly
    expect(extractedText).toContain('PAGE 2 PUBLIC APPENDIX');

    // Independent verification 2: pdf-lib Info dictionary & Catalog check
    const loadedOut = await PDFDocument.load(redactedBytes, { updateMetadata: false });
    expect(loadedOut.getPageCount()).toBe(2);
    expect(loadedOut.getTitle() || '').toBe('');
    expect(loadedOut.getAuthor() || '').toBe('');
    expect(loadedOut.getSubject() || '').toBe('');
    expect(loadedOut.getKeywords() || '').toBe('');
    expect(loadedOut.getCreator() || '').toBe('');
    expect(loadedOut.getProducer() || '').toBe('');
    expect(loadedOut.catalog.get(PDFName.of('Metadata'))).toBeUndefined();
    expect(loadedOut.catalog.get(PDFName.of('AcroForm'))).toBeUndefined();
    expect(loadedOut.catalog.get(PDFName.of('OCProperties'))).toBeUndefined();

    // Independent verification 3: qpdf --json structure check + raw byte grep for secret strings
    const qpdfJson = await inspectQpdfJson(redactedBytes);
    expect(qpdfJson.encrypt?.encrypted ?? false).toBe(false);
    const rawUtf8 = redactedBytes.toString('latin1');
    expect(rawUtf8).not.toContain('123-45-6789');
    expect(rawUtf8).not.toContain('9876-5432-1098');
    expect(rawUtf8).not.toContain('Jordan Taylor Secret Author');
    expect(rawUtf8).not.toContain('Private Payroll Generator');
  });
});
