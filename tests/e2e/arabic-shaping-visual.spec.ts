import { test, expect, type Page } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import { createTextPdfBuffer, readDownloadBuffer, runPdftotext } from './helpers/pdfFixtures';
import { shapeArabicContextualForms } from '../../src/lib/arabicShaper';

interface RegionBounds {
  xStartFrac: number;
  xEndFrac: number;
  yStartFrac: number;
  yEndFrac: number;
}

/**
 * Measure rendered non-white pixels directly on the live PDF.js preview <canvas>
 * inside Chromium so we visually prove NotoSansArabic glyphs painted cleanly.
 */
async function expectRenderedCanvasInk(
  page: Page,
  bounds: RegionBounds,
  minNonWhitePixels: number,
  canvasSelector = 'canvas'
): Promise<number> {
  await expect
    .poll(
      async () => {
        return page.evaluate(
          ({ sel, b }) => {
            const canvases = Array.from(document.querySelectorAll(sel)) as HTMLCanvasElement[];
            const target = canvases.find((c) => c.width >= 200 && c.height >= 200);
            if (!target) return -1;
            const ctx = target.getContext('2d');
            if (!ctx) return -1;
            const x0 = Math.max(0, Math.floor(target.width * b.xStartFrac));
            const x1 = Math.min(target.width, Math.ceil(target.width * b.xEndFrac));
            const y0 = Math.max(0, Math.floor(target.height * b.yStartFrac));
            const y1 = Math.min(target.height, Math.ceil(target.height * b.yEndFrac));
            if (x1 <= x0 || y1 <= y0) return 0;
            const data = ctx.getImageData(x0, y0, x1 - x0, y1 - y0).data;
            let count = 0;
            for (let i = 0; i < data.length; i += 4) {
              const a = data[i + 3];
              if (a > 0 && (data[i] < 235 || data[i + 1] < 235 || data[i + 2] < 235)) {
                count++;
              }
            }
            return count;
          },
          { sel: canvasSelector, b: bounds }
        );
      },
      { timeout: 15_000 }
    )
    .toBeGreaterThanOrEqual(minNonWhitePixels);

  return minNonWhitePixels;
}

test.describe('Item 2 & 3: Internal Arabic Contextual Shaper + Visual Verification (Zero GPL)', () => {
  test('unit: shapes Isolated/Initial/Medial/Final, Lam-Alef ligatures, Tashkeel, and numerals cleanly', () => {
    const words = shapeArabicContextualForms('ممكن هدهد كتب');
    const cps = Array.from(words).map((c) => c.codePointAt(0)!);
    expect(cps.slice(0, 4)).toEqual([0xfee3, 0xfee4, 0xfedc, 0xfee6]);

    const lamAlef = shapeArabicContextualForms('لا لأ لإ لآ بالسلام');
    const lamAlefCps = Array.from(lamAlef).map((c) => c.codePointAt(0)!);
    expect(lamAlefCps).toContain(0xfefb); // لا isolated
    expect(lamAlefCps).toContain(0xfef7); // لأ isolated
    expect(lamAlefCps).toContain(0xfef9); // لإ isolated
    expect(lamAlefCps).toContain(0xfef5); // لآ isolated
    expect(lamAlefCps).toContain(0xfefc); // لا final inside بالسلام

    const tashkeel = shapeArabicContextualForms('مُحَمَّدٌ');
    const tCps = Array.from(tashkeel).map((c) => c.codePointAt(0)!);
    expect(tCps).toEqual([0xfee3, 0x064f, 0xfea4, 0x064e, 0xfee4, 0x064e, 0x0651, 0xfeaa, 0x064c]);

    const nums = shapeArabicContextualForms('صفحة ١٢٣ من 456');
    expect(nums).toContain('١٢٣');
    expect(nums).toContain('456');
  });

  test('visual & PDF output: Watermark, Add Page Numbers, Header & Footer, Edit PDF, and Financial Form Filler render clean Arabic RTL glyphs', async ({
    page,
  }) => {
    test.setTimeout(120_000);
    const basePdf = await createTextPdfBuffer('BASEDOC', 2);

    // 1) Watermark PDF (/ar/watermark-pdf)
    await page.goto('/ar/watermark-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'ar-wm.pdf',
      mimeType: 'application/pdf',
      buffer: basePdf,
    });
    await page.locator('#watermarkTextInput').fill('سِرِّيٌّ — لا يُنشر ٢٠٢٦');
    await page.locator('#watermarkPosition').selectOption('center');
    await page.getByRole('button', { name: 'تطبيق العلامة المائية' }).click();
    const wmDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تحميل ملف PDF' }).click();
    const wmBuf = await readDownloadBuffer(await wmDlPromise);
    const wmText = (await runPdftotext(wmBuf)).normalize('NFKC');
    expect(wmText).not.toContain('?');
    expect(wmText).toMatch(/[\u0621-\u064A]/);
    await expectRenderedCanvasInk(page, { xStartFrac: 0.2, xEndFrac: 0.8, yStartFrac: 0.3, yEndFrac: 0.7 }, 150);

    // 2) Add Page Numbers (/ar/add-page-numbers)
    await page.goto('/ar/add-page-numbers', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'ar-num.pdf',
      mimeType: 'application/pdf',
      buffer: basePdf,
    });
    await page.locator('#numberPosition').selectOption('bottom-center');
    await page.locator('#numberFormat').selectOption('page_n_of_total');
    await page.getByRole('button', { name: 'إضافة الترقيم الآن' }).click();
    const numDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تحميل ملف PDF' }).click();
    const numBuf = await readDownloadBuffer(await numDlPromise);
    const numText = (await runPdftotext(numBuf)).normalize('NFKC');
    expect(numText).not.toContain('?');
    expect(numText).toMatch(/[\u0621-\u064A]/);
    expect(numText).toContain('1');
    expect(numText).toContain('2');
    await expectRenderedCanvasInk(page, { xStartFrac: 0.25, xEndFrac: 0.75, yStartFrac: 0.9, yEndFrac: 0.99 }, 40);

    // 3) Header & Footer (/ar/header-footer-pdf)
    await page.goto('/ar/header-footer-pdf', { waitUntil: 'domcontentloaded' });
    await page.locator('[data-dropzone="true"][data-hydrated="true"]').waitFor();
    await page.locator('[data-dropzone="true"] input[type="file"]').setInputFiles({
      name: 'ar-hf.pdf',
      mimeType: 'application/pdf',
      buffer: basePdf,
    });
    await page.locator('#hfHeaderRight').fill('تقرير سِرِّي — لا للمشاركة');
    await page.locator('#hfFooterLeft').fill('صفحة {page} من {pages}');
    await page.getByRole('button', { name: 'إضافة الرأس والتذييل الآن' }).click();
    const hfDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تحميل ملف PDF' }).click();
    const hfBuf = await readDownloadBuffer(await hfDlPromise);
    const hfText = (await runPdftotext(hfBuf)).normalize('NFKC');
    expect(hfText).not.toContain('?');
    expect(hfText).toMatch(/[\u0621-\u064A]/);
    await expectRenderedCanvasInk(page, { xStartFrac: 0.45, xEndFrac: 0.98, yStartFrac: 0.01, yEndFrac: 0.1 }, 50);
    await expectRenderedCanvasInk(page, { xStartFrac: 0.02, xEndFrac: 0.55, yStartFrac: 0.9, yEndFrac: 0.99 }, 40);

    // 4) Edit PDF (/ar/edit-pdf)
    await page.goto('/ar/edit-pdf', { waitUntil: 'load' });
    await page.locator('[data-hydrated="true"]').first().waitFor();
    await page.getByRole('button', { name: /تحميل مستند عينة من صفحتين/i }).click();
    await expect(page.getByTestId('edit-overlay-canvas')).toBeVisible();
    await page.locator('[data-edit-tool="text"]').click();
    await page.locator('#editTextLayerInput').fill('تعديل عربي مشكّل لا يضيع ٢٠٢٦');
    await page.getByTestId('edit-add-text-btn').click();
    await page.locator('#editSavePdfBtn').click();
    const editDlBtn = page.getByRole('button', { name: /تحميل ملف PDF/i });
    await expect(editDlBtn).toBeVisible({ timeout: 30_000 });
    const [editDl] = await Promise.all([page.waitForEvent('download'), editDlBtn.click()]);
    const editBuf = await readDownloadBuffer(editDl);
    expect((await PDFDocument.load(editBuf)).getPageCount()).toBe(2);
    const editText = (await runPdftotext(editBuf)).normalize('NFKC');
    expect(editText).not.toContain('?');
    expect(editText).toMatch(/[\u0621-\u064A]/);
    await expectRenderedCanvasInk(page, { xStartFrac: 0.05, xEndFrac: 0.95, yStartFrac: 0.05, yEndFrac: 0.95 }, 200);

    // 5) Financial Form Filler Arabic A4 (/ar/banking/financial-pdf-form-filler)
    await page.goto('/ar/banking/financial-pdf-form-filler', { waitUntil: 'load' });
    await expect(page.getByRole('button', { name: 'تعبئة بيانات تجريبية' })).toBeVisible();
    await page.waitForLoadState('networkidle');
    await page.getByRole('button', { name: 'تعبئة بيانات تجريبية' }).click();
    await page.getByRole('button', { name: /مقاس A4/i }).click();
    await page.getByRole('button', { name: /لغة ملف الـ PDF: العربية/i }).click();
    await page.getByRole('button', { name: 'إنشاء ومعاينة PDF جاهز للطباعة' }).click();
    const ffDlPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'تنزيل PDF' }).click();
    const ffBuf = await readDownloadBuffer(await ffDlPromise);
    const ffText = (await runPdftotext(ffBuf)).normalize('NFKC');
    expect(ffText).not.toContain('?');
    expect(ffText).toMatch(/[\u0621-\u064A]/);
    await expectRenderedCanvasInk(page, { xStartFrac: 0.05, xEndFrac: 0.95, yStartFrac: 0.1, yEndFrac: 0.9 }, 1500);
  });
});
