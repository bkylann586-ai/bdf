import { test, expect } from '@playwright/test';
import { createRasterImageBuffer, createTextPdfBuffer } from './helpers/pdfFixtures';

test.describe('Home page always-visible categories & compatible file action panel', () => {
  test('EN & AR show all tool categories below the upload box without clicking on desktop and mobile', async ({
    page,
  }) => {
    for (const vp of [
      { width: 1350, height: 940 },
      { width: 390, height: 844 },
    ]) {
      await page.setViewportSize(vp);
      for (const route of ['/', '/ar']) {
        await page.goto(route, { waitUntil: 'domcontentloaded' });

        const hero = page.locator('section.bg-pq-hero');
        const categories = page.locator('[data-tool-categories="true"]');
        await expect(hero).toBeVisible();
        await expect(categories).toBeVisible();

        for (const cat of ['organize', 'edit', 'optimize', 'convert', 'banking']) {
          await expect(categories.locator(`[data-category-section="${cat}"]`)).toBeVisible();
        }

        const layout = await page.evaluate(() => {
          const heroEl = document.querySelector('section.bg-pq-hero');
          const toolkitEl = document.querySelector('#toolkit');
          const heroRect = heroEl?.getBoundingClientRect();
          const toolkitRect = toolkitEl?.getBoundingClientRect();
          return {
            heroBottom: heroRect?.bottom ?? 0,
            toolkitTop: toolkitRect?.top ?? 0,
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
            inlineStyles: document.querySelectorAll('[style]').length,
          };
        });

        // Categories section starts directly below the hero/upload box without overlap
        expect(layout.toolkitTop).toBeGreaterThanOrEqual(layout.heroBottom - 1);
        expect(layout.scrollWidth).toBeLessThanOrEqual(layout.innerWidth);
        expect(layout.inlineStyles).toBe(0);
      }
    }
  });

  test('Sample PDF, single PDF, multi PDF, and image load compatible-only panel with close button and zero mobile overlap', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });

    // 1. Sample PDF triggers the panel with exact title & compatible-only tools
    await page.getByRole('button', { name: 'Try with a Sample PDF' }).click();
    const panel = page.locator('[data-file-action-panel="true"]');
    await expect(panel).toBeVisible({ timeout: 15_000 });
    await expect(panel.locator('#file-action-panel-title')).toHaveText(
      'What do you want to do with this file?'
    );

    // Compatible single-PDF tools are shown
    await expect(panel.locator('[data-compatible-tool="split-pdf"]')).toBeVisible();
    await expect(panel.locator('[data-compatible-tool="compress-pdf"]')).toBeVisible();
    await expect(panel.locator('[data-compatible-tool="redact-pdf"]')).toBeVisible();

    // Incompatible tools are NOT shown
    await expect(panel.locator('[data-compatible-tool="merge-pdf"]')).toHaveCount(0);
    await expect(panel.locator('[data-compatible-tool="compare-pdfs"]')).toHaveCount(0);
    await expect(panel.locator('[data-compatible-tool="images-to-pdf"]')).toHaveCount(0);
    await expect(panel.locator('[data-compatible-tool="markdown-to-pdf"]')).toHaveCount(0);
    await expect(panel.locator('[data-compatible-tool="financial-pdf-form-filler"]')).toHaveCount(0);

    // Verify zero overlap between panel and categories behind/below it on mobile, and zero horizontal overflow
    const sampleLayout = await page.evaluate(() => {
      const panelRect = document.querySelector('[data-file-action-panel="true"]')?.getBoundingClientRect();
      const toolkitRect = document.querySelector('#toolkit')?.getBoundingClientRect();
      return {
        panelPos: panelRect ? getComputedStyle(document.querySelector('[data-file-action-panel="true"]')!).position : '',
        panelBottom: panelRect?.bottom ?? 0,
        toolkitTop: toolkitRect?.top ?? 0,
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        inlineStyles: document.querySelectorAll('[style]').length,
      };
    });
    expect(sampleLayout.panelPos).toBe('relative');
    expect(sampleLayout.toolkitTop).toBeGreaterThanOrEqual(sampleLayout.panelBottom - 1);
    expect(sampleLayout.scrollWidth).toBeLessThanOrEqual(sampleLayout.innerWidth);
    expect(sampleLayout.inlineStyles).toBe(0);

    // Close button dismisses panel cleanly
    await panel.locator('[data-close-action-panel="true"]').click();
    await expect(panel).toHaveCount(0);

    // 2. Two PDFs show multi-PDF compatible tools only (merge & compare included, split excluded)
    const pdf1 = await createTextPdfBuffer('ONE', 1);
    const pdf2 = await createTextPdfBuffer('TWO', 1);
    const fileInput = page.locator('section.bg-pq-hero input[type="file"]');
    await fileInput.setInputFiles([
      { name: 'one.pdf', mimeType: 'application/pdf', buffer: pdf1 },
      { name: 'two.pdf', mimeType: 'application/pdf', buffer: pdf2 },
    ]);
    await expect(panel).toBeVisible();
    await expect(panel.locator('#file-action-panel-title')).toHaveText(
      'What do you want to do with these files?'
    );
    await expect(panel.locator('[data-compatible-tool="merge-pdf"]')).toBeVisible();
    await expect(panel.locator('[data-compatible-tool="compare-pdfs"]')).toBeVisible();
    await expect(panel.locator('[data-compatible-tool="split-pdf"]')).toHaveCount(0);
    await expect(panel.locator('[data-compatible-tool="images-to-pdf"]')).toHaveCount(0);
    await panel.locator('[data-close-action-panel="true"]').click();
    await expect(panel).toHaveCount(0);

    // 3. Image only shows Images to PDF exclusively
    const jpgBuf = await createRasterImageBuffer(page, 'image/jpeg', 'HOME_IMG');
    await fileInput.setInputFiles({
      name: 'photo.jpg',
      mimeType: 'image/jpeg',
      buffer: jpgBuf,
    });
    await expect(panel).toBeVisible();
    await expect(panel.locator('[data-compatible-tool]')).toHaveCount(1);
    await expect(panel.locator('[data-compatible-tool="images-to-pdf"]')).toBeVisible();
    await panel.locator('[data-close-action-panel="true"]').click();
    await expect(panel).toHaveCount(0);

    // 4. Arabic route sample PDF check
    await page.goto('/ar', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'تجربة ملف PDF نموذجي' }).click();
    await expect(panel).toBeVisible({ timeout: 15_000 });
    await expect(panel.locator('#file-action-panel-title')).toHaveText(
      'ماذا تريد أن تفعل بهذا الملف؟'
    );
    await expect(panel.locator('[data-close-action-panel="true"]')).toBeVisible();
    await panel.locator('[data-close-action-panel="true"]').click();
    await expect(panel).toHaveCount(0);
  });
});
