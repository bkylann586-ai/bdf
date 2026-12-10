import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { encryptSamplePdfBytes } from './unlockPdf';

/**
 * Generate a realistic multi-page sample PDF file for testing
 */
export async function createSamplePdf(
  title: string = 'Sample Document',
  pageCount: number = 3
): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

  for (let i = 1; i <= pageCount; i++) {
    const page = doc.addPage([595.28, 841.89]); // A4
    const { width, height } = page.getSize();

    // Header bar
    page.drawRectangle({
      x: 40,
      y: height - 80,
      width: width - 80,
      height: 40,
      color: rgb(0.95, 0.97, 1.0),
    });

    page.drawText('PDFQuick Test Suite', {
      x: 50,
      y: height - 65,
      size: 11,
      font: boldFont,
      color: rgb(0.1, 0.4, 0.8),
    });

    page.drawText(`${title} – Page ${i} of ${pageCount}`, {
      x: 50,
      y: height - 130,
      size: 20,
      font: boldFont,
      color: rgb(0.1, 0.15, 0.25),
    });

    const bodyParagraphs = [
      `This is page ${i} of an authentic sample PDF generated locally inside your web browser.`,
      'This document contains standard vector typography, geometry, and layout structures suitable for testing merge, split, compression, and image conversion workflows.',
      'All processing runs client-side using JavaScript and HTML5 Canvas rendering engines. No data is transmitted to external servers.',
      `Checksum timestamp: ${new Date().toISOString()} | Section ID: 0x${Math.floor(Math.random() * 0xffffff).toString(16)}`,
    ];

    let currentY = height - 170;
    for (const paragraph of bodyParagraphs) {
      page.drawText(paragraph, {
        x: 50,
        y: currentY,
        size: 11,
        font,
        color: rgb(0.3, 0.35, 0.4),
        maxWidth: width - 100,
        lineHeight: 16,
      });
      currentY -= 40;
    }

    // Draw a visual test graphic
    page.drawRectangle({
      x: 50,
      y: currentY - 100,
      width: 140,
      height: 80,
      borderColor: rgb(0.2, 0.5, 0.9),
      borderWidth: 1.5,
      color: rgb(0.96, 0.98, 1.0),
    });

    page.drawText(`Page #${i} Block`, {
      x: 65,
      y: currentY - 60,
      size: 12,
      font: boldFont,
      color: rgb(0.1, 0.3, 0.7),
    });

    // Page footer
    page.drawText(`Page ${i} of ${pageCount} · PDFQuick Local Processing Engine`, {
      x: 50,
      y: 40,
      size: 9,
      font,
      color: rgb(0.5, 0.55, 0.6),
    });
  }

  const bytes = await doc.save();
  const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return new File([bytes.buffer as ArrayBuffer], `${safeName}-${pageCount}p.pdf`, {
    type: 'application/pdf',
  });
}

/**
 * Generate a sample PDF with populated Info metadata (Title, Author, Creation Date, etc.)
 * for testing the Edit PDF Metadata tool.
 */
export async function createSampleMetadataPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

  doc.setTitle('Q4 Financial Summary Report', { showInWindowTitleBar: true });
  doc.setAuthor('Jordan Taylor');
  doc.setSubject('Quarterly operational review and budget variance summary');
  doc.setKeywords(['finance', 'quarterly-report', 'budget', '2025']);
  doc.setCreator('PDFQuick Document Studio');
  doc.setProducer('PDFQuick Client Metadata Engine');
  doc.setCreationDate(new Date(2025, 10, 15, 9, 30, 0));
  doc.setModificationDate(new Date(2025, 10, 18, 14, 15, 0));

  for (let i = 1; i <= 2; i++) {
    const page = doc.addPage([612, 792]); // US Letter
    const { height } = page.getSize();
    page.drawText(`Q4 Financial Summary Report – Page ${i} of 2`, {
      x: 54,
      y: height - 72,
      size: 18,
      font: boldFont,
      color: rgb(0.1, 0.16, 0.28),
    });
    page.drawText(
      'Sample document with embedded Title, Author, Creation Date, Subject, and Keywords properties ready for client-side metadata inspection and editing.',
      {
        x: 54,
        y: height - 114,
        size: 11,
        font,
        color: rgb(0.3, 0.36, 0.45),
        maxWidth: 504,
        lineHeight: 16,
      }
    );
  }

  const bytes = await doc.save();
  return new File([bytes.buffer as ArrayBuffer], 'q4-summary-sample.pdf', {
    type: 'application/pdf',
  });
}

/**
 * Generate a sample JPG/PNG image File for testing Images-to-PDF
 */
export function createSampleImage(
  title: string = 'Sample Photo',
  width: number = 800,
  height: number = 600,
  format: 'image/jpeg' | 'image/png' = 'image/jpeg'
): Promise<File> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    // Clean gradient background
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#1e293b');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Inner card
    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(40, 40, width - 80, height - 80);

    // Text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(title, 70, 110);

    ctx.font = '20px sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`Resolution: ${width} × ${height}px`, 70, 150);
    ctx.fillText('Generated locally in browser for PDFQuick conversion test', 70, 185);

    // Visual shapes
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.strokeRect(70, 220, 240, 140);
    ctx.fillStyle = '#38bdf8';
    ctx.font = '16px monospace';
    ctx.fillText('Sample Graphical Asset', 85, 295);

    canvas.toBlob(
      (blob) => {
        const ext = format === 'image/jpeg' ? 'jpg' : 'png';
        const file = new File([blob!], `${title.toLowerCase().replace(/\s+/g, '-')}.${ext}`, {
          type: format,
        });
        resolve(file);
      },
      format,
      0.9
    );
  });
}

/**
 * Generate a 2-page scanned-style image-only PDF (no embedded text layer)
 * so users can test Tesseract.js OCR recognition immediately in the browser.
 */
export async function createSampleScannedPdf(): Promise<File> {
  if (typeof document === 'undefined') {
    throw new Error('Scanned sample generation requires a browser canvas environment.');
  }

  const doc = await PDFDocument.create();
  const samplePages = [
    {
      heading: 'INVOICE #PQ-2026-0418',
      sub: 'ACME LOGISTICS LLC · 742 MARKET ST, SAN FRANCISCO, CA 94103',
      lines: [
        'Bill To: Northstar Advisory Group',
        'Statement Period: November 1 - November 30, 2026',
        '1. Annual Cloud Archive & Audit Bundle ........... $1,250.00',
        '2. Compliance Document Verification Fee .......... $340.00',
        'Subtotal: $1,590.00 | Tax (0.0%): $0.00',
        'Total Amount Due: $1,590.00 USD',
        'Payment Reference: ACH-88412-VERIFIED',
      ],
    },
    {
      heading: 'DELIVERY CONFIRMATION MEMO',
      sub: 'PAGE 2 OF 2 · SCANNED RASTER RECORD (NO VECTOR TEXT)',
      lines: [
        'This sample page was rasterized onto an off-screen HTML5 canvas',
        'and embedded purely as a PNG bitmap image with zero PDF text',
        'operators. Optical Character Recognition (OCR) is required to',
        'extract these words and build a searchable PDF text layer.',
        'Signed by: Jordan Taylor · Date: 2026-11-23',
      ],
    },
  ];

  for (const pageSpec of samplePages) {
    const canvas = document.createElement('canvas');
    canvas.width = 1190;
    canvas.height = 1684;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Could not initialize 2D canvas context for sample scan.');
    }

    // Crisp off-white paper look
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    ctx.strokeRect(64, 64, canvas.width - 128, canvas.height - 128);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 42px sans-serif';
    ctx.fillText(pageSpec.heading, 110, 180);

    ctx.fillStyle = '#334155';
    ctx.font = '600 22px monospace';
    ctx.fillText(pageSpec.sub, 110, 235);

    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(110, 270);
    ctx.lineTo(canvas.width - 110, 270);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = '28px sans-serif';
    let y = 360;
    for (const line of pageSpec.lines) {
      ctx.fillText(line, 110, y);
      y += 72;
    }

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to encode sample scan image'))),
        'image/png'
      );
    });

    const pngBytes = new Uint8Array(await blob.arrayBuffer());
    canvas.width = 0;
    canvas.height = 0;

    const img = await doc.embedPng(pngBytes);
    const page = doc.addPage([595.28, 841.89]);
    page.drawImage(img, { x: 0, y: 0, width: 595.28, height: 841.89 });
  }

  const pdfBytes = await doc.save();
  return new File([pdfBytes.buffer as ArrayBuffer], 'sample-scanned-invoice-2p.pdf', {
    type: 'application/pdf',
  });
}

export const SAMPLE_ENCRYPTED_PDF_PASSWORD = 'pdfquick-demo';

/**
 * Generate a 2-page AES-256 encrypted sample PDF locally so users can test
 * the Unlock PDF tool immediately with the demo password ("pdfquick-demo").
 */
export async function createSampleEncryptedPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);

  for (let i = 1; i <= 2; i++) {
    const page = doc.addPage([612, 792]);
    const { height } = page.getSize();
    page.drawText(`Protected Sample Statement – Page ${i} of 2`, {
      x: 54,
      y: height - 72,
      size: 18,
      font: boldFont,
      color: rgb(0.1, 0.16, 0.28),
    });
    page.drawText(
      'This PDF was encrypted locally inside your browser with AES-256 encryption using the demo password "pdfquick-demo". After unlocking, all vector text remains crisp and searchable.',
      {
        x: 54,
        y: height - 114,
        size: 11,
        font,
        color: rgb(0.3, 0.36, 0.45),
        maxWidth: 504,
        lineHeight: 16,
      }
    );
  }

  const plainBytes = await doc.save();
  const encryptedBytes = await encryptSamplePdfBytes(
    plainBytes,
    SAMPLE_ENCRYPTED_PDF_PASSWORD,
    'pdfquick-owner-demo'
  );

  return new File([encryptedBytes], 'protected-statement-sample.pdf', {
    type: 'application/pdf',
  });
}

/**
 * Generate a clean interactive AcroForm sample PDF with TextFields, CheckBox,
 * Dropdown, and RadioGroup controls for local Fill PDF Form testing.
 */
export async function createSampleAcroFormPdf(): Promise<File> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([612, 792]);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const regular = await doc.embedFont(StandardFonts.Helvetica);
  const form = doc.getForm();

  page.drawText('PDFQuick Interactive Client Intake Form (Sample AcroForm)', {
    x: 48,
    y: 740,
    size: 16,
    font: bold,
    color: rgb(0.06, 0.16, 0.34),
  });

  page.drawText('Full Legal Name:', { x: 48, y: 695, size: 11, font: bold, color: rgb(0.15, 0.2, 0.3) });
  const nameField = form.createTextField('full_name');
  nameField.setText('');
  nameField.addToPage(page, { x: 180, y: 686, width: 340, height: 24 });

  page.drawText('Email Address:', { x: 48, y: 650, size: 11, font: bold, color: rgb(0.15, 0.2, 0.3) });
  const emailField = form.createTextField('email');
  emailField.setText('');
  emailField.addToPage(page, { x: 180, y: 641, width: 340, height: 24 });

  page.drawText('Account Tier:', { x: 48, y: 605, size: 11, font: bold, color: rgb(0.15, 0.2, 0.3) });
  const tierDropdown = form.createDropdown('account_tier');
  tierDropdown.addOptions(['Standard Checking', 'Business Gold', 'Enterprise Treasury']);
  tierDropdown.select('Standard Checking');
  tierDropdown.addToPage(page, { x: 180, y: 596, width: 220, height: 24 });

  page.drawText('Delivery Preference:', { x: 48, y: 558, size: 11, font: bold, color: rgb(0.15, 0.2, 0.3) });
  const deliveryRadio = form.createRadioGroup('delivery_method');
  page.drawText('Digital PDF', { x: 205, y: 558, size: 10, font: regular, color: rgb(0.2, 0.25, 0.35) });
  deliveryRadio.addOptionToPage('Digital', page, { x: 180, y: 554, width: 16, height: 16 });
  page.drawText('Paper Mail', { x: 315, y: 558, size: 10, font: regular, color: rgb(0.2, 0.25, 0.35) });
  deliveryRadio.addOptionToPage('Mail', page, { x: 290, y: 554, width: 16, height: 16 });
  deliveryRadio.select('Digital');

  const agreeBox = form.createCheckBox('agree_terms');
  agreeBox.addToPage(page, { x: 48, y: 505, width: 18, height: 18 });
  page.drawText('I confirm the entered details are accurate.', {
    x: 76,
    y: 509,
    size: 11,
    font: regular,
    color: rgb(0.15, 0.2, 0.3),
  });

  page.drawText('Additional Notes:', { x: 48, y: 465, size: 11, font: bold, color: rgb(0.15, 0.2, 0.3) });
  const notesField = form.createTextField('notes');
  notesField.enableMultiline();
  notesField.addToPage(page, { x: 48, y: 380, width: 472, height: 74 });

  const bytes = await doc.save();
  return new File([bytes.buffer as ArrayBuffer], 'sample-interactive-form.pdf', {
    type: 'application/pdf',
  });
}

/**
 * Generate a pair of v1 vs v2 contract summary PDFs for local Compare PDFs testing.
 */
export async function createSampleComparisonPair(): Promise<{ fileA: File; fileB: File }> {
  const buildVersion = async (version: 'v1' | 'v2'): Promise<File> => {
    const doc = await PDFDocument.create();
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const regular = await doc.embedFont(StandardFonts.Helvetica);

    const p1 = doc.addPage([612, 792]);
    p1.drawText(`Master Service Agreement — ${version.toUpperCase()}`, {
      x: 50,
      y: 735,
      size: 16,
      font: bold,
      color: rgb(0.06, 0.16, 0.34),
    });
    const p1Lines =
      version === 'v1'
        ? [
            'Client: Northstar Advisory Group LLC',
            'Effective Date: January 1, 2026',
            'Payment Terms: Net 30 calendar days from invoice date.',
            'Monthly Retainer Fee: $2,400 USD per billing cycle.',
            'Governing Law: State of Delaware.',
          ]
        : [
            'Client: Northstar Advisory Group LLC',
            'Effective Date: February 1, 2026',
            'Payment Terms: Net 15 calendar days from invoice date.',
            'Monthly Retainer Fee: $2,750 USD per billing cycle.',
            'Security Addendum: SOC-2 audit schedule included.',
            'Governing Law: State of Delaware.',
          ];
    p1Lines.forEach((line, idx) => {
      p1.drawText(line, {
        x: 50,
        y: 690 - idx * 24,
        size: 11,
        font: regular,
        color: rgb(0.15, 0.2, 0.3),
      });
    });

    const p2 = doc.addPage([612, 792]);
    p2.drawText('Appendix A — Unchanged Delivery Schedule', {
      x: 50,
      y: 735,
      size: 14,
      font: bold,
      color: rgb(0.06, 0.16, 0.34),
    });
    p2.drawText('Quarterly reviews occur on the first Monday of each quarter.', {
      x: 50,
      y: 700,
      size: 11,
      font: regular,
      color: rgb(0.2, 0.25, 0.35),
    });

    const out = await doc.save();
    return new File([out.buffer as ArrayBuffer], `service-agreement-${version}.pdf`, {
      type: 'application/pdf',
    });
  };

  const [fileA, fileB] = await Promise.all([buildVersion('v1'), buildVersion('v2')]);
  return { fileA, fileB };
}

/**
 * Create a 2-page PDF with an intentionally damaged startxref offset and xref entry
 * so users and automated tests can verify local qpdf-wasm xref recovery.
 */
export async function createDamagedSamplePdf(): Promise<File> {
  const cleanFile = await createSamplePdf('Corrupted XRef Recovery Sample', 2);
  const loaded = await PDFDocument.load(await cleanFile.arrayBuffer());
  const bytes = await loaded.save({ useObjectStreams: false });
  const raw = new TextDecoder('latin1').decode(bytes);

  const damaged = raw
    .replace(/startxref\s+\d+/g, 'startxref\n999999')
    .replace(/(\d{10} 00000 n)/g, '0000000042 00000 n');

  const outBytes = new Uint8Array(damaged.length);
  for (let i = 0; i < damaged.length; i += 1) {
    outBytes[i] = damaged.charCodeAt(i) & 0xff;
  }

  return new File([outBytes.buffer as ArrayBuffer], 'damaged-xref-sample.pdf', {
    type: 'application/pdf',
  });
}
