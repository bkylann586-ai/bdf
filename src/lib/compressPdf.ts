import { ProcessingFile, ProcessingResult, CompressOptions } from '../types';
import { assertProcessingMemoryGuard } from './fileValidation';
import { CompressProgressCallback, runCompressPdfCore } from './workers/compressPdfCore';
import { supportsWorkerImageCompression } from './workers/workerCapabilities';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { CompressProgressCallback };

/**
 * Genuine in-browser PDF compression inside a Web Worker, with automatic main-thread
 * Canvas/Image fallback for Safari/browsers lacking OffscreenCanvas 2D or createImageBitmap in Workers:
 * - lossless: structural object-stream recompression only (always Worker-safe)
 * - recommended / extreme: XObject embedded-image recompression keeping text, links, and fonts intact
 * - flatten: separate full-page rasterization mode ("Flatten (Max compression, text not selectable)")
 */
export async function compressPdfFile(
  fileItem: ProcessingFile,
  options: CompressOptions,
  onProgress?: CompressProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const needsCanvasInWorker = options.level !== 'lossless';
  const canUseWorker =
    typeof Worker !== 'undefined' && (!needsCanvasInWorker || supportsWorkerImageCompression());

  if (canUseWorker) {
    try {
      return await runPdfWorkerTask(
        {
          action: 'compress',
          fileItem: sanitizeProcessingFileForWorker(fileItem),
          options,
        },
        {
          signal,
          onProgress,
        }
      );
    } catch (err: any) {
      if (err?.name !== 'WorkerCanvasFallbackError') {
        throw err;
      }
      // Worker lacked OffscreenCanvas 2D / createImageBitmap (e.g. Safari): fall back cleanly below
    }
  }

  assertProcessingMemoryGuard(fileItem.size, options.language);
  return runCompressPdfCore(fileItem, options, onProgress, signal);
}
