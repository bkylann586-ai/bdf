import { CropPdfOptions, ProcessingFile, ProcessingResult } from '../types';
import { CropPdfProgressCallback, runCropPdfCore } from './workers/cropPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { CropPdfProgressCallback };

/**
 * Crop PDF page margins cleanly via CropBox & MediaBox inside an isolated Web Worker.
 */
export async function cropPdfPages(
  fileItem: ProcessingFile,
  options: CropPdfOptions,
  onProgress?: CropPdfProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'crop',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      {
        signal,
        onProgress,
      }
    );
  }

  return runCropPdfCore(fileItem, options, onProgress, signal);
}
