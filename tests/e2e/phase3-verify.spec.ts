import { test, expect } from '@playwright/test';

test.describe('Phase 3 Item 1: /verify and /ar/verify Privacy Verification Page', () => {
  test('EN /verify counts 0 outgoing requests during local PDF processing and Airplane Mode test with zero ads or inline styles', async ({
    page,
  }) => {
    await page.goto('/verify', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await expect(page.getByTestId('verify-live-counter')).toContainText(
      'Outgoing network requests while processing your file: 0'
    );

    // Run local PDF processing check
    await page.getByRole('button', { name: 'Run Local PDF Processing Check' }).click();
    await expect(page.locator('[data-verify-result="true"]')).toBeVisible();
    await expect(page.locator('[data-verify-result="true"]')).toContainText('0');

    // Run Airplane Mode Test
    await page.getByRole('button', { name: 'Airplane Mode Test' }).click();
    await expect(page.locator('[data-verify-result="true"]')).toBeVisible();
    await expect(page.locator('[data-verify-result="true"]')).toContainText(/Airplane Mode Test Passed/i);
    await expect(page.getByTestId('verify-live-counter')).toContainText(
      'Outgoing network requests while processing your file: 0'
    );

    // Strict zero-ad & zero-inline-style assertions
    expect(await page.locator('.ad-placeholder').count()).toBe(0);
    expect(await page.locator('script[data-pdfquick-adsense="true"]').count()).toBe(0);
    expect(await page.locator('main [style]').count()).toBe(0);
  });

  test('AR /ar/verify shows localized Arabic counter and Airplane Mode Test with RTL layout', async ({
    page,
  }) => {
    await page.goto('/ar/verify', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await expect(page.getByTestId('verify-live-counter')).toContainText(
      'طلبات خارجة أثناء معالجة ملفك: 0'
    );

    await page.getByRole('button', { name: 'اختبار الطيران' }).click();
    await expect(page.locator('[data-verify-result="true"]')).toBeVisible();
    await expect(page.locator('[data-verify-result="true"]')).toContainText(
      /طلبات خارجة أثناء معالجة ملفك: 0/
    );

    expect(await page.locator('.ad-placeholder').count()).toBe(0);
    expect(await page.locator('main [style]').count()).toBe(0);
  });
});
