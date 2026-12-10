import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const AXE_AUDIT_ROUTES = [
  '/',
  '/ar',
  '/tools',
  '/ar/tools',
  '/compress-pdf',
  '/ar/compress-pdf',
  '/merge-pdf',
  '/sign-pdf',
  '/ar/sign-pdf',
  '/protect-pdf',
  '/ar/protect-pdf',
  '/verify',
  '/ar/verify',
  '/privacy',
  '/about',
  '/redact-pdf',
  '/banking/financial-pdf-form-filler',
];

test.describe('Phase ج6 Axe Accessibility Audit (Light & Dark, EN & AR)', () => {
  for (const theme of ['light', 'dark'] as const) {
    test(`zero WCAG 2.1 AA / serious+critical Axe violations in ${theme} mode across EN & AR routes`, async ({
      page,
    }) => {
      test.setTimeout(120_000);

      await page.addInitScript((selectedTheme) => {
        try {
          window.localStorage.setItem('pdfquick_theme_v1', selectedTheme);
        } catch {
          // ignore
        }
      }, theme);

      const allFindings: Array<{
        route: string;
        id: string;
        impact: string | null | undefined;
        description: string;
        nodes: string[];
      }> = [];

      for (const route of AXE_AUDIT_ROUTES) {
        await page.goto(route, { waitUntil: 'networkidle' });
        if (theme === 'dark') {
          await expect(page.locator('html')).toHaveClass(/\bdark\b/);
        } else {
          await expect(page.locator('html')).not.toHaveClass(/\bdark\b/);
        }

        const results = await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
          .analyze();

        for (const v of results.violations) {
          allFindings.push({
            route,
            id: v.id,
            impact: v.impact,
            description: v.help,
            nodes: v.nodes.slice(0, 3).map((n) => n.target.join(' ')),
          });
        }
      }

      if (allFindings.length > 0) {
        console.log(`[AXE ${theme}] Findings:`, JSON.stringify(allFindings, null, 2));
      }

      const criticalOrSerious = allFindings.filter(
        (f) => f.impact === 'critical' || f.impact === 'serious'
      );
      expect(criticalOrSerious, `Serious/critical Axe violations in ${theme} mode`).toEqual([]);
      expect(allFindings, `All WCAG AA Axe violations in ${theme} mode`).toEqual([]);
    });
  }
});
