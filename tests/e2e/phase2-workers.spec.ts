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
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles([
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
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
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
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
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
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles([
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
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles(filesPayload);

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
});
