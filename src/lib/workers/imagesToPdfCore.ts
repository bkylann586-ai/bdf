import { PDFDocument } from 'pdf-lib';
import { ProcessingFile, ProcessingResult, ImagesToPdfOptions } from '../../types';
import { readFileAsArrayBuffer } from '../fileHelpers';
import { supportsWorkerCanvas2d, WorkerCanvasFallbackError } from './workerCapabilities';

export interface ImagesToPdfProgressCallback {
  (current: number, total: number, message: string): void;
}

export interface ImagesToPdfBatchOptions {
  signal?: AbortSignal;
  onItemStatus?: (
    index: number,
    status: 'processing' | 'completed' | 'error',
    itemPercent?: number,
    detail?: string
  ) => void;
}

const yieldToEventLoop = (): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, 0));

function createAbortError(): Error {
  const err = new Error('Batch image conversion was cancelled.');
  err.name = 'AbortError';
  return err;
}

const PAGE_SIZES = {
  a4: { width: 595.28, height: 841.89 },
  letter: { width: 612, height: 792 },
};

const MARGIN_SIZES = {
  none: 0,
  small: 18, // 0.25 inch
  large: 36, // 0.5 inch
};

async function reencodeBlobToJpegViaCanvas(
  blob: Blob,
  width: number,
  height: number,
  quality: number
): Promise<ArrayBuffer> {
  if (typeof createImageBitmap === 'function' && supportsWorkerCanvas2d()) {
    const bitmap = await createImageBitmap(blob);
    try {
      const targetW = Math.max(1, width || bitmap.width);
      const targetH = Math.max(1, height || bitmap.height);
      const canvas = new OffscreenCanvas(targetW, targetH);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new WorkerCanvasFallbackError('Failed to create OffscreenCanvas 2D context');
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
      ctx.drawImage(bitmap, 0, 0, targetW, targetH);
      const outBlob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
      canvas.width = 0;
      canvas.height = 0;
      return outBlob.arrayBuffer();
    } finally {
      bitmap.close?.();
    }
  }

  if (typeof Image !== 'undefined' && typeof document !== 'undefined') {
    const objUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Could not decode image file.'));
        el.src = objUrl;
      });
      const targetW = Math.max(1, width || img.naturalWidth || img.width);
      const targetH = Math.max(1, height || img.naturalHeight || img.height);
      const canvas = document.createElement('canvas');
      canvas.width = targetW;
      canvas.height = targetH;
      try {
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Failed to create canvas 2D context');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const jpegBlob = await new Promise<Blob>((resolve, reject) =>
          canvas.toBlob(
            (b) => (b ? resolve(b) : reject(new Error('Failed to encode image as JPEG'))),
            'image/jpeg',
            quality
          )
        );
        return jpegBlob.arrayBuffer();
      } finally {
        canvas.width = 0;
        canvas.height = 0;
      }
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }

  throw new Error('Image re-encoding canvas APIs are unavailable in this runtime.');
}

async function normalizeImageToJpegOrPng(file: File): Promise<{
  buffer: ArrayBuffer;
  isPng: boolean;
  width: number;
  height: number;
}> {
  const isJpeg = file.type === 'image/jpeg' || /\.(jpe?g)$/i.test(file.name);
  const isPng = file.type === 'image/png' || /\.png$/i.test(file.name);

  if (typeof createImageBitmap === 'function') {
    const bitmap = await createImageBitmap(file);
    const width = bitmap.width;
    const height = bitmap.height;

    if (isJpeg || isPng) {
      bitmap.close?.();
      const directBuffer = await readFileAsArrayBuffer(file);
      return {
        buffer: directBuffer,
        isPng: !!isPng,
        width,
        height,
      };
    }

    if (supportsWorkerCanvas2d()) {
      try {
        const canvas = new OffscreenCanvas(width, height);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new WorkerCanvasFallbackError('Failed to create OffscreenCanvas context for image conversion');
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(bitmap, 0, 0);
        const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality: 0.92 });
        canvas.width = 0;
        canvas.height = 0;
        return {
          buffer: await blob.arrayBuffer(),
          isPng: false,
          width,
          height,
        };
      } finally {
        bitmap.close?.();
      }
    }
    bitmap.close?.();

    if (typeof document === 'undefined') {
      throw new WorkerCanvasFallbackError(
        'Non-JPEG/PNG image conversion requires OffscreenCanvas 2D in Worker; falling back to main-thread Canvas.'
      );
    }
  }

  if (typeof Image === 'undefined' || typeof document === 'undefined') {
    if (!isJpeg && !isPng) {
      throw new WorkerCanvasFallbackError(
        'createImageBitmap and OffscreenCanvas 2D unavailable inside Worker; falling back to main-thread Image/Canvas.'
      );
    }
    const directBuffer = await readFileAsArrayBuffer(file);
    return {
      buffer: directBuffer,
      isPng: !!isPng,
      width: 200,
      height: 200,
    };
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = async () => {
      URL.revokeObjectURL(objectUrl);
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;

      if (isJpeg || isPng) {
        try {
          const directBuffer = await readFileAsArrayBuffer(file);
          resolve({
            buffer: directBuffer,
            isPng: !!isPng,
            width,
            height,
          });
          return;
        } catch {
          // Fall through to canvas re-encode
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to create canvas context for image conversion'));
        return;
      }

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0);

      canvas.toBlob(
        async (blob) => {
          canvas.width = 0;
          canvas.height = 0;
          if (!blob) {
            reject(new Error(`Failed to convert image ${file.name}`));
            return;
          }
          try {
            const buf = await blob.arrayBuffer();
            resolve({
              buffer: buf,
              isPng: false,
              width,
              height,
            });
          } catch (err) {
            reject(err instanceof Error ? err : new Error(`Failed reading converted image ${file.name}`));
          }
        },
        'image/jpeg',
        0.92
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not load image "${file.name}". File might be corrupted.`));
    };

    img.src = objectUrl;
  });
}

export async function runImagesToPdfCore(
  files: ProcessingFile[],
  options: ImagesToPdfOptions,
  outputName: string = 'pdfquick-images.pdf',
  onProgress?: ImagesToPdfProgressCallback,
  batchOptions: ImagesToPdfBatchOptions = {}
): Promise<ProcessingResult> {
  if (files.length === 0) {
    throw new Error('Please select at least one image file.');
  }

  const totalSteps = files.length * 100 + 20;
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle('Images to PDF');
  pdfDoc.setProducer('PDFQuick');
  pdfDoc.setCreator('PDFQuick Image Converter');

  const margin = MARGIN_SIZES[options.margin] || 0;
  let totalInputSize = 0;

  for (let i = 0; i < files.length; i++) {
    if (batchOptions.signal?.aborted) {
      throw createAbortError();
    }

    const item = files[i];
    const baseStep = i * 100;
    totalInputSize += item.size;

    batchOptions.onItemStatus?.(i, 'processing', 20, 'Decoding image...');
    onProgress?.(
      baseStep + 20,
      totalSteps,
      `Processing image "${item.name}" (${i + 1} of ${files.length})...`
    );
    await yieldToEventLoop();

    try {
      const {
        buffer,
        isPng,
        width: imgWidth,
        height: imgHeight,
      } = await normalizeImageToJpegOrPng(item.file);

      if (batchOptions.signal?.aborted) {
        throw createAbortError();
      }

      batchOptions.onItemStatus?.(i, 'processing', 65, 'Embedding onto PDF page...');
      onProgress?.(
        baseStep + 65,
        totalSteps,
        `Embedding "${item.name}" (${i + 1} of ${files.length})...`
      );

      let embeddedImage;
      if (isPng) {
        try {
          embeddedImage = await pdfDoc.embedPng(buffer);
        } catch (err) {
          if (typeof document === 'undefined' && (!supportsWorkerCanvas2d() || typeof createImageBitmap !== 'function')) {
            throw new WorkerCanvasFallbackError();
          }
          if (typeof document === 'undefined' && !supportsWorkerCanvas2d()) {
            throw err;
          }
          const fallbackBytes = await reencodeBlobToJpegViaCanvas(
            new Blob([buffer], { type: 'image/png' }),
            imgWidth,
            imgHeight,
            0.9
          );
          embeddedImage = await pdfDoc.embedJpg(fallbackBytes);
        }
      } else {
        embeddedImage = await pdfDoc.embedJpg(buffer);
      }

      let targetPageWidth = imgWidth;
      let targetPageHeight = imgHeight;

      if (options.pageSize === 'fit') {
        targetPageWidth = imgWidth + margin * 2;
        targetPageHeight = imgHeight + margin * 2;
      } else {
        const baseStandard = PAGE_SIZES[options.pageSize] || PAGE_SIZES.a4;
        let isLandscape = false;

        if (options.orientation === 'landscape') {
          isLandscape = true;
        } else if (options.orientation === 'portrait') {
          isLandscape = false;
        } else {
          isLandscape = imgWidth > imgHeight;
        }

        targetPageWidth = isLandscape
          ? Math.max(baseStandard.width, baseStandard.height)
          : Math.min(baseStandard.width, baseStandard.height);
        targetPageHeight = isLandscape
          ? Math.min(baseStandard.width, baseStandard.height)
          : Math.max(baseStandard.width, baseStandard.height);
      }

      const page = pdfDoc.addPage([targetPageWidth, targetPageHeight]);

      const availWidth = Math.max(10, targetPageWidth - margin * 2);
      const availHeight = Math.max(10, targetPageHeight - margin * 2);

      const widthRatio = availWidth / imgWidth;
      const heightRatio = availHeight / imgHeight;
      const scaleFactor = Math.min(widthRatio, heightRatio, options.pageSize === 'fit' ? 1 : 9999);

      const drawWidth = imgWidth * scaleFactor;
      const drawHeight = imgHeight * scaleFactor;

      const drawX = margin + (availWidth - drawWidth) / 2;
      const drawY = margin + (availHeight - drawHeight) / 2;

      page.drawImage(embeddedImage, {
        x: drawX,
        y: drawY,
        width: drawWidth,
        height: drawHeight,
      });

      batchOptions.onItemStatus?.(
        i,
        'completed',
        100,
        `${imgWidth}×${imgHeight}px · Page ${i + 1}`
      );
      onProgress?.(
        baseStep + 100,
        totalSteps,
        `Added "${item.name}" (${i + 1} of ${files.length})`
      );
      await yieldToEventLoop();
    } catch (err: any) {
      if (err?.name === 'AbortError' || batchOptions.signal?.aborted) {
        throw createAbortError();
      }
      batchOptions.onItemStatus?.(i, 'error', 100, err?.message || 'Failed');
      throw err;
    }
  }

  if (batchOptions.signal?.aborted) {
    throw createAbortError();
  }

  onProgress?.(files.length * 100 + 10, totalSteps, 'Compiling and saving PDF document...');
  await yieldToEventLoop();

  const pdfBytes = await pdfDoc.save();
  const blob = new Blob([pdfBytes.slice().buffer], { type: 'application/pdf' });

  onProgress?.(totalSteps, totalSteps, 'PDF ready!');

  return {
    blob,
    downloadName: /\.pdf$/i.test(outputName) ? outputName : `${outputName}.pdf`,
    fileSize: blob.size,
    originalSize: totalInputSize,
    pageCount: files.length,
    itemCount: files.length,
    message: `Converted ${files.length} images into a ${files.length}-page PDF document.`,
  };
}
