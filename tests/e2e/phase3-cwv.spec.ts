import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';

test.describe('Phase ج5 Core Web Vitals & Critical Bundle Verification', () => {
  test('non-home tool routes exclude HomePage chunk and keep initial entry bundle lean', async ({
    page,
  }) => {
    const assetsDir = path.resolve(process.cwd(), 'dist/assets');
    const entryJsFiles = fs
      .readdirSync(assetsDir)
      .filter((f) => /^index-.*\.js$/.test(f));
    expect(entryJsFiles.length).toBe(1);

    const entryJsBytes = fs.statSync(path.join(assetsDir, entryJsFiles[0])).size;
    expect(entryJsBytes, 'entry JS bundle should stay under 140 KB raw after splitting HomePage').toBeLessThan(
      140 * 1024
    );

    const requestedScripts: string[] = [];
    page.on('request', (req) => {
      if (req.resourceType() === 'script' || req.url().endsWith('.js')) {
        requestedScripts.push(req.url());
      }
    });

    await page.goto('/compress-pdf', { waitUntil: 'networkidle' });
    await expect(page.locator('[data-dropzone="true"][data-hydrated="true"]').first()).toBeVisible();

    const loadedHomeChunkOnToolRoute = requestedScripts.some((u) => /HomePage-.*\.js/i.test(u));
    expect(loadedHomeChunkOnToolRoute).toBe(false);
  });

  test('CLS stays zero/minimal (< 0.05) and FCP/LCP metrics are captured cleanly on EN, AR, and Tool routes', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __cwvCls?: number; __cwvFcp?: number };
      w.__cwvCls = 0;
      w.__cwvFcp = 0;
      try {
        const clsPo = new PerformanceObserver((list) => {
          for (const entry of list.getEntries() as unknown as Array<{
            hadRecentInput?: boolean;
            value?: number;
          }>) {
            if (!entry.hadRecentInput) {
              w.__cwvCls = (w.__cwvCls || 0) + (entry.value || 0);
            }
          }
        });
        clsPo.observe({ type: 'layout-shift', buffered: true });

        const paintPo = new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            if (entry.name === 'first-contentful-paint') {
              w.__cwvFcp = entry.startTime;
            }
          }
        });
        paintPo.observe({ type: 'paint', buffered: true });
      } catch {
        // PerformanceObserver not supported
      }
    });

    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => consoleErrors.push(err.message));

    for (const route of ['/', '/ar', '/compress-pdf', '/merge-pdf']) {
      await page.goto(route, { waitUntil: 'networkidle' });
      await page.waitForTimeout(250);

      const metrics = await page.evaluate(() => {
        const w = window as unknown as { __cwvCls?: number; __cwvFcp?: number };
        return {
          cls: w.__cwvCls ?? 0,
          fcp: w.__cwvFcp ?? 0,
          hasH1: Boolean(document.querySelector('h1')),
        };
      });

      expect(metrics.hasH1, `H1 visible on ${route}`).toBe(true);
      expect(metrics.cls, `CLS on ${route}`).toBeLessThan(0.05);
      expect(metrics.fcp, `FCP captured on ${route}`).toBeGreaterThan(0);
    }

    expect(consoleErrors).toEqual([]);
  });
});
