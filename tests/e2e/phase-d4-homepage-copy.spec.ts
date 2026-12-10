import { test, expect } from '@playwright/test';

test.describe('Phase D4 (د4): Concise Homepage Copy Preserving Core SEO Keywords', () => {
  test('EN & AR homepages render tight, non-repetitive copy while preserving required SEO keywords & metrics', async ({
    page,
  }) => {
    // English homepage check
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const enMain = await page.locator('main').innerText();
    const enLower = enMain.toLowerCase();

    for (const keyword of [
      'merge',
      'split',
      'compress',
      'ocr',
      'redact',
      'protect',
      'sign',
      'jpg',
      'png',
      'us letter',
      'iso a4',
    ]) {
      expect(enLower, `EN homepage should retain SEO keyword: ${keyword}`).toContain(keyword);
    }
    expect(enMain).not.toContain('Most web PDF editors upload your sensitive documents');
    expect(enMain).not.toContain('Skip file upload delays and server queue bottlenecks');
    expect(await page.locator('[style]').count()).toBe(0);

    // Arabic homepage check
    await page.goto('/ar', { waitUntil: 'domcontentloaded' });
    const arMain = await page.locator('main').innerText();
    for (const keyword of ['دمج', 'تقسيم', 'ضغط', 'OCR', 'طمس', 'توقيع', 'JPG', 'PNG', 'A4']) {
      expect(arMain, `AR homepage should retain SEO keyword: ${keyword}`).toContain(keyword);
    }
    expect(arMain).not.toContain('بينما ترفع أغلب مواقع PDF');
    expect(arMain).not.toContain('تجاوز انتظار الرفع وطوابير الخوادم');
    expect(await page.locator('[style]').count()).toBe(0);
  });
});
