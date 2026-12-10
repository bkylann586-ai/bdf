import { test, expect } from '@playwright/test';
import { PDFDocument } from 'pdf-lib';
import {
  createTextPdfBuffer,
  readDownloadBuffer,
  runPdftotext,
} from './helpers/pdfFixtures';

async function createInteractiveFormBuffer(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const form = doc.getForm();

  const applicant = form.createTextField('applicant_name');
  applicant.setText('');
  applicant.addToPage(page, { x: 50, y: 700, width: 250, height: 24 });

  const plan = form.createDropdown('plan_tier');
  plan.addOptions(['Starter', 'Professional', 'Enterprise']);
  plan.select('Starter');
  plan.addToPage(page, { x: 50, y: 650, width: 200, height: 24 });

  const notify = form.createRadioGroup('contact_method');
  notify.addOptionToPage('Email', page, { x: 50, y: 600, width: 16, height: 16 });
  notify.addOptionToPage('Phone', page, { x: 140, y: 600, width: 16, height: 16 });
  notify.select('Email');

  const accept = form.createCheckBox('accept_policy');
  accept.addToPage(page, { x: 50, y: 550, width: 18, height: 18 });

  const bytes = await doc.save();
  return Buffer.from(bytes);
}

test.describe('Phase هـ2.4: Fill PDF Form (/fill-pdf-form)', () => {
  test('inspects AcroForm fields, saves editable and flattened PDFs via Worker, flags zero-field PDFs honestly, and supports Arabic RTL', async ({
    page,
  }) => {
    const formPdf = await createInteractiveFormBuffer();
    const flatPdf = await createTextPdfBuffer('SCANNEDSTATIC', 1);

    // 1. Honest empty-state check on static PDF without AcroForm fields (EN)
    await page.goto('/fill-pdf-form', { waitUntil: 'domcontentloaded' });
    expect(await page.locator('[style]').count()).toBe(0);

    const drop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await expect(drop).toBeVisible();
    await drop.locator('input[type="file"]').setInputFiles({
      name: 'flat-scan.pdf',
      mimeType: 'application/pdf',
      buffer: flatPdf,
    });

    await expect(page.getByTestId('zero-acroform-notice')).toBeVisible({ timeout: 20_000 });
    await expect(page.getByTestId('zero-acroform-notice')).toContainText(/No Fillable AcroForm Fields/i);

    await page.getByRole('button', { name: 'Choose different file' }).click();

    // 2. Load interactive AcroForm PDF -> fill values -> download editable copy
    const drop2 = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await drop2.locator('input[type="file"]').setInputFiles({
      name: 'intake-form.pdf',
      mimeType: 'application/pdf',
      buffer: formPdf,
    });

    const nameGroup = page.locator('[data-acroform-field="applicant_name"]');
    await expect(nameGroup).toBeVisible({ timeout: 20_000 });
    await nameGroup.locator('input').fill('Morgan Sterling');

    const tierGroup = page.locator('[data-acroform-field="plan_tier"]');
    await tierGroup.locator('select').selectOption('Enterprise');

    const methodGroup = page.locator('[data-acroform-field="contact_method"]');
    await methodGroup.getByLabel('Phone').check();

    const acceptGroup = page.locator('[data-acroform-field="accept_policy"]');
    await acceptGroup.locator('input[type="checkbox"]').check();

    await page.getByRole('button', { name: 'Save Filled PDF Form' }).click();
    const dlBtn = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtn).toBeVisible({ timeout: 20_000 });
    const [dlEditable] = await Promise.all([page.waitForEvent('download'), dlBtn.click()]);

    const editableBuf = await readDownloadBuffer(dlEditable);
    const editableDoc = await PDFDocument.load(editableBuf);
    const editableForm = editableDoc.getForm();
    expect(editableForm.getTextField('applicant_name').getText()).toBe('Morgan Sterling');
    expect(editableForm.getDropdown('plan_tier').getSelected()).toEqual(['Enterprise']);
    expect(editableForm.getRadioGroup('contact_method').getSelected()).toBe('Phone');
    expect(editableForm.getCheckBox('accept_policy').isChecked()).toBe(true);

    // 3. Test flattening on EN route
    await page.getByRole('button', { name: /Process another file/i }).click();
    const drop3 = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await drop3.locator('input[type="file"]').setInputFiles({
      name: 'intake-flatten.pdf',
      mimeType: 'application/pdf',
      buffer: formPdf,
    });

    await page.locator('[data-acroform-field="applicant_name"] input').fill('FLATTENED-VAL');
    await page.locator('#flattenFormToggle').check();
    await page.getByRole('button', { name: 'Save Filled PDF Form' }).click();

    const dlBtnFlat = page.getByRole('button', { name: /Download PDF File/i });
    await expect(dlBtnFlat).toBeVisible({ timeout: 20_000 });
    const [dlFlat] = await Promise.all([page.waitForEvent('download'), dlBtnFlat.click()]);

    const flatOutBuf = await readDownloadBuffer(dlFlat);
    const flatOutDoc = await PDFDocument.load(flatOutBuf);
    expect(flatOutDoc.getForm().getFields().length).toBe(0);
    const extracted = await runPdftotext(flatOutBuf);
    expect(extracted).toContain('FLATTENED-VAL');

    // 4. Arabic RTL route check + Arabic input text shaping
    await page.goto('/ar/fill-pdf-form', { waitUntil: 'domcontentloaded' });
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    expect(await page.locator('[style]').count()).toBe(0);
    await expect(page.getByRole('heading', { level: 1 })).toContainText('تعبئة نماذج PDF');

    const arDrop = page.locator('[data-dropzone="true"][data-hydrated="true"]').first();
    await arDrop.locator('input[type="file"]').setInputFiles({
      name: 'arabic-form.pdf',
      mimeType: 'application/pdf',
      buffer: formPdf,
    });

    await page.locator('[data-acroform-field="applicant_name"] input').fill('أحمد المنصور');
    await page.getByRole('button', { name: 'حفظ نموذج PDF المعبأ' }).click();
    const arDlBtn = page.getByRole('button', { name: /تحميل ملف PDF/i });
    await expect(arDlBtn).toBeVisible({ timeout: 20_000 });
    const [arDl] = await Promise.all([page.waitForEvent('download'), arDlBtn.click()]);
    const arOutBuf = await readDownloadBuffer(arDl);
    expect(arOutBuf.length).toBeGreaterThan(formPdf.length);
  });
});
