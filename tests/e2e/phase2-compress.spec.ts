import { test, expect } from '@playwright/test';
import { PDFDocument, PDFName, PDFString, StandardFonts, rgb } from 'pdf-lib';
import { readDownloadBuffer, runPdftotext } from './helpers/pdfFixtures';

async function createRichMixedPdfWithImageAndLink(page: import('@playwright/test').Page): Promise<Buffer> {
  // High-entropy PNG image so JPEG XObject recompression yields strong savings
  const pngBase64 = await page.evaluate(async () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 700;
    const ctx = canvas.getContext('2d')!;
    const imgData = ctx.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      for (let x = 0; x < canvas.width; x++) {
        const idx = (y * canvas.width + x) * 4;
        imgData.data[idx] = (x * 7 + y * 3) & 255;
        imgData.data[idx + 1] = (x * 5 ^ y * 11) & 255;
        imgData.data[idx + 2] = ((x + y) * 13) & 255;
        imgData.data[idx + 3] = 255;
      }
    }
    ctx.putImageData(imgData, 0, 0);
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png failed'))), 'image/png')
    );
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  });

  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const embeddedPng = await doc.embedPng(Buffer.from(pngBase64, 'base64'));
  const pdfPage = doc.addPage([612, 792]);

  pdfPage.drawText('SELECTABLE_TEXT_MUST_SURVIVE_COMPRESSION', {
    x: 48,
    y: 740,
    size: 16,
    font,
    color: rgb(0.1, 0.2, 0.4),
  });
  pdfPage.drawImage(embeddedPng, { x: 48, y: 120, width: 516, height: 360 });

  // Attach a real URI link annotation
  const linkAnnot = doc.context.obj({
    Type: 'Annot',
    Subtype: 'Link',
    Rect: [48, 730, 420, 760],
    Border: [0, 0, 0],
    A: {
      Type: 'Action',
      S: 'URI',
      URI: PDFString.of('https://pdfquick.local/preserved-link'),
    },
  });
  const linkRef = doc.context.register(linkAnnot);
  pdfPage.node.set(PDFName.of('Annots'), doc.context.obj([linkRef]));

  return Buffer.from(await doc.save({ useObjectStreams: true }));
}

async function createAlreadyCompactPdf(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  doc.setProducer('pdf-lib (https://github.com/Hopding/pdf-lib)');
  doc.setCreator('pdf-lib (https://github.com/Hopding/pdf-lib)');
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const p = doc.addPage([300, 200]);
  p.drawText('Already compact minimal PDF document.', { x: 20, y: 120, size: 12, font });
  return Buffer.from(await doc.save({ useObjectStreams: true, addDefaultPage: false }));
}

test.describe('Phase 2 Item 1: XObject image compression, size guard, and Flatten mode', () => {
  test('Balanced & Extreme recompress embedded images while preserving text, links, and fonts', async ({
    page,
  }) => {
    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    const richPdf = await createRichMixedPdfWithImageAndLink(page);

    for (const modePattern of [/Balanced \(Recommended\)/i, /Maximum Reduction/i]) {
      await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
      await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
      await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
        name: 'mixed-doc.pdf',
        mimeType: 'application/pdf',
        buffer: richPdf,
      });

      await page.getByRole('button', { name: modePattern }).click();
      await page.getByRole('button', { name: 'Compress PDF Now' }).click();

      const dlPromise = page.waitForEvent('download');
      await page.getByRole('button', { name: 'Download PDF File' }).click();
      const outBuf = await readDownloadBuffer(await dlPromise);

      // Output must actually shrink vs original PNG-heavy document
      expect(outBuf.length).toBeLessThan(richPdf.length);

      // Selectable text & font intact
      const extractedText = await runPdftotext(outBuf);
      expect(extractedText).toContain('SELECTABLE_TEXT_MUST_SURVIVE_COMPRESSION');

      // Link annotation URI intact (even when inside compressed ObjectStream)
      const outDoc = await PDFDocument.load(outBuf);
      const annots = outDoc.getPage(0).node.lookup(PDFName.of('Annots'));
      expect(annots).toBeDefined();
      const firstAnnot = outDoc.context.lookup((annots as any).get(0)) as any;
      const action = outDoc.context.lookup(firstAnnot.get(PDFName.of('A'))) as any;
      const uriObj = outDoc.context.lookup(action.get(PDFName.of('URI')));
      expect(uriObj?.toString()).toContain('https://pdfquick.local/preserved-link');
      expect(outBuf.toString('latin1')).toContain('/DCTDecode');
    }
  });

  test('Returns exact original file and displays "الملف مضغوط أصلاً" when output cannot shrink', async ({
    page,
  }) => {
    const compactPdf = await createAlreadyCompactPdf();
    await page.goto('/ar/compress-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'already-compact.pdf',
      mimeType: 'application/pdf',
      buffer: compactPdf,
    });

    await page.getByRole('button', { name: /متوازن/i }).click();
    await page.getByRole('button', { name: 'ضغط ملف PDF الآن' }).click();

    await expect(page.getByText('الملف مضغوط أصلاً').first()).toBeVisible();

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تحميل ملف PDF' }).click();
    const outBuf = await readDownloadBuffer(await dlPromise);
    expect(outBuf.equals(compactPdf)).toBe(true);
  });

  test('Separate Flatten mode displays clear warning and rasterizes pages (text not selectable)', async ({
    page,
  }) => {
    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    const richPdf = await createRichMixedPdfWithImageAndLink(page);

    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'flatten-target.pdf',
      mimeType: 'application/pdf',
      buffer: richPdf,
    });

    const flattenBtn = page.getByRole('button', {
      name: /Flatten \(Max compression, text not selectable\)/i,
    });
    await expect(flattenBtn).toBeVisible();
    await expect(flattenBtn).toContainText(/Text will NOT be selectable/i);
    await flattenBtn.click();

    await page.getByRole('button', { name: 'Compress PDF Now' }).click();
    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const outBuf = await readDownloadBuffer(await dlPromise);

    const extractedText = (await runPdftotext(outBuf)).trim();
    expect(extractedText).toBe('');
  });
});
