import { CropPdfOptions, ProcessingFile, ProcessingResult } from '../../types';
import { formatBytes, readFileAsArrayBuffer } from '../fileHelpers';
import { loadUnencryptedPdf, parsePageRange } from '../pdfUtils';

export interface CropPdfProgressCallback {
  (current: number, total: number, message: string): void;
}

function throwIfAborted(signal?: AbortSignal, isAr?: boolean): void {
  if (signal?.aborted) {
    const err = new Error(isAr ? 'تم إلغاء قص المستند.' : 'PDF cropping cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

function sanitizeMargin(value: number, label: string, isAr: boolean): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(
      isAr
        ? `يجب أن يكون هامش ${label} صفراً أو رقماً موجباً.`
        : `${label} crop margin must be zero or a positive number.`
    );
  }
  return value;
}

export async function runCropPdfCore(
  fileItem: ProcessingFile,
  options: CropPdfOptions,
  onProgress?: CropPdfProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';

  const rawTop = sanitizeMargin(options.top, isAr ? 'العلوي' : 'Top', isAr);
  const rawRight = sanitizeMargin(options.right, isAr ? 'الأيمن' : 'Right', isAr);
  const rawBottom = sanitizeMargin(options.bottom, isAr ? 'السفلي' : 'Bottom', isAr);
  const rawLeft = sanitizeMargin(options.left, isAr ? 'الأيسر' : 'Left', isAr);

  if (options.unit === 'percent') {
    if (rawTop + rawBottom >= 98 || rawLeft + rawRight >= 98) {
      throw new Error(
        isAr
          ? 'مجموع نسب القص في الاتجاهين يجب أن يترك مساحة مرئية للصفحة.'
          : 'Combined crop percentages must leave a visible page area.'
      );
    }
  }

  throwIfAborted(signal, isAr);
  onProgress?.(
    1,
    4,
    isAr ? 'جاري قراءة مستند PDF داخل العامل...' : 'Reading PDF document inside Web Worker...'
  );

  const buffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal, isAr);

  const pdfDoc = await loadUnencryptedPdf(buffer, { updateMetadata: false });
  throwIfAborted(signal, isAr);

  const pages = pdfDoc.getPages();
  const totalPages = pages.length;
  if (totalPages === 0) {
    throw new Error(isAr ? 'لا يحتوي مستند PDF على أي صفحات.' : 'The PDF document contains no pages.');
  }

  let targetIndices: number[];
  if (options.pageSelection === 'all') {
    targetIndices = Array.from({ length: totalPages }, (_, i) => i);
  } else {
    targetIndices = parsePageRange(options.pageRange, totalPages, options.language);
  }

  if (targetIndices.length === 0) {
    throw new Error(
      isAr ? 'يرجى تحديد صفحة واحدة على الأقل للقص.' : 'Please select at least 1 valid page to crop.'
    );
  }

  onProgress?.(
    2,
    4,
    isAr
      ? `جاري تطبيق حدود القص على ${targetIndices.length} صفحة...`
      : `Applying crop box to ${targetIndices.length} page(s)...`
  );

  let lastCroppedSize: { width: number; height: number } | null = null;

  for (let i = 0; i < targetIndices.length; i++) {
    throwIfAborted(signal, isAr);
    const pageIdx = targetIndices[i];
    const page = pages[pageIdx];
    const box = page.getCropBox() || page.getMediaBox();
    const rotAngle = ((page.getRotation().angle % 360) + 360) % 360;

    const visualWidth = rotAngle === 90 || rotAngle === 270 ? box.height : box.width;
    const visualHeight = rotAngle === 90 || rotAngle === 270 ? box.width : box.height;

    const topInset = options.unit === 'percent' ? (rawTop / 100) * visualHeight : rawTop;
    const bottomInset = options.unit === 'percent' ? (rawBottom / 100) * visualHeight : rawBottom;
    const leftInset = options.unit === 'percent' ? (rawLeft / 100) * visualWidth : rawLeft;
    const rightInset = options.unit === 'percent' ? (rawRight / 100) * visualWidth : rawRight;

    const remainingVisualWidth = visualWidth - leftInset - rightInset;
    const remainingVisualHeight = visualHeight - topInset - bottomInset;

    if (remainingVisualWidth < 24 || remainingVisualHeight < 24) {
      throw new Error(
        isAr
          ? `هوامش القص أكبر من أبعاد الصفحة ${pageIdx + 1} (يجب أن يتبقى على الأقل 24 نقطة عرضاً وارتفاعاً).`
          : `Crop margins exceed page ${pageIdx + 1} bounds (must leave at least 24 pt width and height).`
      );
    }

    let x: number;
    let y: number;
    let w: number;
    let h: number;

    if (rotAngle === 90) {
      x = box.x + topInset;
      y = box.y + leftInset;
      w = box.width - topInset - bottomInset;
      h = box.height - leftInset - rightInset;
    } else if (rotAngle === 180) {
      x = box.x + rightInset;
      y = box.y + topInset;
      w = box.width - rightInset - leftInset;
      h = box.height - topInset - bottomInset;
    } else if (rotAngle === 270) {
      x = box.x + bottomInset;
      y = box.y + rightInset;
      w = box.width - topInset - bottomInset;
      h = box.height - leftInset - rightInset;
    } else {
      x = box.x + leftInset;
      y = box.y + bottomInset;
      w = box.width - leftInset - rightInset;
      h = box.height - topInset - bottomInset;
    }

    if (w < 24 || h < 24) {
      throw new Error(
        isAr
          ? `الأبعاد الناتجة للصفحة ${pageIdx + 1} أصغر من الحد الأدنى (24 نقطة).`
          : `Resulting bounds on page ${pageIdx + 1} are smaller than the 24 pt minimum.`
      );
    }

    page.setCropBox(x, y, w, h);
    page.setMediaBox(x, y, w, h);
    lastCroppedSize = {
      width: Math.round(remainingVisualWidth),
      height: Math.round(remainingVisualHeight),
    };
  }

  throwIfAborted(signal, isAr);
  onProgress?.(
    3,
    4,
    isAr ? 'جاري حفظ ملف PDF المقصوص محلياً...' : 'Serializing cropped PDF locally...'
  );

  const outputBytes = await pdfDoc.save({ useObjectStreams: true });
  throwIfAborted(signal, isAr);

  onProgress?.(4, 4, isAr ? 'تم قص الصفحات بنجاح.' : 'Cropped PDF ready for download.');

  const blob = new Blob([new Uint8Array(outputBytes)], { type: 'application/pdf' });
  const baseName = fileItem.name.replace(/\.pdf$/i, '') || 'document';
  const dimsText = lastCroppedSize ? ` (${lastCroppedSize.width}×${lastCroppedSize.height} pt)` : '';

  return {
    blob,
    downloadName: `${baseName}_cropped.pdf`,
    fileSize: blob.size,
    originalSize: fileItem.size,
    pageCount: totalPages,
    itemCount: targetIndices.length,
    message: isAr
      ? `تم قص ${targetIndices.length} صفحة محلياً دون فقدان النصوص${dimsText} (${formatBytes(fileItem.size)} ← ${formatBytes(blob.size)}).`
      : `Cropped ${targetIndices.length} page(s) losslessly${dimsText} (${formatBytes(fileItem.size)} → ${formatBytes(blob.size)}).`,
  };
}
