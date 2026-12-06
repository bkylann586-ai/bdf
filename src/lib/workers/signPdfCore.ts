import { degrees } from 'pdf-lib';
import { ProcessingFile, ProcessingResult, SignPdfOptions } from '../../types';
import { formatBytes, readFileAsArrayBuffer } from '../fileHelpers';
import { loadUnencryptedPdf } from '../pdfUtils';

function decodeDataUrl(dataUrl: string): { bytes: Uint8Array; isJpeg: boolean } {
  const match = /^data:(image\/(?:png|jpe?g));base64,(.+)$/i.exec(dataUrl.trim());
  if (!match) {
    throw new Error('Signature must be encoded as a PNG or JPEG data URL.');
  }
  const mime = match[1].toLowerCase();
  const base64 = match[2];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return {
    bytes,
    isJpeg: mime === 'image/jpeg' || mime === 'image/jpg',
  };
}

function clamp01(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(1, val));
}

export async function runSignPdfCore(
  fileItem: ProcessingFile,
  options: SignPdfOptions,
  onProgress?: (current: number, total: number, message: string) => void
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';

  if (!options.placements || options.placements.length === 0) {
    throw new Error(
      isAr
        ? 'يرجى وضع التوقيع على صفحة واحدة على الأقل قبل حفظ المستند.'
        : 'Please place your signature on at least one page before saving.'
    );
  }

  onProgress?.(
    10,
    100,
    isAr ? 'جاري قراءة مستند PDF داخل العامل...' : 'Reading PDF document inside Web Worker...'
  );

  const buffer = await readFileAsArrayBuffer(fileItem.file);
  const pdfDoc = await loadUnencryptedPdf(buffer, { updateMetadata: false });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;

  onProgress?.(
    30,
    100,
    isAr ? 'جاري تضمين صورة التوقيع في المستند...' : 'Embedding signature asset into PDF...'
  );

  const { bytes: sigBytes, isJpeg } = decodeDataUrl(options.signatureDataUrl);
  const embeddedSignature = isJpeg
    ? await pdfDoc.embedJpg(sigBytes)
    : await pdfDoc.embedPng(sigBytes);

  const placementsTotal = options.placements.length;

  for (let i = 0; i < placementsTotal; i += 1) {
    const p = options.placements[i];
    if (!Number.isInteger(p.pageNumber) || p.pageNumber < 1 || p.pageNumber > totalPages) {
      continue;
    }

    const page = pages[p.pageNumber - 1];
    const box = page.getCropBox() || page.getMediaBox();
    const rotAngle = ((page.getRotation().angle % 360) + 360) % 360;

    const xR = clamp01(p.xRatio);
    const yR = clamp01(p.yRatio);
    const wR = Math.max(0.02, Math.min(1 - xR, p.widthRatio));
    const hR = Math.max(0.02, Math.min(1 - yR, p.heightRatio));

    if (rotAngle === 90) {
      const vw = box.height;
      const vh = box.width;
      const drawW = wR * vw;
      const drawH = hR * vh;
      const anchorX = box.x + (yR + hR) * box.width;
      const anchorY = box.y + xR * box.height;
      page.drawImage(embeddedSignature, {
        x: anchorX,
        y: anchorY,
        width: drawW,
        height: drawH,
        rotate: degrees(90),
      });
    } else if (rotAngle === 180) {
      const drawW = wR * box.width;
      const drawH = hR * box.height;
      const anchorX = box.x + (1 - xR) * box.width;
      const anchorY = box.y + (yR + hR) * box.height;
      page.drawImage(embeddedSignature, {
        x: anchorX,
        y: anchorY,
        width: drawW,
        height: drawH,
        rotate: degrees(180),
      });
    } else if (rotAngle === 270) {
      const vw = box.height;
      const vh = box.width;
      const drawW = wR * vw;
      const drawH = hR * vh;
      const anchorX = box.x + (1 - (yR + hR)) * box.width;
      const anchorY = box.y + (1 - xR) * box.height;
      page.drawImage(embeddedSignature, {
        x: anchorX,
        y: anchorY,
        width: drawW,
        height: drawH,
        rotate: degrees(270),
      });
    } else {
      const drawW = wR * box.width;
      const drawH = hR * box.height;
      const drawX = box.x + xR * box.width;
      const drawY = box.y + box.height - (yR + hR) * box.height;
      page.drawImage(embeddedSignature, {
        x: drawX,
        y: drawY,
        width: drawW,
        height: drawH,
      });
    }

    const pct = Math.min(88, 35 + Math.round(((i + 1) / placementsTotal) * 53));
    onProgress?.(
      pct,
      100,
      isAr
        ? `جاري تطبيق التوقيع (${i + 1} من ${placementsTotal})...`
        : `Applying signature placement (${i + 1} of ${placementsTotal})...`
    );
  }

  onProgress?.(
    92,
    100,
    isAr ? 'جاري حفظ ملف PDF الموقّع محلياً...' : 'Serializing signed PDF locally...'
  );

  const outputBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(outputBytes)], { type: 'application/pdf' });
  const baseName = fileItem.name.replace(/\.pdf$/i, '') || 'document';

  onProgress?.(100, 100, isAr ? 'تم توقيع المستند بنجاح.' : 'Signed PDF ready for download.');

  return {
    blob,
    downloadName: `${baseName}_signed.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: totalPages,
    itemCount: placementsTotal,
    message: isAr
      ? `تم تثبيت ${placementsTotal} توقيعاً داخل ملف PDF في ذاكرة متصفحك (${formatBytes(fileItem.size)} ← ${formatBytes(blob.size)}).`
      : `Embedded ${placementsTotal} signature placement${placementsTotal === 1 ? '' : 's'} into your PDF locally (${formatBytes(fileItem.size)} → ${formatBytes(blob.size)}).`,
  };
}
