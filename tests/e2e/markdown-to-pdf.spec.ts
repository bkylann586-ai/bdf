import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { readDownloadBuffer, runPdftotext } from './helpers/pdfFixtures';

test.describe('Phase هـ2.7: Text / HTML / Markdown to PDF (/markdown-to-pdf)', () => {
  test('renders sanitized live preview, converts Markdown & stripped HTML to searchable PDFs in Web Worker, and works in Arabic RTL', async ({
    page,
  }) => {
    // 1. Navigate to /markdown-to-pdf and verify CSP zero inline styles & honest notice
    await page.goto('/markdown-to-pdf', { waitUntil: 'load' });
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.locator('[data-hydrated="true"]').first()).toBeVisible();
    await expect(page.getByTestId('markdown-honest-notice')).toBeVisible();

    // 2. Edit Markdown -> inspect live preview -> export via Worker -> verify text via pdftotext
    const sourceInput = page.getByTestId('markdown-source-input');
    const previewPane = page.getByTestId('live-doc-preview');
    await page.locator('#markdownDocTitle').fill('Weekly Briefing Report');
    await sourceInput.fill('# Weekly Briefing\n\n- Client Privacy Verified\n- Zero Server Uploads\n\n> Built inside browser memory.');

    await expect(previewPane.locator('[data-preview-level="1"]')).toHaveText('Weekly Briefing');
    await expect(previewPane).toContainText('Client Privacy Verified');

    await page.getByTestId('generate-markdown-pdf-btn').click();
    const dlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn).toBeVisible({ timeout: 30_000 });

    const [mdDownload] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);
    const mdPdfBuf = await readDownloadBuffer(mdDownload);
    const mdDoc = await PDFDocument.load(mdPdfBuf);
    expect(mdDoc.getPageCount()).toBeGreaterThanOrEqual(1);
    const mdText = await runPdftotext(mdPdfBuf);
    expect(mdText).toContain('Weekly Briefing');
    expect(mdText).toContain('Client Privacy Verified');

    // 3. Reset, switch to Safe HTML mode, inject <script> & confirm XSS prevention + clean PDF output
    await page.getByRole('button', { name: /Process another file/i }).click();
    await page.locator('[data-quick-preset-id="mode-html"]').click();
    await sourceInput.fill(
      '<h1>Safe HTML Heading</h1><script>window.__xssExecuted = true;</script><p>Sanitized paragraph content only.</p>'
    );

    const xssFlag = await page.evaluate(() => (window as unknown as Record<string, unknown>).__xssExecuted);
    expect(xssFlag).toBeUndefined();
    await expect(previewPane.locator('script')).toHaveCount(0);
    await expect(previewPane.locator('[data-preview-level="1"]')).toHaveText('Safe HTML Heading');
    await expect(previewPane).toContainText('Sanitized paragraph content only.');

    await page.getByTestId('generate-markdown-pdf-btn').click();
    await expect(dlBtn).toBeVisible({ timeout: 30_000 });
    const [htmlDownload] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);
    const htmlPdfBuf = await readDownloadBuffer(htmlDownload);
    const htmlText = await runPdftotext(htmlPdfBuf);
    expect(htmlText).toContain('Safe HTML Heading');
    expect(htmlText).toContain('Sanitized paragraph content only.');
    expect(htmlText).not.toContain('__xssExecuted');

    // 4. Verify Arabic RTL route (/ar/markdown-to-pdf) + sample Arabic export
    await page.goto('/ar/markdown-to-pdf', { waitUntil: 'load' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.locator('[data-hydrated="true"]').first()).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Markdown');

    await page.getByTestId('load-markdown-sample').click();
    await expect(page.getByTestId('live-doc-preview')).toContainText('خطة تسليم المشروع');

    await page.getByTestId('generate-markdown-pdf-btn').click();
    const arDlBtn = page.getByRole('button', { name: /تحميل ملف PDF/i });
    await expect(arDlBtn).toBeVisible({ timeout: 30_000 });

    const [arDownload] = await Promise.all([page.waitForEvent('download'), arDlBtn.click()]);
    const arPdfBuf = await readDownloadBuffer(arDownload);
    const arDoc = await PDFDocument.load(arPdfBuf);
    expect(arDoc.getPageCount()).toBeGreaterThanOrEqual(1);
    const arText = await runPdftotext(arPdfBuf);
    expect(arText.trim().length).toBeGreaterThan(20);
  });
});
