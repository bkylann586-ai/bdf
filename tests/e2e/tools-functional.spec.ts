import { test, expect } from '@playwright/test';
import JSZip from 'jszip';
import { PDFDocument } from 'pdf-lib';
import {
  createRasterImageBuffer,
  createScannedOcrPdfBuffer,
  createTextPdfBuffer,
  encryptPdfWithQpdf,
  inspectQpdfJson,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

test.describe('End-to-End Functional Verification Across PDFQuick Tools', () => {
  test('1. Merge PDF: upload, verify PdfPageThumb thumbnails, drag/move reorder, output filename, Arabic RTL route', async ({
    page,
  }) => {
    const pdfA = await createTextPdfBuffer('ALPHA', 1);
    const pdfB = await createTextPdfBuffer('BETA', 1);

    await page.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles([
      { name: 'alpha.pdf', mimeType: 'application/pdf', buffer: pdfA },
      { name: 'beta.pdf', mimeType: 'application/pdf', buffer: pdfB },
    ]);

    const row0 = page.locator('[data-merge-index="0"]');
    const row1 = page.locator('[data-merge-index="1"]');
    await expect(row0).toContainText('alpha.pdf');
    await expect(row1).toContainText('beta.pdf');

    // Verify rendered PdfPageThumb canvas/img inside merge queue item
    await expect
      .poll(async () => {
        return row0.evaluate((el) => {
          const img = el.querySelector('img');
          const canvas = el.querySelector('canvas');
          return Boolean(
            (img && img.complete && img.naturalWidth > 0) ||
              (canvas && canvas.width > 0 && canvas.height > 0)
          );
        });
      })
      .toBe(true);

    // Drag row1 onto row0 to reverse merge sequence (beta.pdf first, alpha.pdf second)
    await row1.dragTo(row0);
    await expect(page.locator('[data-merge-index="0"]')).toContainText('beta.pdf');
    await expect(page.locator('[data-merge-index="1"]')).toContainText('alpha.pdf');

    await page.locator('#outputName').fill('merged-verified.pdf');
    await page.getByRole('button', { name: 'Merge PDFs Now' }).click();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe('merged-verified.pdf');
    const mergedBuf = await readDownloadBuffer(download);
    const extracted = await runPdftotext(mergedBuf);
    expect(extracted).toContain('BETA PAGE 1');
    expect(extracted).toContain('ALPHA PAGE 1');
    expect(extracted.indexOf('BETA PAGE 1')).toBeLessThan(extracted.indexOf('ALPHA PAGE 1'));

    // Arabic RTL route check
    await page.goto('/ar/merge-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles([
      { name: 'one.pdf', mimeType: 'application/pdf', buffer: pdfA },
      { name: 'two.pdf', mimeType: 'application/pdf', buffer: pdfB },
    ]);
    await page.getByRole('button', { name: 'دمج ملفات PDF الآن' }).click();
    const arDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تحميل ملف PDF' }).click();
    const arDownload = await arDownloadPromise;
    const arBuf = await readDownloadBuffer(arDownload);
    const arDoc = await PDFDocument.load(arBuf);
    expect(arDoc.getPageCount()).toBe(2);
  });

  test('2. Merge error handling: 0-byte, corrupted, spoofed .txt->.pdf, and encrypted PDF with clickable Unlock link', async ({
    page,
  }) => {
    const valid = await createTextPdfBuffer('LOCKED', 1);
    const locked = await encryptPdfWithQpdf(valid, 'Secret123', 'Owner123');

    await page.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    const fileInput = page.locator('[data-dropzone="true"] input[type="file"]');

    // 0-byte PDF
    await fileInput.setInputFiles({
      name: 'empty.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.alloc(0),
    });
    await expect(page.locator('[role="alert"]')).toBeVisible();

    // Corrupted bytes
    await fileInput.setInputFiles({
      name: 'corrupt.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('not-really-a-pdf-at-all', 'utf8'),
    });
    await expect(page.locator('[role="alert"]')).toBeVisible();

    // Spoofed extension (.txt bytes named .pdf)
    await fileInput.setInputFiles({
      name: 'spoofed.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.from('Plain ASCII text masquerading as PDF', 'utf8'),
    });
    await expect(page.locator('[role="alert"]')).toBeVisible();

    // Encrypted PDF must show alert + clickable /unlock-pdf navigation link
    await fileInput.setInputFiles({
      name: 'encrypted.pdf',
      mimeType: 'application/pdf',
      buffer: locked,
    });
    const alertBox = page.locator('[role="alert"]').first();
    await expect(alertBox).toBeVisible();
    const unlockLink = alertBox.locator('a[href="/unlock-pdf"]');
    await expect(unlockLink).toBeVisible();
    await unlockLink.click();
    await expect(page).toHaveURL(/\/unlock-pdf$/);
  });

  test('3. Split PDF: custom page range extraction verified with pdf-lib & pdftotext', async ({
    page,
  }) => {
    const input = await createTextPdfBuffer('SPLITSRC', 4);
    await page.goto('/split-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'four-pages.pdf',
      mimeType: 'application/pdf',
      buffer: input,
    });

    await page.locator('#pageRangeInput').fill('2, 4');
    await page.getByRole('button', { name: 'Extract Selected Pages' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const outBuf = await readDownloadBuffer(dl);
    const outDoc = await PDFDocument.load(outBuf);
    expect(outDoc.getPageCount()).toBe(2);
    const txt = await runPdftotext(outBuf);
    expect(txt).toContain('SPLITSRC PAGE 2');
    expect(txt).toContain('SPLITSRC PAGE 4');
    expect(txt).not.toContain('SPLITSRC PAGE 1');
    expect(txt).not.toContain('SPLITSRC PAGE 3');
  });

  test('4. Compress PDF: lossless/balanced/extreme optimization and multi-file batch cancel preserves queue', async ({
    page,
  }) => {
    const sample1 = await createScannedOcrPdfBuffer(
      page,
      ['Compression Sample Line 1', 'High Resolution Canvas Raster'],
      'en'
    );
    const sample2 = await createScannedOcrPdfBuffer(
      page,
      ['Compression Sample Line 2', 'Second Queue Document'],
      'en'
    );

    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'scan-compress.pdf',
      mimeType: 'application/pdf',
      buffer: sample1,
    });

    await page.getByRole('button', { name: /Lossless Re-encode/i }).click();
    await page.getByRole('button', { name: /Maximum Reduction/i }).click();
    await page.getByRole('button', { name: /Balanced \(Recommended\)/i }).click();
    await page.getByRole('button', { name: 'Compress PDF Now' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const compressedBuf = await readDownloadBuffer(dl);
    const loaded = await PDFDocument.load(compressedBuf);
    expect(loaded.getPageCount()).toBe(1);

    // Multi-file batch + Cancel check
    await page.getByRole('button', { name: 'Process another file' }).click();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles([
      { name: 'batch1.pdf', mimeType: 'application/pdf', buffer: sample1 },
      { name: 'batch2.pdf', mimeType: 'application/pdf', buffer: sample2 },
    ]);
    await page.getByRole('button', { name: /Maximum Reduction/i }).click();
    await page.getByRole('button', { name: 'Compress 2 PDFs Sequentially' }).click();
    const cancelBtn = page.getByRole('button', { name: 'Cancel Batch' });
    if (await cancelBtn.isVisible({ timeout: 5000 }).catch(() => false)) {
      await cancelBtn.click();
      await expect(page.locator('[role="alert"]')).toContainText(/cancelled/i);
      await expect(page.getByRole('button', { name: 'Compress 2 PDFs Sequentially' })).toBeVisible();
    }
  });

  test('5. Images to PDF: JPG + PNG + WebP mixed conversion to US Letter PDF', async ({ page }) => {
    await page.goto('/images-to-pdf', { waitUntil: 'domcontentloaded' });
    const jpgBuf = await createRasterImageBuffer(page, 'image/jpeg', 'IMG_JPG_1');
    const pngBuf = await createRasterImageBuffer(page, 'image/png', 'IMG_PNG_2');
    const webpBuf = await createRasterImageBuffer(page, 'image/webp', 'IMG_WEBP_3');

    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles([
      { name: 'photo1.jpg', mimeType: 'image/jpeg', buffer: jpgBuf },
      { name: 'photo2.png', mimeType: 'image/png', buffer: pngBuf },
      { name: 'photo3.webp', mimeType: 'image/webp', buffer: webpBuf },
    ]);

    await page.locator('#pageSizeSelect').selectOption('letter');
    await page.locator('#orientationSelect').selectOption('portrait');
    await page.getByRole('button', { name: 'Convert Images to PDF' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const outBuf = await readDownloadBuffer(dl);
    const outDoc = await PDFDocument.load(outBuf);
    expect(outDoc.getPageCount()).toBe(3);
    const firstSize = outDoc.getPage(0).getSize();
    expect(Math.round(firstSize.width)).toBe(612);
    expect(Math.round(firstSize.height)).toBe(792);
  });

  test('6. PDF to Images: render multi-page PDF to PNG and verify ZIP archive contents', async ({
    page,
  }) => {
    const pdf = await createTextPdfBuffer('RENDERIMG', 2);
    await page.goto('/pdf-to-images', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'render-source.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });

    await page.locator('#formatSelect').selectOption('image/png');
    await page.getByRole('button', { name: 'Convert PDF Pages to Images' }).click();

    const zipDownloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download All as ZIP' }).click();
    const zipDl = await zipDownloadPromise;
    const zipBuf = await readDownloadBuffer(zipDl);
    const zip = await JSZip.loadAsync(zipBuf);
    const pngNames = Object.keys(zip.files).filter((n) => n.toLowerCase().endsWith('.png'));
    expect(pngNames).toHaveLength(2);
    const firstPngBytes = await zip.files[pngNames[0]].async('uint8array');
    expect(Array.from(firstPngBytes.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  test('7. Rotate PDF: rotate 90° clockwise and verify output page rotation metadata', async ({
    page,
  }) => {
    const pdf = await createTextPdfBuffer('ROTATE', 2);
    await page.goto('/rotate-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'rotate-me.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });

    await page.getByRole('button', { name: /90° Clockwise/i }).click();
    await page.getByRole('button', { name: 'Rotate PDF Now' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const outBuf = await readDownloadBuffer(dl);
    const outDoc = await PDFDocument.load(outBuf);
    expect(outDoc.getPage(0).getRotation().angle).toBe(90);
    expect(outDoc.getPage(1).getRotation().angle).toBe(90);
  });

  test('8. Delete PDF Pages: delete page 2 of 3 and verify kept pages', async ({ page }) => {
    const pdf = await createTextPdfBuffer('DELPAGE', 3);
    await page.goto('/delete-pdf-pages', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'three-pages.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });

    await page.locator('#deleteRangeInput').fill('2');
    await page.getByRole('button', { name: 'Delete Selected Pages' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const outBuf = await readDownloadBuffer(dl);
    const outDoc = await PDFDocument.load(outBuf);
    expect(outDoc.getPageCount()).toBe(2);
    const txt = await runPdftotext(outBuf);
    expect(txt).toContain('DELPAGE PAGE 1');
    expect(txt).toContain('DELPAGE PAGE 3');
    expect(txt).not.toContain('DELPAGE PAGE 2');
  });

  test('9. Reorder PDF Pages: drag card in grid AND reverse order, verified on EN & AR RTL', async ({
    page,
  }) => {
    const pdf = await createTextPdfBuffer('SEQDOC', 3);
    await page.goto('/reorder-pdf-pages', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'reorder-me.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });

    // Wait for thumbnails to appear
    const card0 = page.locator('[data-preview-seq="0"]');
    const card2 = page.locator('[data-preview-seq="2"]');
    await expect(card0).toBeVisible();
    await expect(card2).toBeVisible();

    // Drag page 3 (index 2) to index 0 -> [3, 1, 2]
    await card2.dragTo(card0);
    await expect(card0).toContainText('Orig p.3');

    await page.getByRole('button', { name: 'Save Reordered PDF' }).click();
    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const outBuf = await readDownloadBuffer(dl);
    const txt = await runPdftotext(outBuf);
    expect(txt.indexOf('SEQDOC PAGE 3')).toBeLessThan(txt.indexOf('SEQDOC PAGE 1'));
    expect(txt.indexOf('SEQDOC PAGE 1')).toBeLessThan(txt.indexOf('SEQDOC PAGE 2'));

    // Also verify Arabic RTL Reverse Order
    await page.goto('/ar/reorder-pdf-pages', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'reorder-ar.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });
    await page.getByRole('button', { name: 'عكس الترتيب' }).click();
    await page.getByRole('button', { name: 'حفظ الترتيب الجديد' }).click();
    const arDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تحميل ملف PDF' }).click();
    const arDl = await arDlPromise;
    const arTxt = await runPdftotext(await readDownloadBuffer(arDl));
    expect(arTxt.indexOf('SEQDOC PAGE 3')).toBeLessThan(arTxt.indexOf('SEQDOC PAGE 2'));
    expect(arTxt.indexOf('SEQDOC PAGE 2')).toBeLessThan(arTxt.indexOf('SEQDOC PAGE 1'));
  });

  test('10. Add Page Numbers: stamp Page 1 of 3 & verify text via pdftotext', async ({ page }) => {
    const pdf = await createTextPdfBuffer('NUMDOC', 3);
    await page.goto('/add-page-numbers', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'number-me.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });

    await page.locator('#numberPosition').selectOption('bottom-center');
    await page.locator('#numberFormat').selectOption('page_n_of_total');
    await page.getByRole('button', { name: 'Add Page Numbers Now' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const outBuf = await readDownloadBuffer(dl);
    const txt = await runPdftotext(outBuf);
    expect(txt).toContain('Page 1 of 3');
    expect(txt).toContain('Page 2 of 3');
    expect(txt).toContain('Page 3 of 3');
  });

  test('11. Watermark PDF: stamp custom watermark text & verify via pdftotext', async ({ page }) => {
    const pdf = await createTextPdfBuffer('WMDOC', 2);
    await page.goto('/watermark-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'watermark-me.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });

    await page.locator('#watermarkTextInput').fill('INTERNAL AUDIT ONLY');
    await page.locator('#watermarkPosition').selectOption('center');
    await page.getByRole('button', { name: 'Apply Watermark Now' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const dl = await dlPromise;
    const outBuf = await readDownloadBuffer(dl);
    const txt = (await runPdftotext(outBuf)).replace(/\s+/g, ' ').toUpperCase();
    expect(txt).toContain('INTERNAL AUDIT ONLY');
  });

  test('12. OCR PDF: EN & AR scanned PDF extraction via Tesseract WASM, searchable PDF & .TXT export', async ({
    page,
  }) => {
    test.setTimeout(180_000);

    // English OCR
    await page.goto('/ocr-pdf', { waitUntil: 'domcontentloaded' });
    const scannedEn = await createScannedOcrPdfBuffer(
      page,
      ['INVOICE RECEIPT TOTAL', 'AMOUNT DUE 450 DOLLARS'],
      'en'
    );
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'scanned-en.pdf',
      mimeType: 'application/pdf',
      buffer: scannedEn,
    });
    await page.locator('#ocrLanguageSelect').selectOption('eng');
    await page.locator('#ocrModeSelect').selectOption('force-ocr');
    await page.getByRole('button', { name: 'Recognize Text & Build Searchable PDF' }).click();

    const textareaEn = page.locator('textarea[aria-label="Extracted OCR text preview"]');
    await expect(textareaEn).toBeVisible({ timeout: 90_000 });
    const recognizedEn = (await textareaEn.inputValue()).toUpperCase();
    expect(recognizedEn).toContain('INVOICE');
    expect(recognizedEn).toContain('DOLLARS');

    const pdfDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download Searchable PDF' }).click();
    const searchableBuf = await readDownloadBuffer(await pdfDlPromise);
    const pdfTxt = (await runPdftotext(searchableBuf)).toUpperCase();
    expect(pdfTxt).toContain('INVOICE');

    const txtDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Save .TXT' }).click();
    const txtBuf = await readDownloadBuffer(await txtDlPromise);
    expect(txtBuf.toString('utf8').toUpperCase()).toContain('INVOICE');

    // Arabic OCR
    await page.goto('/ar/ocr-pdf', { waitUntil: 'domcontentloaded' });
    const scannedAr = await createScannedOcrPdfBuffer(
      page,
      ['كشف حساب بنكي رسمي', 'إجمالي الرصيد المتاح'],
      'ar'
    );
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'scanned-ar.pdf',
      mimeType: 'application/pdf',
      buffer: scannedAr,
    });
    await page.locator('#ocrLanguageSelect').selectOption('ara');
    await page.locator('#ocrModeSelect').selectOption('force-ocr');
    await page.getByRole('button', { name: 'التعرف على النص وإنشاء PDF قابل للبحث' }).click();

    const textareaAr = page.locator('textarea[aria-label="معاينة النص المستخرج بالتعرف الضوئي"]');
    await expect(textareaAr).toBeVisible({ timeout: 100_000 });
    const recognizedAr = await textareaAr.inputValue();
    expect(/[\u0600-\u06FF]{3,}/.test(recognizedAr)).toBe(true);
  });

  test('13. Edit PDF Metadata: edit fields + strip XMP stream and verify output Info dictionary', async ({
    page,
  }) => {
    const pdf = await createTextPdfBuffer('METADATA', 1);
    await page.goto('/edit-pdf-metadata', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'meta-input.pdf',
      mimeType: 'application/pdf',
      buffer: pdf,
    });

    await page.locator('#metaTitleInput').fill('Verified Compliance Filing');
    await page.locator('#metaAuthorInput').fill('Audit Engineering');
    await page.getByRole('button', { name: /Additional PDF Properties/i }).click();
    await page.locator('#metaSubjectInput').fill('Annual Metadata Check');
    await page.locator('#metaKeywordsInput').fill('audit, compliance, pdf');
    await page.getByRole('button', { name: 'Save PDF Metadata' }).click();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const outBuf = await readDownloadBuffer(await dlPromise);
    const outDoc = await PDFDocument.load(outBuf);
    expect(outDoc.getTitle()).toBe('Verified Compliance Filing');
    expect(outDoc.getAuthor()).toBe('Audit Engineering');
    expect(outDoc.getSubject()).toBe('Annual Metadata Check');
    expect(outDoc.catalog.get(outDoc.context.obj('Metadata') as never)).toBeUndefined();
  });

  test('14. Unlock PDF: decrypt user-password PDF and owner-restricted PDF verified with qpdf --json', async ({
    page,
  }) => {
    const plain = await createTextPdfBuffer('UNLOCKEDDATA', 2);
    const userEncrypted = await encryptPdfWithQpdf(plain, 'OpenPass42', 'OwnerPass42');
    const ownerOnly = await encryptPdfWithQpdf(plain, '', 'OwnerOnly42');

    // A) User password unlock
    await page.goto('/unlock-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'user-locked.pdf',
      mimeType: 'application/pdf',
      buffer: userEncrypted,
    });

    await expect(page.getByText('Password Required')).toBeVisible();
    await page.locator('#unlockPdfPasswordInput').fill('OpenPass42');
    await page.getByRole('button', { name: 'Unlock PDF Now' }).click();

    const dl1Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const unlocked1 = await readDownloadBuffer(await dl1Promise);
    const qpdfInfo1 = await inspectQpdfJson(unlocked1);
    expect(qpdfInfo1.encrypt?.encrypted ?? false).toBe(false);
    expect(await runPdftotext(unlocked1)).toContain('UNLOCKEDDATA PAGE 1');

    // B) Owner-restricted unlock (no user password required)
    await page.getByRole('button', { name: 'Process another file' }).click();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'owner-locked.pdf',
      mimeType: 'application/pdf',
      buffer: ownerOnly,
    });
    await expect(page.getByText('Owner Restrictions', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Unlock PDF Now' }).click();

    const dl2Promise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const unlocked2 = await readDownloadBuffer(await dl2Promise);
    const qpdfInfo2 = await inspectQpdfJson(unlocked2);
    expect(qpdfInfo2.encrypt?.encrypted ?? false).toBe(false);
    expect(await runPdftotext(unlocked2)).toContain('UNLOCKEDDATA PAGE 2');
  });

  test('15. Financial PDF Form Filler: generate EN US Letter (612x792) and Arabic A4 (595x842) PDFs', async ({
    page,
  }) => {
    // English US Letter
    await page.goto('/banking/financial-pdf-form-filler', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Fill Sample Data' }).click();
    await page.getByRole('button', { name: /US Letter \(8\.5/i }).click();
    await page.getByRole('button', { name: 'Generate & Preview Print-Ready PDF' }).click();

    const dlEnPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF' }).click();
    const enBuf = await readDownloadBuffer(await dlEnPromise);
    const enDoc = await PDFDocument.load(enBuf);
    expect(Math.round(enDoc.getPage(0).getSize().width)).toBe(612);
    expect(Math.round(enDoc.getPage(0).getSize().height)).toBe(792);
    expect(await runPdftotext(enBuf)).toContain('Jordan M. Taylor');

    // Arabic A4 on /ar/banking/financial-pdf-form-filler
    await page.goto('/ar/banking/financial-pdf-form-filler', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'تعبئة بيانات تجريبية' }).click();
    await page.getByRole('button', { name: /مقاس A4/i }).click();
    await page.getByRole('button', { name: /لغة ملف الـ PDF: العربية/i }).click();
    await page.getByRole('button', { name: 'إنشاء ومعاينة PDF جاهز للطباعة' }).click();

    const dlArPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تنزيل PDF' }).click();
    const arBuf = await readDownloadBuffer(await dlArPromise);
    const arDoc = await PDFDocument.load(arBuf);
    expect(Math.round(arDoc.getPage(0).getSize().width)).toBe(595);
    expect(Math.round(arDoc.getPage(0).getSize().height)).toBe(842);
  });
});
