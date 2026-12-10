import { test, expect } from '@playwright/test';
import { createTextPdfBuffer } from './helpers/pdfFixtures';

test.describe('Phase D3 (د3): Sticky Mobile Tool Action Bar & Compact Above-the-Fold Homepage', () => {
  test('1) Mobile tool action bar sticks cleanly within <= 15% sticky height cap with zero horizontal overflow', async ({
    page,
  }) => {
    const samplePdf = await createTextPdfBuffer('MOBILE_STICKY', 3);

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/split-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor({ timeout: 15_000 });
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'sticky-check.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    const actionBar = page.locator('[data-tool-action-bar="true"]');
    await expect(actionBar).toBeVisible();

    const headerHeight = await page
      .locator('header')
      .evaluate((el) => el.getBoundingClientRect().height);
    const barStyleAndBox = await actionBar.evaluate((el) => {
      const style = window.getComputedStyle(el);
      const rect = el.getBoundingClientRect();
      return { position: style.position, bottom: style.bottom, height: rect.height };
    });

    expect(barStyleAndBox.position).toBe('sticky');
    expect(barStyleAndBox.bottom).toBe('0px');
    expect(headerHeight + barStyleAndBox.height).toBeLessThanOrEqual(844 * 0.15 + 2);

    // Scroll to top of tool card and verify sticky bar pins near viewport bottom
    await page.evaluate(() => window.scrollTo(0, 120));
    const scrolledBox = await actionBar.boundingBox();
    expect(scrolledBox).not.toBeNull();
    expect(scrolledBox!.y + scrolledBox!.height).toBeLessThanOrEqual(846);

    // Zero horizontal overflow and zero inline style= attributes
    const overflowAndStyles = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      inlineStyleCount: document.querySelectorAll('[style]').length,
    }));
    expect(overflowAndStyles.scrollWidth).toBeLessThanOrEqual(overflowAndStyles.innerWidth);
    expect(overflowAndStyles.inlineStyleCount).toBe(0);
  });

  test('2) Homepage above-the-fold hero is compact on Desktop (1350x940) and Mobile (390x844) in EN & AR', async ({
    page,
  }) => {
    // Desktop check: Hero + Toolkit discovery visible cleanly above the fold
    await page.setViewportSize({ width: 1350, height: 940 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    const heroBox = await page.locator('section.bg-pq-hero').boundingBox();
    const toolkitBox = await page.locator('#toolkit h2').boundingBox();
    expect(heroBox).not.toBeNull();
    expect(toolkitBox).not.toBeNull();
    expect(heroBox!.height).toBeLessThan(480);
    expect(toolkitBox!.y).toBeLessThan(940);

    // Mobile EN & AR check: Quick Drop button sits completely above 844px fold without horizontal scroll
    for (const route of ['/', '/ar']) {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(route, { waitUntil: 'domcontentloaded' });

      const heroMobileBox = await page.locator('section.bg-pq-hero').boundingBox();
      expect(heroMobileBox).not.toBeNull();
      expect(heroMobileBox!.y + heroMobileBox!.height).toBeLessThan(844);

      const dims = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        inlineStyleCount: document.querySelectorAll('[style]').length,
      }));
      expect(dims.scrollWidth).toBeLessThanOrEqual(dims.innerWidth);
      expect(dims.inlineStyleCount).toBe(0);
    }
  });
});
