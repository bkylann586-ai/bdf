import { test, expect } from '@playwright/test';

test.describe('Phase 3 Item 0: Unified memory guard limit parity across DropZone, tool pages & FAQs', () => {
  test('Desktop and mobile tiers display identical DropZone, tool-page, and Home FAQ caps', async ({
    browser,
  }) => {
    // Desktop 8 GB+ -> 250 MB / 1000 MB RAM @ 4x
    const desktopCtx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
    });
    const desktopPage = await desktopCtx.newPage();
    await desktopPage.addInitScript(() => {
      Object.defineProperty(navigator, 'deviceMemory', {
        get: () => 8,
        configurable: true,
      });
    });

    try {
      await desktopPage.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
      await expect(desktopPage.locator('[data-dropzone="true"]')).toContainText(
        /Up to 250 MB \(1000 MB RAM @ 4× · Desktop\)/
      );
      await expect(desktopPage.locator('main')).toContainText(/150–250 MB/);
      await expect(desktopPage.locator('main')).toContainText(/40–80 MB/);

      await desktopPage.goto('/', { waitUntil: 'domcontentloaded' });
      await expect(desktopPage.locator('main')).toContainText(/150–250 MB/);
      await expect(desktopPage.locator('main')).toContainText(/600–1000 MB RAM @ 4×/);
      await expect(desktopPage.locator('main')).toContainText(/40–80 MB/);

      await desktopPage.goto('/ar', { waitUntil: 'domcontentloaded' });
      await expect(desktopPage.locator('main')).toContainText(/150–250 MB/);
      await expect(desktopPage.locator('main')).toContainText(/40–80 MB/);
    } finally {
      await desktopCtx.close();
    }

    // Mobile 2 GB RAM -> 50 MB / 200 MB RAM @ 4x
    const mobile2GbCtx = await browser.newContext({
      userAgent:
        'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
      viewport: { width: 390, height: 844 },
      hasTouch: true,
    });
    const mobile2GbPage = await mobile2GbCtx.newPage();
    await mobile2GbPage.addInitScript(() => {
      Object.defineProperty(navigator, 'deviceMemory', {
        get: () => 2,
        configurable: true,
      });
    });

    try {
      await mobile2GbPage.goto('/ar/compress-pdf', { waitUntil: 'domcontentloaded' });
      await expect(mobile2GbPage.locator('[data-dropzone="true"]')).toContainText(
        /حتى 50 MB \(200 MB RAM عند 4× · هاتف\)/
      );
    } finally {
      await mobile2GbCtx.close();
    }
  });
});
