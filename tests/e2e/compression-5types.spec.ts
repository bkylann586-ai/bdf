import { test, expect, Page } from '@playwright/test';
import { PDFDocument, PDFName, PDFNumber, PDFRawStream, PDFString, StandardFonts, rgb } from 'pdf-lib';
import { createTextPdfBuffer, readDownloadBuffer, runPdftotext } from './helpers/pdfFixtures';

async function generateCanvasImageBase64(
  page: Page,
  opts: {
    width: number;
    height: number;
    mime: 'image/png' | 'image/jpeg';
    quality?: number;
    alphaCircle?: boolean;
    seedOffset?: number;
  }
): Promise<string> {
  return page.evaluate(
    async ({ width, height, mime, quality, alphaCircle, seedOffset = 0 }) => {
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      const imgData = ctx.createImageData(width, height);
      const cx = width / 2;
      const cy = height / 2;
      const maxR2 = (Math.min(width, height) * 0.42) ** 2;

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const idx = (y * width + x) * 4;
          imgData.data[idx] = ((x * 7 + y * 3 + seedOffset) ^ (x >> 2)) & 255;
          imgData.data[idx + 1] = ((x * 5) ^ (y * 11 + seedOffset)) & 255;
          imgData.data[idx + 2] = ((x + y) * 13 + seedOffset) & 255;
          if (alphaCircle) {
            const dx = x - cx;
            const dy = y - cy;
            imgData.data[idx + 3] = dx * dx + dy * dy <= maxR2 ? 255 : 0;
          } else {
            imgData.data[idx + 3] = 255;
          }
        }
      }

      ctx.putImageData(imgData, 0, 0);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), mime, quality)
      );
      const bytes = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    },
    opts
  );
}

async function compressThroughUi(
  page: Page,
  pdfBuffer: Buffer,
  fileName: string,
  level: 'balanced' | 'extreme' | 'lossless' | 'flatten',
  locale: 'en' | 'ar' = 'en'
): Promise<{ outBuf: Buffer; statusText: string }> {
  await page.goto(locale === 'ar' ? '/ar/compress-pdf' : '/compress-pdf', {
    waitUntil: 'domcontentloaded',
  });
  await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
  await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
    name: fileName,
    mimeType: 'application/pdf',
    buffer: pdfBuffer,
  });

  if (locale === 'en') {
    const labelMap = {
      balanced: /Balanced \(Recommended\)/i,
      extreme: /Maximum Reduction/i,
      lossless: /Lossless Re-encode/i,
      flatten: /Flatten \(Max compression, text not selectable\)/i,
    };
    await page.getByRole('button', { name: labelMap[level] }).click();
    await page.getByRole('button', { name: 'Compress PDF Now' }).click();
    await expect(page.getByRole('button', { name: 'Download PDF File' })).toBeVisible({
      timeout: 45_000,
    });
    const statusText = await page.locator('main').innerText();
    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const outBuf = await readDownloadBuffer(await dlPromise);
    return { outBuf, statusText };
  }

  const arLabelMap = {
    balanced: /متوازن/i,
    extreme: /أقصى تقليل للحجم/i,
    lossless: /إعادة ترميز دون فقدان/i,
    flatten: /تسطيح الصفحات كصور/i,
  };
  await page.getByRole('button', { name: arLabelMap[level] }).click();
  await page.getByRole('button', { name: 'ضغط ملف PDF الآن' }).click();
  await expect(page.getByRole('button', { name: 'تحميل ملف PDF' })).toBeVisible({
    timeout: 45_000,
  });
  const statusText = await page.locator('main').innerText();
  const dlPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'تحميل ملف PDF' }).click();
  const outBuf = await readDownloadBuffer(await dlPromise);
  return { outBuf, statusText };
}

test.describe('Phase C Item 1 (ج1): Real compression benchmark & integrity across 5 PDF types', () => {
  test('1) Scanned / image-only PDF shrinks cleanly in Balanced, Extreme, and Flatten and remains valid', async ({
    page,
  }) => {
    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    const pngScanB64 = await generateCanvasImageBase64(page, {
      width: 1200,
      height: 1500,
      mime: 'image/png',
      seedOffset: 11,
    });
    const jpgScanB64 = await generateCanvasImageBase64(page, {
      width: 2200,
      height: 2800,
      mime: 'image/jpeg',
      quality: 0.96,
      seedOffset: 37,
    });

    const doc = await PDFDocument.create();
    const p1Img = await doc.embedPng(Buffer.from(pngScanB64, 'base64'));
    const p2Img = await doc.embedJpg(Buffer.from(jpgScanB64, 'base64'));
    doc.addPage([595, 842]).drawImage(p1Img, { x: 0, y: 0, width: 595, height: 842 });
    doc.addPage([595, 842]).drawImage(p2Img, { x: 0, y: 0, width: 595, height: 842 });
    const scannedPdf = Buffer.from(await doc.save({ useObjectStreams: false }));

    const balanced = await compressThroughUi(page, scannedPdf, 'scanned-only.pdf', 'balanced');
    const extreme = await compressThroughUi(page, scannedPdf, 'scanned-only.pdf', 'extreme');
    const flatten = await compressThroughUi(page, scannedPdf, 'scanned-only.pdf', 'flatten');

    console.info(
      `[ج1 Scanned] original=${scannedPdf.length} balanced=${balanced.outBuf.length} extreme=${extreme.outBuf.length} flatten=${flatten.outBuf.length}`
    );

    expect(balanced.outBuf.length).toBeLessThan(scannedPdf.length * 0.6);
    expect(extreme.outBuf.length).toBeLessThan(balanced.outBuf.length);
    expect(flatten.outBuf.length).toBeLessThan(scannedPdf.length * 0.6);

    for (const buf of [balanced.outBuf, extreme.outBuf, flatten.outBuf]) {
      const loaded = await PDFDocument.load(buf);
      expect(loaded.getPageCount()).toBe(2);
      expect((await runPdftotext(buf)).trim()).toBe('');
    }
  });

  test('2) Pure vector/text PDF shrinks with object streams when uncompressed and preserves all text', async ({
    page,
  }) => {
    // Uncompressed object stream source (typical word-processor PDF export)
    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.Helvetica);
    for (let i = 1; i <= 6; i++) {
      const p = doc.addPage([612, 792]);
      p.drawRectangle({ x: 40, y: 690, width: 520, height: 48, color: rgb(0.92, 0.95, 0.99) });
      p.drawText(`PURE VECTOR PAGE ${i} - QUARTERLY AUDIT REPORT`, {
        x: 54,
        y: 708,
        size: 14,
        font,
      });
      for (let line = 0; line < 18; line++) {
        p.drawText(`Line ${line + 1} on page ${i}: Deterministic vector line item ${i * 100 + line}`, {
          x: 54,
          y: 650 - line * 28,
          size: 11,
          font,
        });
      }
    }
    const pureTextPdf = Buffer.from(await doc.save({ useObjectStreams: false }));

    const balanced = await compressThroughUi(page, pureTextPdf, 'pure-vector.pdf', 'balanced');
    const lossless = await compressThroughUi(page, pureTextPdf, 'pure-vector.pdf', 'lossless');

    console.info(
      `[ج1 Pure Text] original=${pureTextPdf.length} balanced=${balanced.outBuf.length} lossless=${lossless.outBuf.length}`
    );

    expect(balanced.outBuf.length).toBeLessThanOrEqual(pureTextPdf.length);
    expect(lossless.outBuf.length).toBeLessThanOrEqual(pureTextPdf.length);

    for (const buf of [balanced.outBuf, lossless.outBuf]) {
      const txt = await runPdftotext(buf);
      expect(txt).toContain('PURE VECTOR PAGE 1 - QUARTERLY AUDIT REPORT');
      expect(txt).toContain('PURE VECTOR PAGE 6 - QUARTERLY AUDIT REPORT');
      expect(txt).toContain('Deterministic vector line item 617');
    }
  });

  test('3) Mixed text + images PDF shrinks while preserving text, font, links, and image XObject', async ({
    page,
  }) => {
    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    const imgB64 = await generateCanvasImageBase64(page, {
      width: 1100,
      height: 750,
      mime: 'image/png',
      seedOffset: 73,
    });

    const doc = await PDFDocument.create();
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const pngImg = await doc.embedPng(Buffer.from(imgB64, 'base64'));
    const p1 = doc.addPage([612, 792]);
    p1.drawText('MIXED_DOCUMENT_TEXT_PRESERVATION_CHECK', { x: 48, y: 740, size: 15, font: bold });
    p1.drawImage(pngImg, { x: 48, y: 180, width: 516, height: 350 });

    const linkAnnot = doc.context.obj({
      Type: 'Annot',
      Subtype: 'Link',
      Rect: [48, 725, 420, 760],
      Border: [0, 0, 0],
      A: {
        Type: 'Action',
        S: 'URI',
        URI: PDFString.of('https://example.org/mixed-doc-link'),
      },
    });
    const linkRef = doc.context.register(linkAnnot);
    p1.node.set(PDFName.of('Annots'), doc.context.obj([linkRef]));
    const mixedPdf = Buffer.from(await doc.save({ useObjectStreams: true }));

    const balanced = await compressThroughUi(page, mixedPdf, 'mixed.pdf', 'balanced');
    const extreme = await compressThroughUi(page, mixedPdf, 'mixed.pdf', 'extreme');

    console.info(
      `[ج1 Mixed] original=${mixedPdf.length} balanced=${balanced.outBuf.length} extreme=${extreme.outBuf.length}`
    );

    expect(balanced.outBuf.length).toBeLessThan(mixedPdf.length * 0.5);
    expect(extreme.outBuf.length).toBeLessThan(balanced.outBuf.length);

    for (const buf of [balanced.outBuf, extreme.outBuf]) {
      expect(await runPdftotext(buf)).toContain('MIXED_DOCUMENT_TEXT_PRESERVATION_CHECK');
      const loaded = await PDFDocument.load(buf);
      const annots = loaded.getPage(0).node.lookup(PDFName.of('Annots')) as any;
      const firstAnnot = loaded.context.lookup(annots.get(0)) as any;
      const action = loaded.context.lookup(firstAnnot.get(PDFName.of('A'))) as any;
      expect(loaded.context.lookup(action.get(PDFName.of('URI')))?.toString()).toContain(
        'https://example.org/mixed-doc-link'
      );
    }
  });

  test('4) Heavy multi-image PDF (Flate PNG + high-res JPEG + RGBA SMask PNG across 5 pages) compresses cleanly without image/SMask corruption', async ({
    page,
  }) => {
    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    const opaquePngB64 = await generateCanvasImageBase64(page, {
      width: 900,
      height: 700,
      mime: 'image/png',
      seedOffset: 5,
    });
    const highResJpgB64 = await generateCanvasImageBase64(page, {
      width: 1900,
      height: 1300,
      mime: 'image/jpeg',
      quality: 0.95,
      seedOffset: 29,
    });
    const rgbaSmaskPngB64 = await generateCanvasImageBase64(page, {
      width: 1200,
      height: 900,
      mime: 'image/png',
      alphaCircle: true,
      seedOffset: 99,
    });

    const doc = await PDFDocument.create();
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    const opaquePng = await doc.embedPng(Buffer.from(opaquePngB64, 'base64'));
    const highResJpg = await doc.embedJpg(Buffer.from(highResJpgB64, 'base64'));
    const smaskPng = await doc.embedPng(Buffer.from(rgbaSmaskPngB64, 'base64'));

    for (let i = 1; i <= 5; i++) {
      const p = doc.addPage([612, 792]);
      p.drawText(`HEAVY MULTI-IMAGE PAGE ${i}`, { x: 42, y: 745, size: 14, font });
      p.drawImage(opaquePng, { x: 42, y: 420, width: 250, height: 195 });
      p.drawImage(highResJpg, { x: 315, y: 420, width: 250, height: 195 });
      if (i === 1) {
        p.drawImage(smaskPng, { x: 140, y: 110, width: 320, height: 240 });
      }
    }
    const heavyPdf = Buffer.from(await doc.save({ useObjectStreams: false }));

    const balanced = await compressThroughUi(page, heavyPdf, 'heavy-multi-image.pdf', 'balanced');
    const extreme = await compressThroughUi(page, heavyPdf, 'heavy-multi-image.pdf', 'extreme');

    console.info(
      `[ج1 Heavy Multi-Image] original=${heavyPdf.length} balanced=${balanced.outBuf.length} extreme=${extreme.outBuf.length}`
    );

    expect(balanced.outBuf.length).toBeLessThan(heavyPdf.length * 0.6);
    expect(extreme.outBuf.length).toBeLessThan(balanced.outBuf.length);

    for (const buf of [balanced.outBuf, extreme.outBuf]) {
      const txt = await runPdftotext(buf);
      expect(txt).toContain('HEAVY MULTI-IMAGE PAGE 1');
      expect(txt).toContain('HEAVY MULTI-IMAGE PAGE 5');

      const loaded = await PDFDocument.load(buf);
      expect(loaded.getPageCount()).toBe(5);

      // Verify any Image XObject with an SMask matches SMask dimensions cleanly
      for (const [, obj] of loaded.context.enumerateIndirectObjects()) {
        if (!(obj instanceof PDFRawStream)) continue;
        if (obj.dict.lookup(PDFName.of('Subtype')) !== PDFName.of('Image')) continue;
        const smaskRef = obj.dict.lookup(PDFName.of('SMask'));
        if (smaskRef instanceof PDFRawStream) {
          const wMain = (obj.dict.lookup(PDFName.of('Width')) as PDFNumber)?.asNumber();
          const hMain = (obj.dict.lookup(PDFName.of('Height')) as PDFNumber)?.asNumber();
          const wMask = (smaskRef.dict.lookup(PDFName.of('Width')) as PDFNumber)?.asNumber();
          const hMask = (smaskRef.dict.lookup(PDFName.of('Height')) as PDFNumber)?.asNumber();
          expect(wMain).toBe(wMask);
          expect(hMain).toBe(hMask);
        }
      }
    }
  });

  test('5) Already-compressed PDF returns exact original bytes and explicit Arabic/English notice', async ({
    page,
  }) => {
    const compactPdf = await createTextPdfBuffer('COMPACT_BASE', 2, (p) => [
      `Already optimized text line on page ${p}.`,
    ]);
    // Ensure input is saved tightly with object streams
    const compactDoc = await PDFDocument.load(compactPdf);
    const tightPdf = Buffer.from(
      await compactDoc.save({ useObjectStreams: true, addDefaultPage: false })
    );

    const arRes = await compressThroughUi(page, tightPdf, 'already-compact.pdf', 'balanced', 'ar');
    console.info(`[ج1 Already Compressed] original=${tightPdf.length} returned=${arRes.outBuf.length}`);
    expect(arRes.statusText).toContain('الملف مضغوط أصلاً');
    expect(arRes.outBuf.equals(tightPdf)).toBe(true);

    const enRes = await compressThroughUi(page, tightPdf, 'already-compact.pdf', 'extreme', 'en');
    expect(enRes.statusText).toContain('File is already compressed');
    expect(enRes.outBuf.equals(tightPdf)).toBe(true);
  });
});
