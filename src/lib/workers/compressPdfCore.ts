import type { AllLanguageCode } from '../i18nConfig';
import {
  PDFArray,
  PDFBool,
  PDFDict,
  PDFDocument,
  PDFName,
  PDFNumber,
  PDFRawStream,
  PDFRef,
  decodePDFRawStream,
} from 'pdf-lib';
import { ProcessingFile, ProcessingResult, CompressOptions } from '../../types';
import {
  CanvasScaleClampInfo,
  calculateSafeCanvasDimensions,
  loadUnencryptedPdf,
  openUnencryptedPdfJsDocument,
  readFileAsArrayBuffer,
  releaseCanvasMemory,
  renderPdfPageToCanvas,
} from '../pdfUtils';
import {
  supportsWorkerCanvas2d,
  WorkerCanvasFallbackError,
} from './workerCapabilities';

export interface CompressProgressCallback {
  (current: number, total: number, message: string): void;
}

interface ImageCompressionProfile {
  jpegQuality: number;
  maxEdge: number;
  downscaleRatio: number;
  minStreamBytes: number;
  minEdgePixels: number;
}

interface DecodedRasterPixels {
  width: number;
  height: number;
  components: 1 | 3;
  pixels: Uint8Array;
}

const IMAGE_PROFILES: Record<'recommended' | 'extreme', ImageCompressionProfile> = {
  recommended: {
    jpegQuality: 0.72,
    maxEdge: 1600,
    downscaleRatio: 1.0,
    minStreamBytes: 2048,
    minEdgePixels: 32,
  },
  extreme: {
    jpegQuality: 0.45,
    maxEdge: 1000,
    downscaleRatio: 0.72,
    minStreamBytes: 1024,
    minEdgePixels: 32,
  },
};

function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) {
    const err = new Error('Compression cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

function getFilterNames(dict: PDFDict): string[] {
  const filter = dict.lookup(PDFName.of('Filter'));
  if (!filter) return [];
  if (filter instanceof PDFName) {
    return [filter.asString().replace(/^\//, '')];
  }
  if (filter instanceof PDFArray) {
    const names: string[] = [];
    for (let i = 0; i < filter.size(); i++) {
      const entry = filter.lookup(i);
      if (entry instanceof PDFName) {
        names.push(entry.asString().replace(/^\//, ''));
      }
    }
    return names;
  }
  return ['__unsupported__'];
}

function getNumericEntry(dict: PDFDict, key: string): number | null {
  const val = dict.lookup(PDFName.of(key));
  return val instanceof PDFNumber ? val.asNumber() : null;
}

function resolveColorComponents(dict: PDFDict): 1 | 3 | null {
  const cs = dict.lookup(PDFName.of('ColorSpace'));
  if (!cs) return null;

  if (cs instanceof PDFName) {
    const name = cs.asString().replace(/^\//, '');
    if (name === 'DeviceRGB') return 3;
    if (name === 'DeviceGray') return 1;
    return null;
  }

  if (cs instanceof PDFArray && cs.size() >= 2) {
    const first = cs.lookup(0);
    if (first instanceof PDFName && first.asString() === '/ICCBased') {
      const profileObj = cs.lookup(1);
      if (profileObj instanceof PDFRawStream) {
        const n = getNumericEntry(profileObj.dict, 'N');
        if (n === 1 || n === 3) return n;
      }
    }
  }

  return null;
}

function paethPredictor(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

function unfilterPngPredictorRows(
  data: Uint8Array,
  width: number,
  height: number,
  components: number,
  bitsPerComponent: number
): Uint8Array | null {
  const bytesPerPixel = Math.max(1, Math.ceil((components * bitsPerComponent) / 8));
  const rowBytes = Math.ceil((width * components * bitsPerComponent) / 8);
  const expectedLength = height * (rowBytes + 1);
  if (data.length < expectedLength) {
    return null;
  }

  const out = new Uint8Array(height * rowBytes);

  for (let row = 0; row < height; row++) {
    const srcRowStart = row * (rowBytes + 1);
    const dstRowStart = row * rowBytes;
    const filterType = data[srcRowStart];

    for (let col = 0; col < rowBytes; col++) {
      const raw = data[srcRowStart + 1 + col];
      const left = col >= bytesPerPixel ? out[dstRowStart + col - bytesPerPixel] : 0;
      const up = row > 0 ? out[dstRowStart - rowBytes + col] : 0;
      const upLeft =
        row > 0 && col >= bytesPerPixel ? out[dstRowStart - rowBytes + col - bytesPerPixel] : 0;

      let recon = raw;
      if (filterType === 1) {
        recon = (raw + left) & 0xff;
      } else if (filterType === 2) {
        recon = (raw + up) & 0xff;
      } else if (filterType === 3) {
        recon = (raw + ((left + up) >> 1)) & 0xff;
      } else if (filterType === 4) {
        recon = (raw + paethPredictor(left, up, upLeft)) & 0xff;
      } else if (filterType !== 0) {
        return null;
      }

      out[dstRowStart + col] = recon;
    }
  }

  return out;
}

function decodeFlateOrRawPixels(
  stream: PDFRawStream,
  width: number,
  height: number,
  components: 1 | 3,
  isFlate: boolean
): DecodedRasterPixels | null {
  const decodeParms = stream.dict.lookup(PDFName.of('DecodeParms'));
  const parmsDict =
    decodeParms instanceof PDFDict
      ? decodeParms
      : decodeParms instanceof PDFArray
        ? decodeParms.lookupMaybe(0, PDFDict)
        : undefined;

  const predictor = parmsDict ? (getNumericEntry(parmsDict, 'Predictor') ?? 1) : 1;
  if (predictor !== 1 && (predictor < 10 || predictor > 15)) {
    return null;
  }

  let rawData: Uint8Array;
  try {
    rawData = isFlate ? decodePDFRawStream(stream).decode() : stream.contents;
  } catch {
    return null;
  }

  let pixelBytes: Uint8Array | null = rawData;
  if (predictor >= 10 && predictor <= 15) {
    const parmCols = parmsDict ? (getNumericEntry(parmsDict, 'Columns') ?? width) : width;
    const parmColors = parmsDict ? (getNumericEntry(parmsDict, 'Colors') ?? components) : components;
    if (parmCols !== width || parmColors !== components) {
      return null;
    }
    pixelBytes = unfilterPngPredictorRows(rawData, width, height, components, 8);
  }

  const expectedByteCount = width * height * components;
  if (!pixelBytes || pixelBytes.length < expectedByteCount) {
    return null;
  }

  return {
    width,
    height,
    components,
    pixels: pixelBytes.subarray(0, expectedByteCount),
  };
}

function computeTargetDimensions(
  width: number,
  height: number,
  profile: ImageCompressionProfile
): { targetWidth: number; targetHeight: number } {
  let targetWidth = width;
  let targetHeight = height;

  if (profile.downscaleRatio < 1.0) {
    const scaledW = Math.round(width * profile.downscaleRatio);
    const scaledH = Math.round(height * profile.downscaleRatio);
    if (scaledW >= 64 && scaledH >= 64) {
      targetWidth = scaledW;
      targetHeight = scaledH;
    }
  }

  const maxSide = Math.max(targetWidth, targetHeight);
  if (maxSide > profile.maxEdge) {
    const clampScale = profile.maxEdge / maxSide;
    targetWidth = Math.max(1, Math.round(targetWidth * clampScale));
    targetHeight = Math.max(1, Math.round(targetHeight * clampScale));
  }

  return { targetWidth, targetHeight };
}

async function encodeCanvasToJpegBytes(
  targetWidth: number,
  targetHeight: number,
  quality: number,
  drawSource: (ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D) => void
): Promise<Uint8Array | null> {
  if (supportsWorkerCanvas2d()) {
    try {
      const canvas = new OffscreenCanvas(targetWidth, targetHeight);
      const ctx = canvas.getContext('2d');
      if (ctx && typeof canvas.convertToBlob === 'function') {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        drawSource(ctx);
        const blob = await canvas.convertToBlob({ type: 'image/jpeg', quality });
        canvas.width = 0;
        canvas.height = 0;
        return new Uint8Array(await blob.arrayBuffer());
      }
    } catch {
      // Fall through cleanly to DOM <canvas> on Safari / partial OffscreenCanvas runtimes
    }
  }

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    try {
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      drawSource(ctx);
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/jpeg', quality)
      );
      if (!blob) return null;
      return new Uint8Array(await blob.arrayBuffer());
    } finally {
      releaseCanvasMemory(canvas);
    }
  }

  return null;
}

async function recompressJpegXObjectBytes(
  jpegBytes: Uint8Array,
  origWidth: number,
  origHeight: number,
  profile: ImageCompressionProfile
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  const { targetWidth, targetHeight } = computeTargetDimensions(origWidth, origHeight, profile);
  const blob = new Blob([jpegBytes.slice().buffer], { type: 'image/jpeg' });

  if (typeof createImageBitmap === 'function') {
    let bitmap: ImageBitmap | null = null;
    try {
      bitmap = await createImageBitmap(blob);
      const reencoded = await encodeCanvasToJpegBytes(
        targetWidth,
        targetHeight,
        profile.jpegQuality,
        (ctx) => {
          ctx.drawImage(bitmap!, 0, 0, targetWidth, targetHeight);
        }
      );
      if (!reencoded || reencoded.length >= jpegBytes.length) return null;
      return { bytes: reencoded, width: targetWidth, height: targetHeight };
    } catch {
      // If createImageBitmap fails in a browser with DOM Image, fall through cleanly below
    } finally {
      bitmap?.close?.();
    }
  }

  if (typeof Image !== 'undefined' && typeof document !== 'undefined') {
    const objUrl = URL.createObjectURL(blob);
    try {
      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('JPEG decode failed'));
        el.src = objUrl;
      });
      const reencoded = await encodeCanvasToJpegBytes(
        targetWidth,
        targetHeight,
        profile.jpegQuality,
        (ctx) => {
          ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        }
      );
      if (!reencoded || reencoded.length >= jpegBytes.length) return null;
      return { bytes: reencoded, width: targetWidth, height: targetHeight };
    } catch {
      return null;
    } finally {
      URL.revokeObjectURL(objUrl);
    }
  }

  return null;
}

async function recompressRasterXObjectPixels(
  decoded: DecodedRasterPixels,
  originalStreamLength: number,
  profile: ImageCompressionProfile
): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  const { width, height, components, pixels } = decoded;
  const rgba = new Uint8ClampedArray(width * height * 4);
  if (components === 3) {
    for (let src = 0, dst = 0; src < pixels.length; src += 3, dst += 4) {
      rgba[dst] = pixels[src];
      rgba[dst + 1] = pixels[src + 1];
      rgba[dst + 2] = pixels[src + 2];
      rgba[dst + 3] = 255;
    }
  } else {
    for (let src = 0, dst = 0; src < pixels.length; src += 1, dst += 4) {
      const g = pixels[src];
      rgba[dst] = g;
      rgba[dst + 1] = g;
      rgba[dst + 2] = g;
      rgba[dst + 3] = 255;
    }
  }

  const { targetWidth, targetHeight } = computeTargetDimensions(width, height, profile);

  let reencoded: Uint8Array | null = null;
  if (supportsWorkerCanvas2d()) {
    try {
      const srcCanvas = new OffscreenCanvas(width, height);
      const srcCtx = srcCanvas.getContext('2d');
      if (srcCtx) {
        srcCtx.putImageData(new ImageData(rgba, width, height), 0, 0);
        reencoded = await encodeCanvasToJpegBytes(
          targetWidth,
          targetHeight,
          profile.jpegQuality,
          (ctx) => {
            ctx.drawImage(srcCanvas, 0, 0, targetWidth, targetHeight);
          }
        );
      }
      srcCanvas.width = 0;
      srcCanvas.height = 0;
    } catch {
      reencoded = null;
    }
  }

  if (!reencoded && typeof document !== 'undefined') {
    const srcCanvas = document.createElement('canvas');
    srcCanvas.width = width;
    srcCanvas.height = height;
    try {
      const srcCtx = srcCanvas.getContext('2d');
      if (srcCtx) {
        srcCtx.putImageData(new ImageData(rgba, width, height), 0, 0);
        reencoded = await encodeCanvasToJpegBytes(
          targetWidth,
          targetHeight,
          profile.jpegQuality,
          (ctx) => {
            ctx.drawImage(srcCanvas, 0, 0, targetWidth, targetHeight);
          }
        );
      }
    } finally {
      releaseCanvasMemory(srcCanvas);
    }
  }

  if (!reencoded || reencoded.length >= originalStreamLength) {
    return null;
  }

  return { bytes: reencoded, width: targetWidth, height: targetHeight };
}

function buildAlreadyCompressedMessage(language?: AllLanguageCode): string {
  if (language === 'ar') {
    return 'الملف مضغوط أصلاً — لم يُسفِر الضغط عن حجم أصغر، لذلك تم إرجاع الملف الأصلي كما هو.';
  }
  return 'Already compressed — optimization did not reduce file size further, so your original PDF was returned untouched.';
}

function finalizeSizeGuardResult(
  originalArrayBuffer: ArrayBuffer,
  originalSize: number,
  optimizedBytes: Uint8Array,
  pageCount: number,
  downloadName: string,
  levelLabel: { en: string; ar: string },
  details: {
    imagesRecompressed?: number;
    imagesFound?: number;
    clampedNotice?: string;
    language?: AllLanguageCode;
  }
): ProcessingResult {
  const isAr = details.language === 'ar';

  if (optimizedBytes.length >= originalSize) {
    const originalBlob = new Blob([originalArrayBuffer], { type: 'application/pdf' });
    return {
      blob: originalBlob,
      downloadName,
      fileSize: originalSize,
      originalSize,
      pageCount,
      alreadyCompressed: true,
      message: buildAlreadyCompressedMessage(details.language),
    };
  }

  const blob = new Blob([optimizedBytes.slice().buffer], { type: 'application/pdf' });
  const saved = originalSize - blob.size;
  const percent = Math.max(1, Math.round((saved / Math.max(1, originalSize)) * 100));

  let message = isAr
    ? `تم تقليل الحجم بنسبة ${percent}% عبر وضع ${levelLabel.ar} (من ${(originalSize / 1024).toFixed(1)} KB إلى ${(blob.size / 1024).toFixed(1)} KB).`
    : `Reduced file size by ${percent}% using ${levelLabel.en} (${(originalSize / 1024).toFixed(1)} KB → ${(blob.size / 1024).toFixed(1)} KB).`;

  if (typeof details.imagesRecompressed === 'number' && details.imagesRecompressed > 0) {
    message += isAr
      ? ` أُعيد ضغط ${details.imagesRecompressed} صورة مضمّنة مع الإبقاء على النصوص والروابط والخطوط سليمة.`
      : ` Recompressed ${details.imagesRecompressed} embedded image(s) while keeping text, links, and fonts intact.`;
  }

  if (details.clampedNotice) {
    message += details.clampedNotice;
  }

  return {
    blob,
    downloadName,
    fileSize: blob.size,
    originalSize,
    pageCount,
    alreadyCompressed: false,
    message,
  };
}

async function compressPdfEmbeddedImages(
  pdfDoc: PDFDocument,
  level: 'recommended' | 'extreme',
  onProgress?: CompressProgressCallback,
  signal?: AbortSignal,
  language?: AllLanguageCode
): Promise<{ imagesFound: number; imagesRecompressed: number }> {
  const isAr = language === 'ar';
  const profile = IMAGE_PROFILES[level];
  const indirectObjects = pdfDoc.context.enumerateIndirectObjects();

  const protectedMaskRefs = new Set<string>();
  const candidateImages: Array<{ ref: PDFRef; stream: PDFRawStream }> = [];

  for (const [ref, obj] of indirectObjects) {
    if (!(obj instanceof PDFRawStream)) continue;
    const subtype = obj.dict.lookup(PDFName.of('Subtype'));
    if (subtype !== PDFName.of('Image')) continue;

    const sMask = obj.dict.get(PDFName.of('SMask'));
    if (sMask instanceof PDFRef) protectedMaskRefs.add(sMask.toString());

    const mask = obj.dict.get(PDFName.of('Mask'));
    if (mask instanceof PDFRef) protectedMaskRefs.add(mask.toString());

    candidateImages.push({ ref, stream: obj });
  }

  const eligibleImages = candidateImages.filter(
    ({ ref }) => !protectedMaskRefs.has(ref.toString())
  );

  let imagesRecompressed = 0;
  const totalImages = eligibleImages.length;

  for (let idx = 0; idx < totalImages; idx++) {
    throwIfAborted(signal);
    const { ref, stream } = eligibleImages[idx];

    if (onProgress) {
      onProgress(
        idx + 1,
        Math.max(1, totalImages),
        isAr
          ? `ضغط الصورة المضمّنة ${idx + 1} من ${totalImages}...`
          : `Recompressing embedded image ${idx + 1} of ${totalImages}...`
      );
    }

    const imageMask = stream.dict.lookup(PDFName.of('ImageMask'));
    if (imageMask === PDFBool.True) continue;

    const bpc = getNumericEntry(stream.dict, 'BitsPerComponent') ?? 8;
    if (bpc !== 8) continue;

    const width = getNumericEntry(stream.dict, 'Width');
    const height = getNumericEntry(stream.dict, 'Height');
    if (
      width === null ||
      height === null ||
      width < profile.minEdgePixels ||
      height < profile.minEdgePixels
    ) {
      continue;
    }

    if (stream.contents.length < profile.minStreamBytes) continue;

    const filterNames = getFilterNames(stream.dict);
    if (filterNames.length > 1 || filterNames.includes('__unsupported__')) continue;

    const filterName = filterNames[0] ?? '';
    const components = resolveColorComponents(stream.dict);
    if (!components) continue;

    const hasAlphaMask =
      stream.dict.has(PDFName.of('SMask')) || stream.dict.has(PDFName.of('Mask'));
    const effectiveProfile: ImageCompressionProfile = hasAlphaMask
      ? {
          ...profile,
          maxEdge: Number.POSITIVE_INFINITY,
          downscaleRatio: 1.0,
        }
      : profile;

    let optimizedImage: { bytes: Uint8Array; width: number; height: number } | null = null;

    if (filterName === 'DCTDecode') {
      if (stream.dict.has(PDFName.of('Decode'))) continue;
      optimizedImage = await recompressJpegXObjectBytes(
        stream.contents,
        width,
        height,
        effectiveProfile
      );
    } else if (filterName === 'FlateDecode' || filterName === '') {
      const decoded = decodeFlateOrRawPixels(
        stream,
        width,
        height,
        components,
        filterName === 'FlateDecode'
      );
      if (decoded) {
        optimizedImage = await recompressRasterXObjectPixels(
          decoded,
          stream.contents.length,
          effectiveProfile
        );
      }
    }

    if (!optimizedImage) continue;

    const newDict = stream.dict.clone(pdfDoc.context);
    newDict.set(PDFName.of('Filter'), PDFName.of('DCTDecode'));
    newDict.set(PDFName.of('Width'), PDFNumber.of(optimizedImage.width));
    newDict.set(PDFName.of('Height'), PDFNumber.of(optimizedImage.height));
    newDict.set(PDFName.of('BitsPerComponent'), PDFNumber.of(8));
    newDict.set(PDFName.of('ColorSpace'), PDFName.of('DeviceRGB'));
    newDict.set(PDFName.of('Length'), PDFNumber.of(optimizedImage.bytes.length));
    newDict.delete(PDFName.of('DecodeParms'));
    newDict.delete(PDFName.of('Decode'));

    pdfDoc.context.assign(ref, PDFRawStream.of(newDict, optimizedImage.bytes));
    imagesRecompressed++;
  }

  return { imagesFound: totalImages, imagesRecompressed };
}

async function renderPageToJpegWorkerOrDom(
  pdfJsDoc: any,
  pageNumber: number,
  scale: number,
  jpegQuality: number,
  onScaleClamped: (info: CanvasScaleClampInfo) => void,
  signal?: AbortSignal
): Promise<{ jpegBytes: Uint8Array; widthPt: number; heightPt: number }> {
  if (typeof document === 'undefined') {
    if (!supportsWorkerCanvas2d()) {
      throw new WorkerCanvasFallbackError(
        'OffscreenCanvas 2D unavailable inside Worker; falling back to main-thread Canvas rendering.'
      );
    }
    const page = await pdfJsDoc.getPage(pageNumber);
    try {
      const baseViewport = page.getViewport({ scale: 1.0 });
      const plan = calculateSafeCanvasDimensions(
        baseViewport.width,
        baseViewport.height,
        scale,
        pageNumber,
        { allowScaleClamp: true }
      );
      if (plan.wasClamped && plan.clampInfo) {
        onScaleClamped(plan.clampInfo);
      }
      const viewport = page.getViewport({ scale: plan.appliedScale });
      const width = Math.min(plan.width, Math.max(1, Math.floor(viewport.width)));
      const height = Math.min(plan.height, Math.max(1, Math.floor(viewport.height)));

      const offscreen = new OffscreenCanvas(width, height);
      const ctx = offscreen.getContext('2d', { willReadFrequently: true });
      if (!ctx) {
        throw new WorkerCanvasFallbackError(
          'Could not create OffscreenCanvas 2D context inside Worker; falling back to main-thread Canvas.'
        );
      }

      await page.render({
        canvasContext: ctx as any,
        canvas: offscreen as any,
        viewport,
      }).promise;

      throwIfAborted(signal);
      const blob = await offscreen.convertToBlob({ type: 'image/jpeg', quality: jpegQuality });
      const jpegBytes = new Uint8Array(await blob.arrayBuffer());
      return {
        jpegBytes,
        widthPt: width / plan.appliedScale,
        heightPt: height / plan.appliedScale,
      };
    } finally {
      page.cleanup?.();
    }
  }

  let appliedScale = scale;
  const canvas = await renderPdfPageToCanvas(pdfJsDoc, pageNumber, scale, {
    allowScaleClamp: true,
    onScaleClamped: (info) => {
      appliedScale = info.appliedScale;
      onScaleClamped(info);
    },
  });

  try {
    throwIfAborted(signal);
    const widthPt = canvas.width / appliedScale;
    const heightPt = canvas.height / appliedScale;

    const imageBlob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) => (b ? resolve(b) : reject(new Error('Failed to create page image blob'))),
        'image/jpeg',
        jpegQuality
      );
    });
    const jpegBytes = new Uint8Array(await imageBlob.arrayBuffer());
    return { jpegBytes, widthPt, heightPt };
  } finally {
    releaseCanvasMemory(canvas);
  }
}

async function compressPdfFlattenPages(
  arrayBuffer: ArrayBuffer,
  originalSize: number,
  downloadName: string,
  onProgress?: CompressProgressCallback,
  signal?: AbortSignal,
  language?: AllLanguageCode
): Promise<ProcessingResult> {
  const isAr = language === 'ar';
  const scale = 1.15;
  const jpegQuality = 0.62;

  if (onProgress) {
    onProgress(
      1,
      4,
      isAr ? 'تحليل الصفحات لتسطيحها كصور...' : 'Analyzing document pages for image flattening...'
    );
  }

  const { doc: pdfJsDoc, cleanup } = await openUnencryptedPdfJsDocument(arrayBuffer);
  const numPages = pdfJsDoc.numPages;

  const newDoc = await PDFDocument.create();
  newDoc.setProducer('PDFQuick');
  const clampedPages: CanvasScaleClampInfo[] = [];

  try {
    for (let i = 1; i <= numPages; i++) {
      throwIfAborted(signal);
      if (onProgress) {
        onProgress(
          i,
          numPages,
          isAr ? `تسطيح الصفحة ${i} من ${numPages}...` : `Flattening page ${i} of ${numPages}...`
        );
      }

      const { jpegBytes, widthPt, heightPt } = await renderPageToJpegWorkerOrDom(
        pdfJsDoc,
        i,
        scale,
        jpegQuality,
        (info) => clampedPages.push(info),
        signal
      );

      throwIfAborted(signal);
      const embeddedImage = await newDoc.embedJpg(jpegBytes);

      const page = newDoc.addPage([widthPt, heightPt]);
      page.drawImage(embeddedImage, {
        x: 0,
        y: 0,
        width: widthPt,
        height: heightPt,
      });
    }
  } finally {
    await cleanup();
  }

  throwIfAborted(signal);
  if (onProgress) {
    onProgress(numPages, numPages, isAr ? 'حفظ ملف PDF...' : 'Writing compressed PDF file...');
  }
  const optimizedBytes = await newDoc.save({ useObjectStreams: true });

  let clampedNotice = '';
  if (clampedPages.length > 0) {
    const pageList = clampedPages.map((p) => p.pageNumber).slice(0, 5).join(', ');
    const more = clampedPages.length > 5 ? ` (+${clampedPages.length - 5} more)` : '';
    const minApplied = Math.min(...clampedPages.map((p) => p.appliedScale)).toFixed(2);
    clampedNotice = isAr
      ? ` تنبيه حماية الذاكرة: تم تقليص دقة الصفحات (${pageList}${more}) إلى ${minApplied}× مع الحفاظ على مقاس الصفحة.`
      : ` Memory protection notice: High-resolution page(s) (${pageList}${more}) were rendered at controlled scale (${minApplied}× instead of ${scale}×) while preserving physical page size.`;
  }

  return finalizeSizeGuardResult(
    arrayBuffer,
    originalSize,
    optimizedBytes,
    numPages,
    downloadName,
    {
      en: 'Flatten (Max compression, text not selectable)',
      ar: 'تسطيح الصفحات كصور',
    },
    { clampedNotice, language }
  );
}

export async function runCompressPdfCore(
  fileItem: ProcessingFile,
  options: CompressOptions,
  onProgress?: CompressProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  throwIfAborted(signal);
  const originalSize = fileItem.size;
  const arrayBuffer = await readFileAsArrayBuffer(fileItem.file);
  throwIfAborted(signal);

  const isAr = options.language === 'ar';
  const baseName = fileItem.name.replace(/\.[^/.]+$/, '');

  if (options.level === 'flatten') {
    if (typeof document === 'undefined' && !supportsWorkerCanvas2d()) {
      throw new WorkerCanvasFallbackError();
    }
    return compressPdfFlattenPages(
      arrayBuffer,
      originalSize,
      `${baseName}-compressed.pdf`,
      onProgress,
      signal,
      options.language
    );
  }

  if (
    (options.level === 'recommended' || options.level === 'extreme') &&
    typeof document === 'undefined' &&
    (!supportsWorkerCanvas2d() || typeof createImageBitmap !== 'function')
  ) {
    throw new WorkerCanvasFallbackError();
  }

  if (onProgress) {
    onProgress(
      1,
      4,
      isAr ? 'تحميل بنية ملف PDF وفحص العناصر...' : 'Loading PDF structure and object tree...'
    );
  }
  const pdfDoc = await loadUnencryptedPdf(arrayBuffer, { updateMetadata: false });
  throwIfAborted(signal);

  const pageCount = pdfDoc.getPageCount();

  if (options.level === 'lossless') {
    if (onProgress) {
      onProgress(
        2,
        3,
        isAr ? 'إعادة بناء فهرس PDF دون تغيير المحتوى...' : 'Cleaning unused streams and rebuilding catalog...'
      );
    }
    throwIfAborted(signal);

    if (onProgress) {
      onProgress(3, 3, isAr ? 'ضغط تدفقات العناصر...' : 'Recompressing object streams...');
    }
    const optimizedBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });
    throwIfAborted(signal);

    return finalizeSizeGuardResult(
      arrayBuffer,
      originalSize,
      optimizedBytes,
      pageCount,
      `${baseName}-optimized.pdf`,
      { en: 'Lossless Re-encode', ar: 'إعادة ترميز دون فقدان' },
      { language: options.language }
    );
  }

  if (onProgress) {
    onProgress(
      1,
      3,
      isAr
        ? 'استخراج الصور المضمّنة (مع إبقاء النصوص والروابط والخطوط سليمة)...'
        : 'Scanning embedded images (keeping text, links, and fonts intact)...'
    );
  }

  const { imagesFound, imagesRecompressed } = await compressPdfEmbeddedImages(
    pdfDoc,
    options.level,
    (curr, tot, msg) => {
      if (onProgress) {
        onProgress(curr, tot + 1, msg);
      }
    },
    signal,
    options.language
  );

  throwIfAborted(signal);
  if (onProgress) {
    onProgress(
      1,
      1,
      isAr ? 'حفظ ملف PDF المحسّن...' : 'Saving optimized PDF document...'
    );
  }

  const optimizedBytes = await pdfDoc.save({
    useObjectStreams: true,
    addDefaultPage: false,
  });
  throwIfAborted(signal);

  return finalizeSizeGuardResult(
    arrayBuffer,
    originalSize,
    optimizedBytes,
    pageCount,
    `${baseName}-compressed.pdf`,
    options.level === 'extreme'
      ? { en: 'Extreme (Image XObjects)', ar: 'أقصى ضغط للصور المضمّنة' }
      : { en: 'Balanced (Image XObjects)', ar: 'متوازن للصور المضمّنة' },
    {
      imagesFound,
      imagesRecompressed,
      language: options.language,
    }
  );
}
