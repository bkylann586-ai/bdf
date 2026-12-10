import { test, expect } from '@playwright/test';

test.describe('Phase 3 + Phase 4 Item 1: /verify & /ar/verify Page + Worker Network Monitor', () => {
  test('EN /verify uses non-absolute wording, monitors Worker fetch/XHR/sendBeacon, and excludes ads', async ({
    page,
  }) => {
    await page.route('**/__test_worker_probe.js', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/javascript',
        body: `
          self.onmessage = function (e) {
            var baseUrl = (e.data && e.data.baseUrl) || 'http://127.0.0.1:4173';
            var target = baseUrl + '/ads.txt';
            try { fetch(target).catch(function(){}); } catch (err) {}
            try {
              var xhr = new XMLHttpRequest();
              xhr.open('GET', target);
              xhr.send();
            } catch (err) {}
            try {
              if (navigator && typeof navigator.sendBeacon === 'function') {
                navigator.sendBeacon(target, 'ping');
              }
            } catch (err) {}
            self.postMessage({ done: true });
          };
        `,
      });
    });

    await page.goto('/verify', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    // Phase 4 non-absolute wording & Worker monitoring counter
    await expect(page.getByTestId('verify-live-counter')).toContainText(
      'No outgoing external requests detected from this page during processing (0)'
    );
    await expect(page.getByTestId('verify-worker-counter')).toContainText(
      /Worker calls observed: 0/
    );

    // Run local PDF processing check inside Web Worker
    await page.getByRole('button', { name: 'Run Local PDF Processing Check' }).click();
    await expect(page.locator('[data-verify-result="true"]')).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[data-verify-result="true"]')).toContainText(
      /No outgoing external requests detected from this page during processing \(0\)/
    );
    await expect(page.locator('[data-verify-result="true"]')).toContainText(/0 ext · 0 wrk/);

    // Run Airplane Mode Test inside Web Worker
    await page.getByRole('button', { name: 'Airplane Mode Test' }).click();
    await expect(page.locator('[data-verify-result="true"]')).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[data-verify-result="true"]')).toContainText(
      /Airplane Mode Test Complete \(Web Worker\): No outgoing external requests detected/i
    );

    // Prove wrapped window.Worker intercepts fetch + XHR inside a spawned Worker and page intercepts sendBeacon
    await page.evaluate(async () => {
      const baseUrl = window.location.origin;
      await new Promise<void>((resolve) => {
        const w = new Worker('/__test_worker_probe.js');
        w.addEventListener('message', (ev) => {
          if (ev.data && ev.data.done) {
            setTimeout(() => {
              w.terminate();
              resolve();
            }, 150);
          }
        });
        w.postMessage({ baseUrl });
        setTimeout(() => {
          w.terminate();
          resolve();
        }, 3000);
      });
      if (typeof navigator.sendBeacon === 'function') {
        navigator.sendBeacon('/ads.txt', 'page-beacon-probe');
      }
    });

    await expect(page.getByTestId('verify-worker-counter')).toContainText(
      /Worker calls observed: [2-9]/
    );
    const workerRows = page.locator('tbody tr', { hasText: /worker/i });
    expect(await workerRows.count()).toBeGreaterThanOrEqual(2);
    await expect(page.locator('tbody')).toContainText(/FETCH/i);
    await expect(page.locator('tbody')).toContainText(/XHR/i);
    await expect(page.locator('tbody')).toContainText(/BEACON/i);

    // Strict zero-ad & zero-inline-style assertions
    expect(await page.locator('.ad-placeholder').count()).toBe(0);
    expect(await page.locator('script[data-pdfquick-adsense="true"]').count()).toBe(0);
    expect(await page.locator('script[data-pdfquick-cmp="true"]').count()).toBe(0);
    expect(await page.locator('main [style]').count()).toBe(0);
  });

  test('AR /ar/verify shows localized Arabic non-absolute wording and RTL layout', async ({
    page,
  }) => {
    await page.goto('/ar/verify', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');

    await expect(page.getByTestId('verify-live-counter')).toContainText(
      'لم يُرصد أي طلب خارجي من هذه الصفحة أثناء المعالجة (0)'
    );
    await expect(page.getByTestId('verify-worker-counter')).toContainText(
      /طلبات Workers المرصودة: 0/
    );

    await page.getByRole('button', { name: 'اختبار الطيران' }).click();
    await expect(page.locator('[data-verify-result="true"]')).toBeVisible({ timeout: 20_000 });
    await expect(page.locator('[data-verify-result="true"]')).toContainText(
      /لم يُرصد أي طلب خارجي من هذه الصفحة أثناء المعالجة \(0\)/
    );

    expect(await page.locator('.ad-placeholder').count()).toBe(0);
    expect(await page.locator('main [style]').count()).toBe(0);
  });

  test('confirms /verify, /protect-pdf, and /sign-pdf (EN + AR) remain completely ad-free even after consent is granted', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const acceptBtn = page.locator('[data-consent-banner="true"] button', { hasText: 'Accept All' });
    if (await acceptBtn.isVisible()) {
      await acceptBtn.click();
    }

    for (const route of [
      '/verify',
      '/ar/verify',
      '/protect-pdf',
      '/ar/protect-pdf',
      '/sign-pdf',
      '/ar/sign-pdf',
    ]) {
      await page.goto(route, { waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(150);
      expect(await page.locator('.ad-placeholder').count(), `ad placeholder on ${route}`).toBe(0);
      expect(
        await page.locator('script[data-pdfquick-adsense="true"], script[data-pdfquick-cmp="true"]').count(),
        `ad/CMP script on ${route}`
      ).toBe(0);
      expect(await page.locator('[data-consent-banner="true"]').count()).toBe(0);
    }
  });
});
