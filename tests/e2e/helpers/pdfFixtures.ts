import { execFileSync } from 'node:child_process';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import type { Download, Page } from '@playwright/test';
import { PDFDocument, PDFName, StandardFonts, rgb } from 'pdf-lib';

export async function createTextPdfBuffer(
  labelPrefix: string,
  pageCount: number,
  extraLinesPerPage?: (pageNum: number) => string[]
): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  doc.setTitle(`${labelPrefix} Document`);
  doc.setAuthor('PDFQuick Test Harness');

  for (let p = 1; p <= pageCount; p++) {
    const page = doc.addPage([612, 792]);
    page.drawText(`${labelPrefix} PAGE ${p}`, {
      x: 54,
      y: 720,
      size: 18,
      font: bold,
      color: rgb(0.1, 0.15, 0.25),
    });
    page.drawText(`Deterministic Marker: MARKER_${labelPrefix.replace(/\s+/g, '_')}_P${p}`, {
      x: 54,
      y: 685,
      size: 12,
      font,
      color: rgb(0.2, 0.25, 0.35),
    });

    const lines = extraLinesPerPage ? extraLinesPerPage(p) : [];
    let y = 640;
    for (const line of lines) {
      page.drawText(line, { x: 54, y, size: 12, font, color: rgb(0.05, 0.05, 0.05) });
      y -= 24;
    }
  }

  return Buffer.from(await doc.save());
}

export async function createSensitiveRedactionPdfBuffer(): Promise<Buffer> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);

  doc.setTitle('Confidential Statement With SSN 123-45-6789');
  doc.setAuthor('Jordan Taylor Secret Author');
  doc.setSubject('Account 9876-5432-1098 Monthly Review');
  doc.setKeywords(['ssn-123-45-6789', 'acct-9876-5432-1098']);
  doc.setCreator('Private Payroll Generator v1');
  doc.setProducer('Private Producer v1');

  // Inject raw XMP metadata stream on Catalog
  const xmpXml = `<?xpacket begin="" id="W5M0MpCehiHzreSzNTczkc9d"?><x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"><rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Confidential Statement With SSN 123-45-6789</dc:title><dc:creator>Jordan Taylor Secret Author</dc:creator></rdf:Description></rdf:RDF></x:xmpmeta><?xpacket end="w"?>`;
  const xmpStream = doc.context.stream(Buffer.from(xmpXml, 'utf8'), {
    Type: PDFName.of('Metadata'),
    Subtype: PDFName.of('XML'),
  });
  const xmpRef = doc.context.register(xmpStream);
  doc.catalog.set(PDFName.of('Metadata'), xmpRef);

  const page1 = doc.addPage([612, 792]);
  page1.drawText('CONFIDENTIAL FINANCIAL STATEMENT', { x: 54, y: 730, size: 16, font: bold });
  page1.drawText('Taxpayer Name: Jordan M. Taylor', { x: 54, y: 690, size: 12, font });
  page1.drawText('SSN: 123-45-6789', { x: 54, y: 655, size: 13, font: bold });
  page1.drawText('Account Number: 9876-5432-1098', { x: 54, y: 620, size: 13, font: bold });
  page1.drawText('Public Summary Line: Annual Audit Complete', { x: 54, y: 560, size: 12, font });

  const page2 = doc.addPage([612, 792]);
  page2.drawText('PAGE 2 PUBLIC APPENDIX', { x: 54, y: 730, size: 14, font: bold });
  page2.drawText('No confidential tax identifiers appear on this page.', { x: 54, y: 690, size: 12, font });

  return Buffer.from(await doc.save());
}

export async function createRasterImageBuffer(
  page: Page,
  mime: 'image/jpeg' | 'image/png' | 'image/webp',
  label: string
): Promise<Buffer> {
  const base64 = await page.evaluate(
    async ({ mimeType, text }) => {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#102A56';
      ctx.fillRect(20, 20, canvas.width - 40, 80);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(text, 40, 72);
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), mimeType, 0.9)
      );
      const buf = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
      return btoa(bin);
    },
    { mimeType: mime, text: label }
  );
  return Buffer.from(base64, 'base64');
}

export async function createScannedOcrPdfBuffer(
  page: Page,
  lines: string[],
  lang: 'en' | 'ar' = 'en'
): Promise<Buffer> {
  const pngBase64 = await page.evaluate(
    async ({ textLines, isArabic }) => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 900;
      const ctx = canvas.getContext('2d')!;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#000000';
      ctx.font = 'bold 48px "Noto Sans Arabic", Arial, sans-serif';
      ctx.direction = isArabic ? 'rtl' : 'ltr';
      ctx.textAlign = isArabic ? 'right' : 'left';
      const x = isArabic ? 1100 : 80;
      let y = 160;
      for (const ln of textLines) {
        ctx.fillText(ln, x, y);
        y += 110;
      }
      const blob = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('png blob failed'))), 'image/png')
      );
      const buf = new Uint8Array(await blob.arrayBuffer());
      let bin = '';
      for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
      return btoa(bin);
    },
    { textLines: lines, isArabic: lang === 'ar' }
  );

  const doc = await PDFDocument.create();
  const img = await doc.embedPng(Buffer.from(pngBase64, 'base64'));
  const pdfPage = doc.addPage([600, 450]);
  pdfPage.drawImage(img, { x: 0, y: 0, width: 600, height: 450 });
  return Buffer.from(await doc.save());
}

export async function encryptPdfWithQpdf(
  inputBuffer: Buffer,
  userPassword: string,
  ownerPassword: string
): Promise<Buffer> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdfquick-qpdf-'));
  const inPath = path.join(tmpDir, 'in.pdf');
  const outPath = path.join(tmpDir, 'out.pdf');
  try {
    await fs.writeFile(inPath, inputBuffer);
    execFileSync(
      'qpdf',
      ['--encrypt', userPassword, ownerPassword, '256', '--', inPath, outPath],
      { stdio: 'pipe' }
    );
    return await fs.readFile(outPath);
  } catch (err: any) {
    if (err?.code !== 'ENOENT') throw err;
    const { createQpdf } = await import('@mssio/qpdf-wasm');
    const qpdf = await createQpdf({ inline: true });
    try {
      const result = await qpdf.encrypt(new Uint8Array(inputBuffer), {
        userPassword,
        ownerPassword,
        bits: 256,
      });
      return Buffer.from(result.output);
    } finally {
      await qpdf.terminate();
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

export async function readDownloadBuffer(download: Download): Promise<Buffer> {
  const stream = await download.createReadStream();
  if (stream) {
    const chunks: Buffer[] = [];
    for await (const chunk of stream) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks);
  }
  const filePath = await download.path();
  if (!filePath) throw new Error('Download path is unavailable');
  return fs.readFile(filePath);
}

export async function runPdftotext(pdfBuffer: Buffer): Promise<string> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdfquick-pdftotext-'));
  const inPath = path.join(tmpDir, 'doc.pdf');
  try {
    await fs.writeFile(inPath, pdfBuffer);
    return execFileSync('pdftotext', [inPath, '-'], { encoding: 'utf8' });
  } catch (err: any) {
    if (err?.code !== 'ENOENT') throw err;
    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const standardFontDataUrl = path.resolve('node_modules/pdfjs-dist/standard_fonts') + path.sep;
    const loadingTask = pdfjsLib.getDocument({
      data: new Uint8Array(pdfBuffer),
      enableXfa: false,
      standardFontDataUrl,
    });
    const pdf = await loadingTask.promise;
    try {
      const pageTexts: string[] = [];
      for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
        const page = await pdf.getPage(pageNum);
        const content = await page.getTextContent();
        pageTexts.push(
          content.items
            .map((item: any) => (typeof item?.str === 'string' ? item.str : ''))
            .join(' ')
        );
      }
      return pageTexts.join('\n');
    } finally {
      await pdf.cleanup?.();
      await loadingTask.destroy();
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}

export async function inspectQpdfJson(pdfBuffer: Buffer): Promise<any> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'pdfquick-qpdfjson-'));
  const inPath = path.join(tmpDir, 'doc.pdf');
  try {
    await fs.writeFile(inPath, pdfBuffer);
    const raw = execFileSync('qpdf', ['--json', inPath], { encoding: 'utf8' });
    return JSON.parse(raw);
  } catch (err: any) {
    if (err?.code !== 'ENOENT') throw err;
    const { createQpdf } = await import('@mssio/qpdf-wasm');
    const qpdf = await createQpdf({ inline: true });
    try {
      const info = await qpdf.info(new Uint8Array(pdfBuffer));
      return {
        encrypt: { encrypted: Boolean(info.encrypted) },
        ...info,
      };
    } finally {
      await qpdf.terminate();
    }
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
}
