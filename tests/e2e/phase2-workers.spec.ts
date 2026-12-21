import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import {
  createRasterImageBuffer,
  createScannedOcrPdfBuffer,
  createTextPdfBuffer,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

test.describe('Phase 2 Item 2: Web Workers for Merge, Split, Compress, and Images-to-PDF', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      const stats = {
        createdUrls: [] as string[],
        terminateCalls: 0,
        progressEvents: 0,
      };
      (window as any).__workerTelemetry = stats;

      const NativeWorker = window.Worker;
      const WrappedWorker = function (
        this: Worker,
        scriptURL: string | URL,
        options?: WorkerOptions
      ) {
        const urlStr = typeof scriptURL === 'string' ? scriptURL : scriptURL.toString();
        stats.createdUrls.push(urlStr);
        const instance = new NativeWorker(scriptURL, options);

        instance.addEventListener('message', (ev: MessageEvent) => {
          if (ev?.data?.type === 'progress') {
            stats.progressEvents++;
          }
        });

        const origTerminate = instance.terminate.bind(instance);
        instance.terminate = () => {
          stats.terminateCalls++;
          origTerminate();
        };

        return instance;
      } as unknown as typeof Worker;

      WrappedWorker.prototype = NativeWorker.prototype;
      window.Worker = WrappedWorker;
    });
  });

  test('Executes Merge, Split, Compress (including Flatten), and Images-to-PDF inside Web Workers with progress messages', async ({
    page,
  }) => {
    // 1) Merge PDF inside Worker
    const pdfA = await createTextPdfBuffer('WORKER_A', 2);
    const pdfB = await createTextPdfBuffer('WORKER_B', 2);

    await page.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles([
      { name: 'wa.pdf', mimeType: 'application/pdf', buffer: pdfA },
      { name: 'wb.pdf', mimeType: 'application/pdf', buffer: pdfB },
    ]);
    await page.getByRole('button', { name: 'Merge PDFs Now' }).click();
    const mergeDl = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PDF File' }).click(),
    ]).then(([dl]) => dl);
    const mergeBuf = await readDownloadBuffer(mergeDl);
    expect((await PDFDocument.load(mergeBuf)).getPageCount()).toBe(4);

    const mergeTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(mergeTelemetry.createdUrls.some((u: string) => u.includes('pdfProcessing.worker'))).toBe(true);
    expect(mergeTelemetry.progressEvents).toBeGreaterThan(0);

    // 2) Split PDF inside Worker
    await page.goto('/split-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'split-src.pdf',
      mimeType: 'application/pdf',
      buffer: mergeBuf,
    });
    await page.locator('#pageRangeInput').fill('2-3');
    await page.getByRole('button', { name: 'Extract Selected Pages' }).click();
    const splitDl = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PDF File' }).click(),
    ]).then(([dl]) => dl);
    const splitTxt = await runPdftotext(await readDownloadBuffer(splitDl));
    expect(splitTxt).toContain('WORKER_A PAGE 2');
    expect(splitTxt).toContain('WORKER_B PAGE 1');

    const splitTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(splitTelemetry.createdUrls.some((u: string) => u.includes('pdfProcessing.worker'))).toBe(true);

    // 3) Compress PDF (Balanced + Flatten) inside Worker
    await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
    const scanPdf = await createScannedOcrPdfBuffer(page, ['WORKER COMPRESS SAMPLE'], 'en');
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'worker-compress.pdf',
      mimeType: 'application/pdf',
      buffer: scanPdf,
    });
    await page.getByRole('button', { name: /Flatten \(Max compression, text not selectable\)/i }).click();
    await page.getByRole('button', { name: 'Compress PDF Now' }).click();
    const compressDl = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PDF File' }).click(),
    ]).then(([dl]) => dl);
    const compressedDoc = await PDFDocument.load(await readDownloadBuffer(compressDl));
    expect(compressedDoc.getPageCount()).toBe(1);

    const compressTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(compressTelemetry.createdUrls.some((u: string) => u.includes('pdfProcessing.worker'))).toBe(true);

    // 4) Images to PDF (JPG + WebP) inside Worker
    await page.goto('/images-to-pdf', { waitUntil: 'domcontentloaded' });
    const jpgBuf = await createRasterImageBuffer(page, 'image/jpeg', 'W_JPG');
    const webpBuf = await createRasterImageBuffer(page, 'image/webp', 'W_WEBP');
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles([
      { name: 'w1.jpg', mimeType: 'image/jpeg', buffer: jpgBuf },
      { name: 'w2.webp', mimeType: 'image/webp', buffer: webpBuf },
    ]);
    await page.getByRole('button', { name: 'Convert Images to PDF' }).click();
    const imgDl = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PDF File' }).click(),
    ]).then(([dl]) => dl);
    const imgDoc = await PDFDocument.load(await readDownloadBuffer(imgDl));
    expect(imgDoc.getPageCount()).toBe(2);

    const imgTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(imgTelemetry.createdUrls.some((u: string) => u.includes('pdfProcessing.worker'))).toBe(true);
  });

  test('Clicking Cancel immediately invokes worker.terminate() and returns tool to ready state', async ({
    page,
  }) => {
    const bigBatchPdf = await createTextPdfBuffer('CANCEL_BATCH', 4);
    const filesPayload = Array.from({ length: 12 }, (_, idx) => ({
      name: `doc-${idx + 1}.pdf`,
      mimeType: 'application/pdf',
      buffer: bigBatchPdf,
    }));

    await page.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles(filesPayload);

    const terminateBefore = await page.evaluate(
      () => (window as any).__workerTelemetry.terminateCalls
    );
    expect(terminateBefore).toBe(0);

    await page.getByRole('button', { name: 'Merge PDFs Now' }).click();

    const cancelBtn = page.getByRole('button', { name: /Cancel/i });
    await expect(cancelBtn).toBeVisible();
    await cancelBtn.click();

    // UI returns immediately to idle queue with cancellation message
    await expect(page.locator('[role="alert"]')).toContainText(/cancelled/i);
    await expect(page.getByRole('button', { name: 'Merge PDFs Now' })).toBeVisible();

    const telemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(telemetry.createdUrls.some((u: string) => u.includes('pdfProcessing.worker'))).toBe(true);
    expect(telemetry.terminateCalls).toBeGreaterThanOrEqual(1);
  });

  test('ج2: Executes Watermark and Add Page Numbers inside Web Workers (EN + AR) with progress events and immediate cancel termination', async ({
    page,
  }) => {
    const samplePdf = await createTextPdfBuffer('WORKER_STAMP', 4);

    // 1) Watermark PDF in Arabic inside Worker
    await page.goto('/ar/watermark-pdf', { waitUntil: 'networkidle' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'watermark-ar.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });
    await page.locator('#watermarkTextInput').fill('سري للغاية');
    await page.getByRole('button', { name: 'تطبيق العلامة المائية' }).click();
    const wmDl = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'تحميل ملف PDF' }).click(),
    ]).then(([dl]) => dl);
    const wmDoc = await PDFDocument.load(await readDownloadBuffer(wmDl));
    expect(wmDoc.getPageCount()).toBe(4);

    const wmTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(wmTelemetry.createdUrls.some((u: string) => u.includes('pdfProcessing.worker'))).toBe(true);
    expect(wmTelemetry.progressEvents).toBeGreaterThan(0);

    // 2) Add Page Numbers inside Worker
    await page.goto('/add-page-numbers', { waitUntil: 'networkidle' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'numbers-en.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });
    await page.getByRole('button', { name: 'Add Page Numbers Now' }).click();
    const numDl = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: 'Download PDF File' }).click(),
    ]).then(([dl]) => dl);
    const numTxt = await runPdftotext(await readDownloadBuffer(numDl));
    expect(numTxt).toContain('Page 1 of 4');
    expect(numTxt).toContain('Page 4 of 4');

    const numTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(numTelemetry.createdUrls.some((u: string) => u.includes('pdfProcessing.worker'))).toBe(true);
    expect(numTelemetry.progressEvents).toBeGreaterThan(0);

    // 3) Cancel mid-processing on multi-file Watermark batch immediately terminates worker
    const multiPayload = Array.from({ length: 10 }, (_, idx) => ({
      name: `wm-${idx + 1}.pdf`,
      mimeType: 'application/pdf',
      buffer: samplePdf,
    }));
    await page.goto('/watermark-pdf', { waitUntil: 'networkidle' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles(multiPayload);
    await page.getByRole('button', { name: /Watermark 10 PDFs Sequentially/i }).click();

    const cancelBtn = page.getByRole('button', { name: /Cancel/i });
    await expect(cancelBtn).toBeVisible();
    await cancelBtn.click();

    await expect(page.locator('[role="alert"]')).toContainText(/cancelled/i);
    const cancelTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(cancelTelemetry.terminateCalls).toBeGreaterThanOrEqual(1);
  });

  test('ج3: Safari fallback succeeds for Compress (Balanced + Flatten) and Images-to-PDF (WebP) when OffscreenCanvas/createImageBitmap are missing or 2D context is null', async ({
    browser,
  }) => {
    const context = await browser.newContext();
    await context.addInitScript(() => {
      Object.defineProperty(window, 'OffscreenCanvas', {
        value: undefined,
        configurable: true,
        writable: true,
      });
      Object.defineProperty(window, 'createImageBitmap', {
        value: undefined,
        configurable: true,
        writable: true,
      });
    });

    const page = await context.newPage();
    try {
      // 1) Compress PDF Balanced & Flatten via main-thread DOM Canvas fallback
      await page.goto('/compress-pdf', { waitUntil: 'networkidle' });
      const noisyPngB64 = await page.evaluate(async () => {
        const canvas = document.createElement('canvas');
        canvas.width = 900;
        canvas.height = 600;
        const ctx = canvas.getContext('2d')!;
        const imgData = ctx.createImageData(canvas.width, canvas.height);
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < canvas.width; x++) {
            const idx = (y * canvas.width + x) * 4;
            imgData.data[idx] = (x * 7 + y * 3) & 255;
            imgData.data[idx + 1] = ((x * 5) ^ (y * 11)) & 255;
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
      const scanDoc = await PDFDocument.create();
      const scanImg = await scanDoc.embedPng(Buffer.from(noisyPngB64, 'base64'));
      scanDoc.addPage([595, 842]).drawImage(scanImg, { x: 0, y: 0, width: 595, height: 842 });
      const scanPdf = Buffer.from(await scanDoc.save());

      await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
        name: 'safari-balanced.pdf',
        mimeType: 'application/pdf',
        buffer: scanPdf,
      });
      await page.getByRole('button', { name: /Balanced \(Recommended\)/i }).click();
      await page.getByRole('button', { name: 'Compress PDF Now' }).click();
      const balDl = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Download PDF File' }).click(),
      ]).then(([dl]) => dl);
      const balBuf = await readDownloadBuffer(balDl);
      expect(balBuf.length).toBeLessThan(scanPdf.length * 0.5);
      expect((await PDFDocument.load(balBuf)).getPageCount()).toBe(1);

      await page.goto('/compress-pdf', { waitUntil: 'networkidle' });
      await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
        name: 'safari-flatten.pdf',
        mimeType: 'application/pdf',
        buffer: scanPdf,
      });
      await page.getByRole('button', { name: /Flatten \(Max compression, text not selectable\)/i }).click();
      await page.getByRole('button', { name: 'Compress PDF Now' }).click();
      const flatDl = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Download PDF File' }).click(),
      ]).then(([dl]) => dl);
      expect((await PDFDocument.load(await readDownloadBuffer(flatDl))).getPageCount()).toBe(1);

      // 2) Images to PDF (WebP + PNG) via main-thread DOM Canvas/Image fallback
      await page.goto('/images-to-pdf', { waitUntil: 'networkidle' });
      const webpBuf = await createRasterImageBuffer(page, 'image/webp', 'SAFARI_WEBP');
      const pngBuf = await createRasterImageBuffer(page, 'image/png', 'SAFARI_PNG');
      await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles([
        { name: 'safari.webp', mimeType: 'image/webp', buffer: webpBuf },
        { name: 'safari.png', mimeType: 'image/png', buffer: pngBuf },
      ]);
      await page.getByRole('button', { name: 'Convert Images to PDF' }).click();
      const imgDl = await Promise.all([
        page.waitForEvent('download'),
        page.getByRole('button', { name: 'Download PDF File' }).click(),
      ]).then(([dl]) => dl);
      expect((await PDFDocument.load(await readDownloadBuffer(imgDl))).getPageCount()).toBe(2);
    } finally {
      await context.close();
    }
  });

  test('ج4: Compress -> mid-processing Cancel -> immediate Retry on the exact same queued File preserves intact bytes without ArrayBuffer detachment', async ({
    page,
  }) => {
    await page.goto('/compress-pdf', { waitUntil: 'networkidle' });

    // Create a multi-image heavy PDF (8 pages) so compression takes long enough to cancel mid-worker execution
    const pngBase64 = await page.evaluate(async () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1100;
      canvas.height = 800;
      const ctx = canvas.getContext('2d')!;
      const imgData = ctx.createImageData(canvas.width, canvas.height);
      for (let y = 0; y < canvas.height; y++) {
        for (let x = 0; x < canvas.width; x++) {
          const idx = (y * canvas.width + x) * 4;
          imgData.data[idx] = (x * 13 + y * 5) & 255;
          imgData.data[idx + 1] = ((x * 7) ^ (y * 17)) & 255;
          imgData.data[idx + 2] = ((x + y) * 19) & 255;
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

    const heavyDoc = await PDFDocument.create();
    const imgBytes = Buffer.from(pngBase64, 'base64');
    for (let i = 1; i <= 8; i++) {
      const embedded = await heavyDoc.embedPng(imgBytes);
      const p = heavyDoc.addPage([595, 842]);
      p.drawText(`CANCEL_RETRY_PAGE_${i}`, { x: 40, y: 790, size: 14 });
      p.drawImage(embedded, { x: 40, y: 180, width: 515, height: 375 });
    }
    const heavyPdf = Buffer.from(await heavyDoc.save({ useObjectStreams: false }));

    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'retry-heavy.pdf',
      mimeType: 'application/pdf',
      buffer: heavyPdf,
    });

    // Click Compress, wait until worker has emitted at least 1 progress event (active processing), then Cancel
    await page.getByRole('button', { name: 'Compress PDF Now' }).click();
    const cancelBtn = page.getByRole('button', { name: /Cancel/i });
    await expect(cancelBtn).toBeVisible();
    await page.waitForFunction(
      () => (window as any).__workerTelemetry?.progressEvents >= 1,
      null,
      { timeout: 15_000 }
    );
    await cancelBtn.click();

    await expect(page.locator('[role="alert"]')).toContainText(/cancelled/i);
    await expect(page.getByRole('button', { name: 'Compress PDF Now' })).toBeVisible();

    const afterCancelTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(afterCancelTelemetry.terminateCalls).toBeGreaterThanOrEqual(1);
    const workersBeforeRetry = afterCancelTelemetry.createdUrls.length;

    // Immediately retry compression on the EXACT same File object without re-uploading
    await page.getByRole('button', { name: 'Compress PDF Now' }).click();
    await expect(page.getByRole('button', { name: 'Download PDF File' })).toBeVisible({
      timeout: 45_000,
    });

    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const outBuf = await readDownloadBuffer(await dlPromise);

    // Output must be valid, compressed smaller than original, and preserve all 8 pages + text
    expect(outBuf.length).toBeLessThan(heavyPdf.length * 0.75);
    const outDoc = await PDFDocument.load(outBuf);
    expect(outDoc.getPageCount()).toBe(8);
    const extracted = await runPdftotext(outBuf);
    expect(extracted).toContain('CANCEL_RETRY_PAGE_1');
    expect(extracted).toContain('CANCEL_RETRY_PAGE_8');

    const afterRetryTelemetry = await page.evaluate(() => (window as any).__workerTelemetry);
    expect(afterRetryTelemetry.createdUrls.length).toBeGreaterThan(workersBeforeRetry);
    expect(afterRetryTelemetry.progressEvents).toBeGreaterThan(afterCancelTelemetry.progressEvents);
  });
});
