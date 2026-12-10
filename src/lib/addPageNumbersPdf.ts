import { AddPageNumbersOptions, ProcessingFile, ProcessingResult } from '../types';
import {
  PageNumbersProgressCallback,
  runAddPageNumbersPdfCore,
} from './workers/addPageNumbersPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { PageNumbersProgressCallback };

/**
 * Stamp formatted sequential page numbers onto a PDF inside a Web Worker
 * with granular progress and immediate abort termination.
 */
export async function addPageNumbersToPdf(
  fileItem: ProcessingFile,
  options: AddPageNumbersOptions,
  onProgress?: PageNumbersProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'addPageNumbers',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      {
        signal,
        onProgress,
      }
    );
  }

  return runAddPageNumbersPdfCore(fileItem, options, onProgress, signal);
}
