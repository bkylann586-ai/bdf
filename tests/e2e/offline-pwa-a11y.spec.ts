import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { createTextPdfBuffer, readDownloadBuffer } from './helpers/pdfFixtures';

test.describe('Offline PWA, Mobile/Desktop Layout Overflow, CLS & Accessibility', () => {
  test('Service Worker precaches routes and tools execute 100% offline', async ({
    page,
    context,
  }) => {
    test.setTimeout(120_000);

    // 1. Register /sw.js and populate cache on key routes
    const onlineWarmRoutes = ['/', '/merge-pdf', '/compress-pdf', '/ocr-pdf', '/ar', '/ar/ocr-pdf'];
    await page.goto('/', { waitUntil: 'networkidle' });

    await expect
      .poll(
        async () =>
          page.evaluate(async () => {
            if (!('serviceWorker' in navigator)) return false;
            const reg = await navigator.serviceWorker.ready;
            return Boolean(reg.active);
          }),
        { timeout: 25_000 }
      )
      .toBe(true);

    // Reload once so serviceWorker.controller takes control cleanly
    await page.reload({ waitUntil: 'networkidle' });
    await expect
      .poll(async () => page.evaluate(() => Boolean(navigator.serviceWorker?.controller)))
      .toBe(true);

    for (const r of onlineWarmRoutes.slice(1)) {
      await page.goto(r, { waitUntil: 'networkidle' });
    }

    // Verify app-shell precache excludes heavy on-demand OCR/qpdf/wasm assets
    const precachedUrls = await page.evaluate(async () => {
      const keys = await caches.keys();
      const urls: string[] = [];
      for (const k of keys) {
        if (!k.includes('precache')) continue;
        const cache = await caches.open(k);
        const reqs = await cache.keys();
        urls.push(...reqs.map((req) => new URL(req.url).pathname));
      }
      return urls;
    });
    expect(
      precachedUrls.some((u) => /tesseract|tessdata|qpdf|\.wasm$|pdfjs\/standard_fonts/i.test(u)),
      `Heavy assets must load on demand, not in precache: ${precachedUrls.join(', ')}`
    ).toBe(false);

    // Warm the on-demand Merge PDF engine once while online so CacheFirst stores its JS/Worker chunks
    const warm1 = await createTextPdfBuffer('WARM_ONE', 1);
    const warm2 = await createTextPdfBuffer('WARM_TWO', 1);
    await page.goto('/merge-pdf', { waitUntil: 'networkidle' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles([
      { name: 'warm-1.pdf', mimeType: 'application/pdf', buffer: warm1 },
      { name: 'warm-2.pdf', mimeType: 'application/pdf', buffer: warm2 },
    ]);
    await page.getByRole('button', { name: 'Merge PDFs Now' }).click();
    await page.getByRole('button', { name: 'Download PDF File' }).waitFor({ state: 'visible' });
    await page.waitForLoadState('networkidle');

    // 2. Switch offline and confirm cached routes + real offline PDF Merge work without network
    await context.setOffline(true);

    for (const r of onlineWarmRoutes) {
      const resp = await page.goto(r, { waitUntil: 'domcontentloaded' });
      expect(resp?.status(), `Offline status for ${r}`).toBe(200);
      await expect(page.locator('h1')).toBeVisible();
    }

    // Functional offline execution on /merge-pdf
    const pdf1 = await createTextPdfBuffer('OFFLINE_ONE', 1);
    const pdf2 = await createTextPdfBuffer('OFFLINE_TWO', 1);
    await page.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles([
      { name: 'offline-1.pdf', mimeType: 'application/pdf', buffer: pdf1 },
      { name: 'offline-2.pdf', mimeType: 'application/pdf', buffer: pdf2 },
    ]);
    await page.getByRole('button', { name: 'Merge PDFs Now' }).click();
    const dlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download PDF File' }).click();
    const mergedOffline = await readDownloadBuffer(await dlPromise);
    const outDoc = await PDFDocument.load(mergedOffline);
    expect(outDoc.getPageCount()).toBe(2);

    await context.setOffline(false);
  });

  test('Mobile (390x844) & Desktop (1350x940) zero horizontal overflow, DropZone bounds, CLS < 0.1, keyboard nav & labels', async ({
    page,
  }) => {
    const checkRoutes = ['/', '/merge-pdf', '/redact-pdf', '/ar', '/ar/merge-pdf', '/ar/redact-pdf'];
    const viewports = [
      { name: 'mobile', width: 390, height: 844 },
      { name: 'desktop', width: 1350, height: 940 },
    ];

    await page.addInitScript(() => {
      (window as unknown as { __clsValue?: number }).__clsValue = 0;
      try {
        const po = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as Array<{
            hadRecentInput?: boolean;
            value?: number;
          }>) {
            if (!entry.hadRecentInput) {
              (window as unknown as { __clsValue: number }).__clsValue += entry.value || 0;
            }
          }
        });
        po.observe({ type: 'layout-shift', buffered: true });
      } catch {
        // PerformanceObserver unavailable
      }
    });

    for (const vp of viewports) {
      await page.setViewportSize({ width: vp.width, height: vp.height });

      for (const route of checkRoutes) {
        await page.goto(route, { waitUntil: 'networkidle' });
        await page.evaluate(() => {
          (window as unknown as { __clsValue?: number }).__clsValue = 0;
        });
        await page.waitForTimeout(250);

        const layoutStats = await page.evaluate(() => {
          const docEl = document.documentElement;
          const dropzone = document.querySelector('[data-dropzone="true"]');
          const dzRect = dropzone ? dropzone.getBoundingClientRect() : null;
          return {
            scrollWidth: docEl.scrollWidth,
            innerWidth: window.innerWidth,
            dzOverflow: dzRect ? dzRect.right > window.innerWidth + 1 || dzRect.left < -1 : false,
            cls: (window as unknown as { __clsValue?: number }).__clsValue || 0,
          };
        });

        expect(
          layoutStats.scrollWidth,
          `${vp.name} horizontal overflow on ${route}`
        ).toBeLessThanOrEqual(layoutStats.innerWidth);
        expect(
          layoutStats.dzOverflow,
          `${vp.name} DropZone overflow on ${route}`
        ).toBe(false);
        expect(layoutStats.cls, `${vp.name} CLS on ${route}`).toBeLessThan(0.1);
      }
    }

    // Verify DropZone/error status live announcement region renders on invalid upload
    await page.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"] input[type="file"]').setInputFiles({
      name: 'empty.pdf',
      mimeType: 'application/pdf',
      buffer: Buffer.alloc(0),
    });
    await expect(page.locator('[role="alert"], [aria-live]').first()).toBeVisible();

    // Keyboard Tab navigation + form control label check on Financial Form Filler
    await page.setViewportSize({ width: 1350, height: 940 });
    await page.goto('/banking/financial-pdf-form-filler', { waitUntil: 'domcontentloaded' });
    await page.keyboard.press('Tab');
    const firstFocusedTag = await page.evaluate(() => document.activeElement?.tagName || '');
    expect(['A', 'BUTTON', 'INPUT', 'SELECT']).toContain(firstFocusedTag);

    const unlabeledInputs = await page.evaluate(() => {
      const inputs = Array.from(
        document.querySelectorAll('main input:not([type="hidden"]):not([type="file"]), main select, main textarea')
      );
      return inputs
        .filter((el) => {
          const id = el.getAttribute('id');
          const hasLabel = id ? Boolean(document.querySelector(`label[for="${id}"]`)) : false;
          const wrappedByLabel = Boolean(el.closest('label'));
          const aria = Boolean(
            el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')
          );
          return !hasLabel && !wrappedByLabel && !aria;
        })
        .map((el) => el.outerHTML.slice(0, 80));
    });
    expect(unlabeledInputs).toEqual([]);
  });
});
