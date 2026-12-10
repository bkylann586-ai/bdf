import { degrees, PDFImage, rgb } from 'pdf-lib';
import {
  EditPdfOptions,
  EditPdfOverlayLayer,
  ProcessingFile,
  ProcessingResult,
} from '../../types';
import { formatBytes, readFileAsArrayBuffer } from '../fileHelpers';
import { loadUnencryptedPdf } from '../pdfUtils';
import {
  drawVisualPdfLine,
  EmbeddedPdfFonts,
  embedMultilingualPdfFonts,
  wrapMultilingualText,
} from '../arabicPdfText';

function parseHexToRgb(hex: string) {
  const clean = hex.trim().replace(/^#/, '');
  if (/^[0-9a-f]{6}$/i.test(clean)) {
    const r = parseInt(clean.slice(0, 2), 16) / 255;
    const g = parseInt(clean.slice(2, 4), 16) / 255;
    const b = parseInt(clean.slice(4, 6), 16) / 255;
    return rgb(r, g, b);
  }
  return rgb(0.06, 0.09, 0.16);
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function decodeImageDataUrl(dataUrl: string): { bytes: Uint8Array; isJpeg: boolean } {
  const match = /^data:(image\/(?:png|jpe?g));base64,(.+)$/i.exec(dataUrl.trim());
  if (!match) {
    throw new Error('Overlay image must be encoded as a PNG or JPEG data URL.');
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

function mapDisplayPointToPdf(
  xR: number,
  yR: number,
  box: { x: number; y: number; width: number; height: number },
  rotAngle: number
): { x: number; y: number } {
  const nx = clamp01(xR);
  const ny = clamp01(yR);
  if (rotAngle === 90) {
    return {
      x: box.x + ny * box.width,
      y: box.y + nx * box.height,
    };
  }
  if (rotAngle === 180) {
    return {
      x: box.x + (1 - nx) * box.width,
      y: box.y + ny * box.height,
    };
  }
  if (rotAngle === 270) {
    return {
      x: box.x + (1 - ny) * box.width,
      y: box.y + (1 - nx) * box.height,
    };
  }
  return {
    x: box.x + nx * box.width,
    y: box.y + (1 - ny) * box.height,
  };
}

function mapDisplayRectToPdf(
  xR: number,
  yR: number,
  wR: number,
  hR: number,
  box: { x: number; y: number; width: number; height: number },
  rotAngle: number
): { x: number; y: number; width: number; height: number } {
  const topLeft = mapDisplayPointToPdf(xR, yR, box, rotAngle);
  const bottomRight = mapDisplayPointToPdf(xR + wR, yR + hR, box, rotAngle);
  const minX = Math.min(topLeft.x, bottomRight.x);
  const maxX = Math.max(topLeft.x, bottomRight.x);
  const minY = Math.min(topLeft.y, bottomRight.y);
  const maxY = Math.max(topLeft.y, bottomRight.y);
  return {
    x: minX,
    y: minY,
    width: Math.max(4, maxX - minX),
    height: Math.max(4, maxY - minY),
  };
}

export async function runEditPdfCore(
  fileItem: ProcessingFile,
  options: EditPdfOptions,
  onProgress?: (current: number, total: number, message: string) => void
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';
  const layers: EditPdfOverlayLayer[] = Array.isArray(options.layers) ? options.layers : [];

  if (layers.length === 0) {
    throw new Error(
      isAr
        ? 'أضف طبقة واحدة على الأقل (نص، تظليل، شكل، رسم حر، أو صورة) قبل حفظ الملف.'
        : 'Add at least one overlay layer (text, highlight, shape, drawing, or image) before saving.'
    );
  }

  onProgress?.(
    10,
    100,
    isAr ? 'جاري قراءة مستند PDF داخل Web Worker...' : 'Reading PDF document inside Web Worker...'
  );

  const buffer = await readFileAsArrayBuffer(fileItem.file);
  const pdfDoc = await loadUnencryptedPdf(buffer, { updateMetadata: false });
  const pages = pdfDoc.getPages();
  const totalPages = pages.length;

  const hasTextLayers = layers.some((layer) => layer.kind === 'text' && (layer.text || '').trim());
  let multilingualFonts: EmbeddedPdfFonts | null = null;
  if (hasTextLayers) {
    onProgress?.(
      25,
      100,
      isAr ? 'جاري تضمين خطوط النصوص العربية واللاتينية...' : 'Embedding multilingual fonts inside Worker...'
    );
    multilingualFonts = await embedMultilingualPdfFonts(pdfDoc);
  }

  const imageCache = new Map<string, PDFImage>();

  for (let i = 0; i < layers.length; i += 1) {
    const layer = layers[i];
    if (!Number.isInteger(layer.pageNumber) || layer.pageNumber < 1 || layer.pageNumber > totalPages) {
      continue;
    }

    const page = pages[layer.pageNumber - 1];
    const box = page.getCropBox() || page.getMediaBox();
    const rotAngle = ((page.getRotation().angle % 360) + 360) % 360;
    const xR = clamp01(layer.xRatio);
    const yR = clamp01(layer.yRatio);
    const wR = Math.max(0.015, Math.min(1 - xR, layer.widthRatio || 0.2));
    const hR = Math.max(0.015, Math.min(1 - yR, layer.heightRatio || 0.08));

    const color = parseHexToRgb(layer.color || '#0F172A');
    const strokeWidth = Math.max(0.75, Math.min(16, layer.strokeWidth || 2.5));
    const pdfRect = mapDisplayRectToPdf(xR, yR, wR, hR, box, rotAngle);

    if (layer.kind === 'highlight') {
      page.drawRectangle({
        x: pdfRect.x,
        y: pdfRect.y,
        width: pdfRect.width,
        height: pdfRect.height,
        color,
        opacity: Math.max(0.1, Math.min(0.85, layer.opacity ?? 0.35)),
      });
    } else if (layer.kind === 'rect') {
      page.drawRectangle({
        x: pdfRect.x,
        y: pdfRect.y,
        width: pdfRect.width,
        height: pdfRect.height,
        borderColor: color,
        borderWidth: strokeWidth,
        borderOpacity: Math.max(0.15, Math.min(1, layer.opacity ?? 1)),
        color: layer.filled ? color : undefined,
        opacity: layer.filled ? Math.max(0.1, Math.min(0.6, (layer.opacity ?? 0.25) * 0.4)) : undefined,
      });
    } else if (layer.kind === 'circle') {
      page.drawEllipse({
        x: pdfRect.x + pdfRect.width / 2,
        y: pdfRect.y + pdfRect.height / 2,
        xScale: Math.max(2, pdfRect.width / 2),
        yScale: Math.max(2, pdfRect.height / 2),
        borderColor: color,
        borderWidth: strokeWidth,
        borderOpacity: Math.max(0.15, Math.min(1, layer.opacity ?? 1)),
        color: layer.filled ? color : undefined,
        opacity: layer.filled ? Math.max(0.1, Math.min(0.6, (layer.opacity ?? 0.25) * 0.4)) : undefined,
      });
    } else if (layer.kind === 'line') {
      const startPt =
        layer.points && layer.points.length >= 2
          ? mapDisplayPointToPdf(layer.points[0].xRatio, layer.points[0].yRatio, box, rotAngle)
          : mapDisplayPointToPdf(xR, yR + hR / 2, box, rotAngle);
      const endPt =
        layer.points && layer.points.length >= 2
          ? mapDisplayPointToPdf(layer.points[1].xRatio, layer.points[1].yRatio, box, rotAngle)
          : mapDisplayPointToPdf(xR + wR, yR + hR / 2, box, rotAngle);
      page.drawLine({
        start: startPt,
        end: endPt,
        thickness: strokeWidth,
        color,
        opacity: Math.max(0.15, Math.min(1, layer.opacity ?? 1)),
      });
    } else if (layer.kind === 'draw') {
      const pts = layer.points || [];
      if (pts.length === 1) {
        const pt = mapDisplayPointToPdf(pts[0].xRatio, pts[0].yRatio, box, rotAngle);
        page.drawCircle({
          x: pt.x,
          y: pt.y,
          size: Math.max(1, strokeWidth / 2),
          color,
        });
      } else {
        for (let pIdx = 1; pIdx < pts.length; pIdx += 1) {
          const pA = mapDisplayPointToPdf(pts[pIdx - 1].xRatio, pts[pIdx - 1].yRatio, box, rotAngle);
          const pB = mapDisplayPointToPdf(pts[pIdx].xRatio, pts[pIdx].yRatio, box, rotAngle);
          page.drawLine({
            start: pA,
            end: pB,
            thickness: strokeWidth,
            color,
            opacity: Math.max(0.15, Math.min(1, layer.opacity ?? 1)),
          });
        }
      }
    } else if (layer.kind === 'text' && multilingualFonts) {
      const textVal = (layer.text || '').trim();
      if (textVal) {
        const fontSize = Math.max(8, Math.min(48, layer.fontSize || 14));
        const wrapped = wrapMultilingualText(
          textVal,
          fontSize,
          Math.max(40, pdfRect.width - 4),
          false,
          multilingualFonts,
          'auto'
        );
        const lineHeight = fontSize * 1.32;
        let baselineY = pdfRect.y + pdfRect.height - fontSize - 2;
        for (const line of wrapped) {
          if (baselineY < pdfRect.y - lineHeight * 0.5) break;
          drawVisualPdfLine(page, line.visual, multilingualFonts, {
            x: pdfRect.x + 2,
            y: baselineY,
            maxWidth: Math.max(36, pdfRect.width - 4),
            size: fontSize,
            bold: false,
            color,
            align: 'auto',
            dir: line.dir,
          });
          baselineY -= lineHeight;
        }
      }
    } else if (layer.kind === 'image' && layer.imageDataUrl) {
      let embedded = imageCache.get(layer.imageDataUrl);
      if (!embedded) {
        const { bytes, isJpeg } = decodeImageDataUrl(layer.imageDataUrl);
        embedded = isJpeg ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);
        imageCache.set(layer.imageDataUrl, embedded);
      }

      if (rotAngle === 90) {
        const vw = box.height;
        const vh = box.width;
        page.drawImage(embedded, {
          x: box.x + (yR + hR) * box.width,
          y: box.y + xR * box.height,
          width: wR * vw,
          height: hR * vh,
          rotate: degrees(90),
        });
      } else if (rotAngle === 180) {
        page.drawImage(embedded, {
          x: box.x + (1 - xR) * box.width,
          y: box.y + (yR + hR) * box.height,
          width: wR * box.width,
          height: hR * box.height,
          rotate: degrees(180),
        });
      } else if (rotAngle === 270) {
        const vw = box.height;
        const vh = box.width;
        page.drawImage(embedded, {
          x: box.x + (1 - (yR + hR)) * box.width,
          y: box.y + (1 - xR) * box.height,
          width: wR * vw,
          height: hR * vh,
          rotate: degrees(270),
        });
      } else {
        page.drawImage(embedded, {
          x: box.x + xR * box.width,
          y: box.y + box.height - (yR + hR) * box.height,
          width: wR * box.width,
          height: hR * box.height,
        });
      }
    }

    const pct = Math.min(88, 35 + Math.round(((i + 1) / layers.length) * 53));
    onProgress?.(
      pct,
      100,
      isAr
        ? `جاري تطبيق الطبقة (${i + 1} من ${layers.length})...`
        : `Embedding overlay layer (${i + 1} of ${layers.length})...`
    );
  }

  onProgress?.(
    94,
    100,
    isAr ? 'جاري حفظ ملف PDF المعدّل محلياً...' : 'Serializing edited PDF locally...'
  );

  const outputBytes = await pdfDoc.save({ useObjectStreams: true });
  const blob = new Blob([new Uint8Array(outputBytes)], { type: 'application/pdf' });
  const baseName = fileItem.name.replace(/\.pdf$/i, '') || 'document';

  onProgress?.(100, 100, isAr ? 'تم حفظ تعديلات PDF بنجاح.' : 'Edited PDF ready for download.');

  return {
    blob,
    downloadName: `${baseName}_edited.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: totalPages,
    itemCount: layers.length,
    message: isAr
      ? `تمت إضافة ${layers.length} طبقة فوق المستند محلياً (${formatBytes(fileItem.size)} ← ${formatBytes(blob.size)}).`
      : `Applied ${layers.length} overlay layer${layers.length === 1 ? '' : 's'} locally (${formatBytes(fileItem.size)} → ${formatBytes(blob.size)}).`,
  };
}
