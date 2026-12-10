import { test, expect } from '@playwright/test';
import JSZip from 'jszip';
import {
  createRasterImageBuffer,
  createTextPdfBuffer,
  readDownloadBuffer,
} from './helpers/pdfFixtures';

const LANDING_SLUGS = [
  '/jpg-to-pdf',
  '/png-to-pdf',
  '/image-to-pdf',
  '/pdf-to-jpg',
  '/pdf-to-png',
] as const;

test.describe('Phase هـ1: 5 Dedicated Landing Pages + Improved Split & Merge', () => {
  test('all 5 landing pages EN + AR have unique metadata, 5 exact FAQs, HowTo JSON-LD, hreflang, zero inline styles, and >= 300 words', async ({
    page,
  }) => {
    const titles = new Set<string>();
    const descs = new Set<string>();
    const h1s = new Set<string>();
    const directAnswers = new Set<string>();
    const faqQuestions = new Set<string>();

    const allRoutes = [
      ...LANDING_SLUGS,
      ...LANDING_SLUGS.map((slug) => `/ar${slug}`),
    ];

    for (const route of allRoutes) {
      const res = await page.goto(route, { waitUntil: 'domcontentloaded' });
      expect(res?.status(), `HTTP 200 on ${route}`).toBe(200);
      await page.waitForTimeout(80);

      const isAr = route.startsWith('/ar');
      const inspect = await page.evaluate(() => {
        const title = document.title.trim();
        const desc =
          document.querySelector('meta[name="description"]')?.getAttribute('content')?.trim() || '';
        const h1 = document.querySelector('h1')?.textContent?.trim() || '';
        const h1Count = document.querySelectorAll('h1').length;
        const inlineStylesCount = document.querySelectorAll('[style]').length;
        const lang = document.documentElement.getAttribute('lang');
        const dir = document.documentElement.getAttribute('dir');
        const mainText = (document.querySelector('main')?.textContent || '').trim();
        const wordCount = mainText.split(/\s+/).filter(Boolean).length;
        const directAnswer =
          document
            .querySelector('section[aria-label="Direct Answer"] p, section[aria-label="إجابة مختصرة"] p')
            ?.textContent?.trim() || '';

        const detailsFaqs = Array.from(document.querySelectorAll('main details')).map((det) => ({
          q: (
            det.querySelector('summary [data-faq-question="true"] span:nth-of-type(2)')?.textContent ||
            det.querySelector('summary')?.textContent ||
            ''
          )
            .replace(/\s+/g, ' ')
            .trim(),
          a: (
            det.querySelector(':scope > div > p')?.textContent || ''
          )
            .replace(/\s+/g, ' ')
            .trim(),
        }));

        const faqJsonRaw = document.getElementById('pdfquick-faq-jsonld')?.textContent || '{}';
        const faqJson = JSON.parse(faqJsonRaw);
        const ldFaqs = Array.isArray(faqJson.mainEntity) ? faqJson.mainEntity : [];

        const structRaw = document.getElementById('pdfquick-seo-structured-data')?.textContent || '{}';
        const structJson = JSON.parse(structRaw);
        const graph = Array.isArray(structJson['@graph']) ? structJson['@graph'] : [];
        const howTo = graph.find((item: any) => item['@type'] === 'HowTo');

        const hreflangs = Array.from(
          document.querySelectorAll('link[rel="alternate"][hreflang]')
        ).map((el) => el.getAttribute('hreflang'));

        return {
          title,
          desc,
          h1,
          h1Count,
          inlineStylesCount,
          lang,
          dir,
          wordCount,
          directAnswer,
          detailsFaqs,
          ldFaqs,
          howToStepsCount: Array.isArray(howTo?.step) ? howTo.step.length : 0,
          hreflangs,
        };
      });

      expect(inspect.lang).toBe(isAr ? 'ar' : 'en');
      expect(inspect.dir).toBe(isAr ? 'rtl' : 'ltr');
      expect(inspect.h1Count).toBe(1);
      expect(inspect.inlineStylesCount).toBe(0);
      expect(inspect.wordCount, `word count on ${route}`).toBeGreaterThanOrEqual(300);
      expect(inspect.howToStepsCount, `HowTo steps on ${route}`).toBe(3);
      expect(inspect.hreflangs.sort()).toEqual(['ar', 'en', 'x-default']);

      // Exactly 5 visible FAQs and 5 matching FAQPage JSON-LD entries
      expect(inspect.detailsFaqs.length, `exact 5 FAQs on ${route}`).toBe(5);
      expect(inspect.ldFaqs.length, `exact 5 JSON-LD FAQs on ${route}`).toBe(5);
      for (const faq of inspect.detailsFaqs) {
        expect(faqQuestions.has(`${route.startsWith('/ar') ? 'ar' : 'en'}:${faq.q}`)).toBe(false);
        faqQuestions.add(`${route.startsWith('/ar') ? 'ar' : 'en'}:${faq.q}`);
      }

      // Unique titles, descriptions, H1s, and direct answers across all landing pages
      expect(titles.has(inspect.title), `unique title on ${route}`).toBe(false);
      titles.add(inspect.title);

      expect(descs.has(inspect.desc), `unique desc on ${route}`).toBe(false);
      descs.add(inspect.desc);

      expect(h1s.has(inspect.h1), `unique h1 on ${route}`).toBe(false);
      h1s.add(inspect.h1);

      expect(directAnswers.has(inspect.directAnswer), `unique directAnswer on ${route}`).toBe(false);
      directAnswers.add(inspect.directAnswer);
    }
  });

  test('/jpg-to-pdf converts real JPG to PDF and rejects mismatched PNG; /pdf-to-jpg & /pdf-to-png preselect right formats', async ({
    page,
  }) => {
    const jpgBuf = await createRasterImageBuffer(page, 'image/jpeg', 'JPG LANDING');
    const pngBuf = await createRasterImageBuffer(page, 'image/png', 'PNG SAMPLE');

    // 1. /jpg-to-pdf
    await page.goto('/jpg-to-pdf', { waitUntil: 'domcontentloaded' });
    const jpgDrop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(jpgDrop).toBeVisible();

    const jpgInput = jpgDrop.locator('input[type="file"]');
    // Reject wrong format (.png on /jpg-to-pdf)
    await jpgInput.setInputFiles({
      name: 'wrong.png',
      mimeType: 'image/png',
      buffer: pngBuf,
    });
    await expect(page.getByRole('alert')).toBeVisible();

    // Accept valid .jpg
    await jpgInput.setInputFiles({
      name: 'receipt.jpg',
      mimeType: 'image/jpeg',
      buffer: jpgBuf,
    });
    const convertBtn = page.getByRole('button', { name: /Convert Images to PDF/i });
    await expect(convertBtn).toBeVisible();
    await convertBtn.click();

    const dlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn).toBeVisible({ timeout: 20_000 });
    const [dlPromise] = await Promise.all([
      page.waitForEvent('download'),
      dlBtn.click(),
    ]);
    const pdfOut = await readDownloadBuffer(dlPromise);
    expect(pdfOut.subarray(0, 5).toString('utf8')).toBe('%PDF-');

    // 2. /pdf-to-jpg preselects JPEG & exports JPG
    const samplePdf = await createTextPdfBuffer('FORMAT', 2);
    await page.goto('/pdf-to-jpg', { waitUntil: 'domcontentloaded' });
    const pdfJpgDrop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(pdfJpgDrop).toBeVisible();
    await pdfJpgDrop.locator('input[type="file"]').setInputFiles({
      name: 'slides.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await expect(page.locator('#formatSelect')).toHaveValue('image/jpeg');
    await page.getByRole('button', { name: 'Convert PDF Pages to Images' }).click();
    const jpgZipDlBtn = page.getByRole('button', { name: 'Download All as ZIP' });
    await expect(jpgZipDlBtn).toBeVisible({ timeout: 20_000 });
    const [jpgZipDl] = await Promise.all([
      page.waitForEvent('download'),
      jpgZipDlBtn.click(),
    ]);
    const jpgZip = await JSZip.loadAsync(await readDownloadBuffer(jpgZipDl));
    expect(Object.keys(jpgZip.files).filter((n) => n.toLowerCase().endsWith('.jpg'))).toHaveLength(2);

    // 3. /pdf-to-png preselects PNG & 2.0 scale & exports PNG
    await page.goto('/pdf-to-png', { waitUntil: 'domcontentloaded' });
    const pdfPngDrop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(pdfPngDrop).toBeVisible();
    await pdfPngDrop.locator('input[type="file"]').setInputFiles({
      name: 'diagram.pdf',
      mimeType: 'application/pdf',
      buffer: samplePdf,
    });

    await expect(page.locator('#formatSelect')).toHaveValue('image/png');
    await expect(page.locator('#resolutionSelect')).toHaveValue('2');
    await page.getByRole('button', { name: 'Convert PDF Pages to Images' }).click();
    const pngZipDlBtn = page.getByRole('button', { name: 'Download All as ZIP' });
    await expect(pngZipDlBtn).toBeVisible({ timeout: 20_000 });
    const [pngZipDl] = await Promise.all([
      page.waitForEvent('download'),
      pngZipDlBtn.click(),
    ]);
    const pngZip = await JSZip.loadAsync(await readDownloadBuffer(pngZipDl));
    expect(Object.keys(pngZip.files).filter((n) => n.toLowerCase().endsWith('.png'))).toHaveLength(2);
  });

  test('/split-pdf live range summary & Odd/Even quick fill and /merge-pdf live output page spans work cleanly', async ({
    page,
  }) => {
    // 1. /split-pdf improvements
    const fivePagePdf = await createTextPdfBuffer('SPLIT', 5);
    await page.goto('/split-pdf', { waitUntil: 'domcontentloaded' });
    const splitDrop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(splitDrop).toBeVisible();
    await splitDrop.locator('input[type="file"]').setInputFiles({
      name: 'five-pages.pdf',
      mimeType: 'application/pdf',
      buffer: fivePagePdf,
    });

    const summary = page.locator('[data-split-range-summary="true"]');
    await expect(summary).toContainText('Will extract 2 pages into 1 PDF');

    await page.getByRole('button', { name: 'Odd Pages' }).click();
    await expect(page.locator('#pageRangeInput')).toHaveValue('1, 3, 5');
    await expect(summary).toContainText('Will extract 3 pages into 1 PDF');

    await page.getByRole('button', { name: 'Even Pages' }).click();
    await expect(page.locator('#pageRangeInput')).toHaveValue('2, 4');
    await expect(summary).toContainText('Will extract 2 pages into 1 PDF');

    // Invalid out-of-range preview warning
    await page.locator('#pageRangeInput').fill('99');
    await expect(summary).toHaveClass(/text-red-700/);

    // 2. /merge-pdf improvements
    const pdfA = await createTextPdfBuffer('FIRST', 2);
    const pdfB = await createTextPdfBuffer('SECOND', 3);

    await page.goto('/merge-pdf', { waitUntil: 'domcontentloaded' });
    const mergeDrop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(mergeDrop).toBeVisible();
    await mergeDrop.locator('input[type="file"]').setInputFiles([
      { name: 'a.pdf', mimeType: 'application/pdf', buffer: pdfA },
      { name: 'b.pdf', mimeType: 'application/pdf', buffer: pdfB },
    ]);

    const spans = page.locator('[data-merge-page-span="true"]');
    await expect(spans).toHaveCount(2);
    await expect(spans.nth(0)).toContainText('out pp.1–2');
    await expect(spans.nth(1)).toContainText('out pp.3–5');
    await expect(page.getByText(/Merging 2 PDFs \(5 total pages\)/i)).toBeVisible();

    // Reverse order and verify spans update dynamically (3 pages then 2 pages -> pp.1-3, pp.4-5)
    await page.getByRole('button', { name: 'Reverse Order' }).click();
    await expect(spans.nth(0)).toContainText('out pp.1–3');
    await expect(spans.nth(1)).toContainText('out pp.4–5');
  });
});
