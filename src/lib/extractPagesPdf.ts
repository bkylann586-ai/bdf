import { ExtractPagesOptions, ProcessingFile, ProcessingResult } from '../types';
import {
  ExtractPagesProgressCallback,
  runExtractPagesPdfCore,
} from './workers/extractPagesPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { ExtractPagesProgressCallback };

/**
 * Extract selected pages into a single PDF or separate PDFs in a ZIP archive inside a Web Worker.
 */
export async function extractPagesFromPdf(
  fileItem: ProcessingFile,
  options: ExtractPagesOptions,
  onProgress?: ExtractPagesProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'extractPages',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      {
        signal,
        onProgress,
      }
    );
  }

  return runExtractPagesPdfCore(fileItem, options, onProgress, signal);
}
