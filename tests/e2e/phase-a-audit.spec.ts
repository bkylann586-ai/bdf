import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import { SITE_COUNTS } from '../../src/lib/siteCounts';
import { TOOLS } from '../../src/lib/toolsCatalog';
import { PUBLISHED_GUIDES } from '../../src/lib/guidesCatalog';
import { ALL_66_ROUTES, NOINDEX_COMPARE_ROUTES } from './helpers/routes';

function walkHtmlFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkHtmlFiles(full));
    } else if (entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

test.describe('Phase أ Audit Verification', () => {
  test('أ1: synchronous <script src="/theme-init.js"> exists in <head> before any CSS in all dist/**/*.html pages', async () => {
    const distDir = path.resolve(process.cwd(), 'dist');
    const htmlFiles = walkHtmlFiles(distDir).filter(
      (f) => !f.includes(`${path.sep}assets${path.sep}`) && !path.basename(f).startsWith('google')
    );

    expect(htmlFiles.length).toBeGreaterThanOrEqual(
      ALL_66_ROUTES.length + NOINDEX_COMPARE_ROUTES.length + 1
    ); // static routes (indexable + noindex) + 404.html

    for (const file of htmlFiles) {
      const content = fs.readFileSync(file, 'utf8');
      const headEnd = content.indexOf('</head>');
      expect(headEnd, `</head> missing in ${file}`).toBeGreaterThan(-1);
      const head = content.slice(0, headEnd);

      const scriptMatch = head.match(/<script\b[^>]*src=["']\/theme-init\.js["'][^>]*>/i);
      expect(scriptMatch, `theme-init.js missing in ${file}`).not.toBeNull();
      expect(scriptMatch![0], `must be synchronous in ${file}`).not.toMatch(
        /\b(async|defer)\b|type=["']module["']/i
      );

      const cssMatch = head.match(/<link\b[^>]*rel=["']stylesheet["'][^>]*>/i);
      if (cssMatch) {
        expect(head.indexOf(scriptMatch![0]), `theme-init.js must precede CSS in ${file}`).toBeLessThan(
          head.indexOf(cssMatch[0])
        );
      }
    }
  });

  test('أ2: Dark Mode achieves WCAG AA contrast across core pages, all 17 tools, DropZone, and FAQ', async ({
    page,
  }) => {
    const routesToAudit = [
      '/',
      '/tools',
      '/verify',
      '/how-we-protect-privacy',
      '/ar/how-we-protect-privacy',
      '/compare/pdfquick-vs-ilovepdf',
      '/ar/compare/pdfquick-vs-ilovepdf',
      '/privacy',
      '/licenses',
      '/ar/licenses',
      '/banking-finance',
      '/banking/us-banks',
      '/ar/banking/us-banks',
      '/merge-pdf',
      '/split-pdf',
      '/extract-pdf-pages',
      '/crop-pdf',
      '/rotate-pdf',
      '/delete-pdf-pages',
      '/reorder-pdf-pages',
      '/compress-pdf',
      '/images-to-pdf',
      '/pdf-to-images',
      '/add-page-numbers',
      '/header-footer-pdf',
      '/fill-pdf-form',
      '/compare-pdfs',
      '/repair-pdf',
      '/markdown-to-pdf',
      '/edit-pdf',
      '/watermark-pdf',
      '/ocr-pdf',
      '/edit-pdf-metadata',
      '/unlock-pdf',
      '/protect-pdf',
      '/sign-pdf',
      '/redact-pdf',
      '/banking/financial-pdf-form-filler',
    ];

    await page.addInitScript(() => {
      try {
        window.localStorage.setItem('pdfquick_theme_v1', 'dark');
      } catch {
        // Ignore storage restrictions
      }
    });

    const auditDarkContrast = async (route: string) => {
      const violations = await page.evaluate(() => {
        function parseRgba(str: string): [number, number, number, number] | null {
          const m = str.match(/rgba?\(([^)]+)\)/i);
          if (!m) return null;
          const parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
          if (parts.length < 3 || parts.some(Number.isNaN)) return null;
          return [parts[0], parts[1], parts[2], parts.length >= 4 ? parts[3] : 1];
        }

        function blendOver(
          fg: [number, number, number, number],
          bg: [number, number, number, number]
        ): [number, number, number, number] {
          const a = fg[3];
          return [
            fg[0] * a + bg[0] * (1 - a),
            fg[1] * a + bg[1] * (1 - a),
            fg[2] * a + bg[2] * (1 - a),
            1,
          ];
        }

        function srgbLuminance([r, g, b]: [number, number, number, number]): number {
          const toLin = (v: number) => {
            const s = v / 255;
            return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
          };
          return 0.2126 * toLin(r) + 0.7152 * toLin(g) + 0.0722 * toLin(b);
        }

        function contrastRatio(
          c1: [number, number, number, number],
          c2: [number, number, number, number]
        ): number {
          const l1 = srgbLuminance(c1);
          const l2 = srgbLuminance(c2);
          const hi = Math.max(l1, l2);
          const lo = Math.min(l1, l2);
          return (hi + 0.05) / (lo + 0.05);
        }

        function getEffectiveBackground(el: Element): [number, number, number, number] {
          const stack: [number, number, number, number][] = [];
          let cur: Element | null = el;
          while (cur) {
            const cs = getComputedStyle(cur);
            const bgColor = parseRgba(cs.backgroundColor);
            if (bgColor && bgColor[3] > 0) {
              stack.unshift(bgColor);
              if (bgColor[3] >= 0.99 && cs.backgroundImage === 'none') break;
            }
            if (cs.backgroundImage && cs.backgroundImage.includes('gradient')) {
              const stops = cs.backgroundImage.match(/rgba?\([^)]+\)/gi);
              if (stops && stops.length > 0) {
                const firstStop = parseRgba(stops[0]);
                if (firstStop && firstStop[3] > 0.2) {
                  stack.unshift(firstStop);
                }
              }
            }
            cur = cur.parentElement;
          }
          let result: [number, number, number, number] = [11, 18, 32, 1];
          for (const layer of stack) {
            result = blendOver(layer, result);
          }
          return result;
        }

        const issues: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const txt = (node.textContent || '').trim();
          if (!txt) continue;
          const el = node.parentElement;
          if (!el) continue;
          const cs = getComputedStyle(el);
          if (
            cs.display === 'none' ||
            cs.visibility === 'hidden' ||
            cs.opacity === '0' ||
            el.closest('[aria-hidden="true"]') ||
            el.classList.contains('sr-only')
          ) {
            continue;
          }
          const rect = el.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) continue;
          if (el.hasAttribute('disabled') || el.closest('[disabled]')) continue;

          const fg = parseRgba(cs.color);
          if (!fg) continue;
          const bg = getEffectiveBackground(el);
          const compositedFg = fg[3] < 1 ? blendOver(fg, bg) : fg;
          const ratio = contrastRatio(compositedFg, bg);

          const fontSize = parseFloat(cs.fontSize) || 14;
          const fontWeight = parseInt(cs.fontWeight, 10) || 400;
          const isLargeText = fontSize >= 24 || (fontSize >= 18.66 && fontWeight >= 700);
          const minRequired = isLargeText ? 3.0 : 4.5;

          if (ratio < minRequired) {
            issues.push(
              `Contrast ${ratio.toFixed(2)}:1 (<${minRequired}:1) on <${el.tagName.toLowerCase()} class="${el.className}"> text="${txt.slice(0, 35)}" fg=${cs.color} bg=rgb(${Math.round(bg[0])},${Math.round(bg[1])},${Math.round(bg[2])})`
            );
          }
        }
        return issues.slice(0, 8);
      });

      expect(violations, `Dark Mode WCAG AA violations on ${route}`).toEqual([]);
    };

    for (const route of routesToAudit) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await expect(page.locator('html')).toHaveClass(/\bdark\b/);
      // Verify DropZone on tool pages renders dark surface rather than bright white
      const dz = page.locator('[data-dropzone="true"]').first();
      if ((await dz.count()) > 0 && (await dz.isVisible())) {
        const dzBg = await dz.evaluate((el) => getComputedStyle(el).backgroundColor);
        expect(dzBg, `DropZone must not stay bright white in Dark Mode on ${route}`).not.toBe(
          'rgb(255, 255, 255)'
        );
      }
      await auditDarkContrast(route);
    }

    // Verify interactive More Tools dropdown in Dark Mode
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const moreBtn = page.getByRole('button', { name: /More Tools/i });
    if (await moreBtn.isVisible()) {
      await moreBtn.click();
      await auditDarkContrast('/ [More Tools dropdown]');
    }
  });

  test('أ3: unified SITE_COUNTS matches catalog, prerendered HTML, Homepage, AllToolsPage, Footer, and 404.html in EN & AR', async ({
    page,
  }) => {
    expect(SITE_COUNTS.coreTools).toBe(TOOLS.length);
    expect(SITE_COUNTS.totalTools).toBe(TOOLS.length + SITE_COUNTS.financialWorkflows);

    const rootIndexHtml = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
    expect(rootIndexHtml).toContain(`${SITE_COUNTS.totalTools} Free PDF Tools Online`);
    expect(rootIndexHtml).toContain(`${SITE_COUNTS.coreTools} Core PDF Tools`);
    expect(rootIndexHtml).not.toContain('13 Core PDF Tools');

    const distDir = path.resolve(process.cwd(), 'dist');
    const distHomeHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
    const dist404Html = fs.readFileSync(path.join(distDir, '404.html'), 'utf8');

    expect(distHomeHtml).toContain(`${SITE_COUNTS.totalTools} Specialized Browser Tools`);
    expect(distHomeHtml).toContain(`${SITE_COUNTS.coreTools} Core PDF Tools`);
    expect(dist404Html).toContain(`Browse All ${SITE_COUNTS.totalTools} Tools`);
    expect(dist404Html).toContain(`${SITE_COUNTS.coreTools} Core PDF Tools`);

    // Verify rendered EN Home & AllTools & Footer
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#toolkit h2')).toHaveText(`${SITE_COUNTS.totalTools} Specialized Browser Tools`);
    await expect(page.locator('footer')).toContainText(`PDF Tools (${SITE_COUNTS.coreTools})`);
    await expect(page.locator('footer')).toContainText(`View All Tools → (${SITE_COUNTS.totalTools})`);

    await page.goto('/tools', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', { name: new RegExp(`All Tools \\(${SITE_COUNTS.totalTools}\\)`) })).toBeVisible();

    // Verify rendered AR Home & AllTools & Footer
    await page.goto('/ar', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('#toolkit h2')).toHaveText(`${SITE_COUNTS.totalTools} وظيفة متخصصة داخل المتصفح`);
    await expect(page.locator('footer')).toContainText(`(${SITE_COUNTS.coreTools})`);
    await expect(page.locator('footer')).toContainText(`(${SITE_COUNTS.totalTools})`);

    await page.goto('/ar/tools', { waitUntil: 'domcontentloaded' });
    await expect(page.getByRole('button', { name: new RegExp(`جميع الأدوات \\(${SITE_COUNTS.totalTools}\\)`) })).toBeVisible();
  });

  test('أ4: all pre-rendered FAQ answers exist inside static HTML and match FAQPage JSON-LD', async () => {
    const distDir = path.resolve(process.cwd(), 'dist');
    const htmlFiles = walkHtmlFiles(distDir).filter(
      (f) =>
        !f.includes(`${path.sep}assets${path.sep}`) &&
        !path.basename(f).startsWith('google') &&
        path.basename(f) !== '404.html'
    );

    expect(htmlFiles.length).toBeGreaterThanOrEqual(
      ALL_66_ROUTES.length + NOINDEX_COMPARE_ROUTES.length
    );

    const decodeEntities = (raw: string) =>
      raw
        .replace(/&#x27;|&#39;|&apos;/g, "'")
        .replace(/&quot;/g, '"')
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>');

    let pagesWithFaq = 0;
    let totalFaqItems = 0;

    for (const file of htmlFiles) {
      const html = fs.readFileSync(file, 'utf8');
      if (/<meta\s+name=["']robots["']\s+content=["']noindex/i.test(html)) {
        continue;
      }
      const detailsMatches = [...html.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/gi)];
      const faqScriptMatch = html.match(
        /<script\b[^>]*id=["']pdfquick-faq-jsonld["'][^>]*>([\s\S]*?)<\/script>/i
      );

      if (detailsMatches.length === 0 && !faqScriptMatch) {
        continue;
      }

      pagesWithFaq++;
      expect(faqScriptMatch, `FAQPage JSON-LD missing in ${file}`).not.toBeNull();
      const schema = JSON.parse(faqScriptMatch![1]);
      const entities = Array.isArray(schema?.mainEntity) ? schema.mainEntity : [];
      expect(detailsMatches.length, `FAQ <details> count mismatch in ${file}`).toBe(entities.length);

      detailsMatches.forEach((match, idx) => {
        totalFaqItems++;
        const block = match[1];
        const answerMatch = block.match(/<div\b[^>]*>\s*<p\b[^>]*>([\s\S]*?)<\/p>\s*<\/div>/i);
        expect(answerMatch, `FAQ answer container missing for item ${idx} in ${file}`).not.toBeNull();

        const renderedAnswer = decodeEntities(answerMatch![1].replace(/<[^>]+>/g, '').trim());
        expect(renderedAnswer.length, `Empty FAQ answer for item ${idx} in ${file}`).toBeGreaterThan(15);

        const expectedAnswer = String(entities[idx]?.acceptedAnswer?.text || '').trim();
        expect(renderedAnswer, `FAQ HTML answer != JSON-LD for item ${idx} in ${file}`).toBe(
          expectedAnswer
        );
      });
    }

    expect(pagesWithFaq).toBe(74 + PUBLISHED_GUIDES.length * 2);
    expect(totalFaqItems).toBeGreaterThanOrEqual(360);
  });

  test('أ5: non-EN/AR locale files are marked NEEDS_NATIVE_REVIEW, lazy-split, and excluded from UI/sitemap when disabled', async ({
    page,
  }) => {
    const optionalLocales = ['es', 'pt', 'id', 'de', 'hi', 'fr', 'ru', 'tr'];
    for (const lang of optionalLocales) {
      const src = fs.readFileSync(
        path.resolve(process.cwd(), `src/lib/locales/${lang}.ts`),
        'utf8'
      );
      expect(src.startsWith('// NEEDS_NATIVE_REVIEW'), `${lang}.ts header`).toBe(true);
    }

    const assetsDir = path.resolve(process.cwd(), 'dist/assets');
    const mainEntryJs = fs
      .readdirSync(assetsDir)
      .filter((f) => f.startsWith('index-') && f.endsWith('.js'))
      .map((f) => fs.readFileSync(path.join(assetsDir, f), 'utf8'))
      .join('\n');
    expect(mainEntryJs).not.toContain('herramientas especializadas en el navegador');
    expect(mainEntryJs).not.toContain('outils spécialisés dans le navigateur');

    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const langLinks = page
      .locator('header')
      .getByRole('link', { name: /^(ES|PT|ID|DE|HI|FR|RU|TR)$/i });
    expect(await langLinks.count()).toBe(0);
  });
});
