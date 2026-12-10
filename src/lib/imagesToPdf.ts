import { ProcessingFile, ProcessingResult, ImagesToPdfOptions } from '../types';
import { assertProcessingMemoryGuard } from './fileValidation';
import {
  ImagesToPdfBatchOptions,
  ImagesToPdfProgressCallback,
  runImagesToPdfCore,
} from './workers/imagesToPdfCore';
import { supportsWorkerImageCompression } from './workers/workerCapabilities';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { ImagesToPdfProgressCallback, ImagesToPdfBatchOptions };

/**
 * Convert multiple images into a single clean PDF document inside a Web Worker,
 * with automatic main-thread Canvas fallback for Safari/browsers lacking OffscreenCanvas 2D
 * or createImageBitmap inside Workers.
 */
export async function convertImagesToPdf(
  files: ProcessingFile[],
  options: ImagesToPdfOptions,
  outputName: string = 'pdfquick-images.pdf',
  onProgress?: ImagesToPdfProgressCallback,
  batchOptions: ImagesToPdfBatchOptions = {}
): Promise<ProcessingResult> {
  const needsCanvasInWorker = files.some(
    (item) =>
      item.file.type !== 'image/jpeg' &&
      !/\.(jpe?g)$/i.test(item.name) &&
      item.file.type !== 'image/png' &&
      !/\.png$/i.test(item.name)
  );
  const canUseWorker =
    typeof Worker !== 'undefined' && (!needsCanvasInWorker || supportsWorkerImageCompression());

  if (canUseWorker) {
    try {
      return await runPdfWorkerTask(
        {
          action: 'imagesToPdf',
          files: files.map(sanitizeProcessingFileForWorker),
          options,
          outputName,
        },
        {
          signal: batchOptions.signal,
          onProgress,
          onItemStatus: batchOptions.onItemStatus,
        }
      );
    } catch (err: any) {
      if (err?.name !== 'WorkerCanvasFallbackError') {
        throw err;
      }
      // Fall through cleanly to main-thread Canvas/Image decoding on Safari/older runtimes
    }
  }

  const totalBytes = files.reduce((sum, f) => sum + (f.size || 0), 0);
  assertProcessingMemoryGuard(totalBytes);
  return runImagesToPdfCore(files, options, outputName, onProgress, batchOptions);
}
