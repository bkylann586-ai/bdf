import { ProcessingFile, ProcessingResult, ImagesToPdfOptions } from '../types';
import {
  ImagesToPdfBatchOptions,
  ImagesToPdfProgressCallback,
  runImagesToPdfCore,
} from './workers/imagesToPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { ImagesToPdfProgressCallback, ImagesToPdfBatchOptions };

/**
 * Convert multiple images into a single clean PDF document inside a Web Worker
 * with granular per-image batch progress and immediate cancellation.
 */
export async function convertImagesToPdf(
  files: ProcessingFile[],
  options: ImagesToPdfOptions,
  outputName: string = 'pdfquick-images.pdf',
  onProgress?: ImagesToPdfProgressCallback,
  batchOptions: ImagesToPdfBatchOptions = {}
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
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
  }

  return runImagesToPdfCore(files, options, outputName, onProgress, batchOptions);
}
