import { test, expect } from '@playwright/test';
import { createTextPdfBuffer } from './helpers/pdfFixtures';

async function createLargeValidPdfBuffer(targetMb: number): Promise<Buffer> {
  const base = await createTextPdfBuffer('MOBILE_MEMORY_GUARD', 1);
  const targetBytes = targetMb * 1024 * 1024;
  if (base.length >= targetBytes) return base;
  const padSize = targetBytes - base.length;
  // Trailing PDF comment is ignored by PDF parsers while preserving valid %PDF structure
  const pad = Buffer.alloc(padSize, 0x20);
  pad[0] = 0x0a;
  pad[1] = 0x25; // '%'
  return Buffer.concat([base, pad]);
}

test.describe('Phase 2 Item 3: Mobile pre-processing memory guard (fileSize * 4)', () => {
  test('Blocks oversized payload before processing on mobile-low device with clear EN & AR alerts and allows small PDFs', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Mobile/15E148 Safari/604.1',
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });

    const page = await context.newPage();
    await page.addInitScript(() => {
      Object.defineProperty(navigator, 'deviceMemory', {
        get: () => 1,
        configurable: true,
      });

      const stats = { workerSpawns: 0 };
      (window as any).__guardWorkerStats = stats;
      const NativeWorker = window.Worker;
      const CountingWorker = function (
        this: Worker,
        scriptURL: string | URL,
        options?: WorkerOptions
      ) {
        stats.workerSpawns++;
        return new NativeWorker(scriptURL, options);
      } as unknown as typeof Worker;
      CountingWorker.prototype = NativeWorker.prototype;
      window.Worker = CountingWorker;
    });

    try {
      // 45 MB PDF exceeds the unified mobile-low (1 GB RAM) cap: 40 MB file limit / 160 MB RAM @ 4×
      const heavyPdf = await createLargeValidPdfBuffer(45);

      // 1) English Compress PDF route — DropZone guard blocks immediately before processing or spawning workers
      await page.goto('/compress-pdf', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('[data-dropzone="true"][data-hydrated="true"]')).toContainText(/Up to 40 MB \(160 MB RAM @ 4×/);
      await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
        name: 'heavy-mobile.pdf',
        mimeType: 'application/pdf',
        buffer: heavyPdf,
      });

      const enAlert = page.locator('[role="alert"]').first();
      await expect(enAlert).toBeVisible();
      await expect(enAlert).toContainText(/40 MB.*160 MB RAM @ 4×/);

      // 2) Arabic Split PDF route — DropZone guard blocks immediately with localized alert
      await page.goto('/ar/split-pdf', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('[data-dropzone="true"][data-hydrated="true"]')).toContainText(/حتى 40 MB \(160 MB RAM عند 4×/);
      await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
        name: 'heavy-mobile-ar.pdf',
        mimeType: 'application/pdf',
        buffer: heavyPdf,
      });

      const arAlert = page.locator('[role="alert"]').first();
      await expect(arAlert).toBeVisible();
      await expect(arAlert).toContainText(/40 MB.*160 MB RAM عند 4×/);

      // Memory guard must stop before spawning any heavy processing Web Worker
      const spawnsAfterBlocked = await page.evaluate(
        () => (window as any).__guardWorkerStats.workerSpawns
      );
      expect(spawnsAfterBlocked).toBe(0);

      // 3) Small normal PDF (under 4x RAM cap) must still process normally on mobile
      const smallPdf = await createTextPdfBuffer('MOBILE_SMALL_OK', 2);
      await page.goto('/split-pdf', { waitUntil: 'domcontentloaded' });
      await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
        name: 'small-mobile.pdf',
        mimeType: 'application/pdf',
        buffer: smallPdf,
      });
      await page.locator('#pageRangeInput').fill('1');
      await page.getByRole('button', { name: 'Extract Selected Pages' }).click();
      await expect(page.getByRole('button', { name: 'Download PDF File' })).toBeVisible();
    } finally {
      await context.close();
    }
  });
});
