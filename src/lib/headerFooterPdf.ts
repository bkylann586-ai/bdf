import { HeaderFooterPdfOptions, ProcessingFile, ProcessingResult } from '../types';
import {
  HeaderFooterProgressCallback,
  runHeaderFooterPdfCore,
} from './workers/headerFooterPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { HeaderFooterProgressCallback };

/**
 * Apply left/center/right header and footer templates with dynamic placeholders inside Web Worker.
 */
export async function addHeaderFooterToPdf(
  fileItem: ProcessingFile,
  options: HeaderFooterPdfOptions,
  onProgress?: HeaderFooterProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'headerFooter',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      {
        signal,
        onProgress,
      }
    );
  }

  return runHeaderFooterPdfCore(fileItem, options, onProgress, signal);
}
