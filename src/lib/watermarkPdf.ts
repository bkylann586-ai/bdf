import { ProcessingFile, ProcessingResult, WatermarkOptions } from '../types';
import { runWatermarkPdfCore, WatermarkProgressCallback } from './workers/watermarkPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { WatermarkProgressCallback };

/**
 * Stamp a customizable diagonal, centered, or tiled text watermark onto PDF pages
 * inside a Web Worker with granular progress and immediate abort termination.
 */
export async function addWatermarkToPdf(
  fileItem: ProcessingFile,
  options: WatermarkOptions,
  onProgress?: WatermarkProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'watermark',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      {
        signal,
        onProgress,
      }
    );
  }

  return runWatermarkPdfCore(fileItem, options, onProgress, signal);
}
