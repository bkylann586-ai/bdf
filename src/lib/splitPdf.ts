import { ProcessingFile, ProcessingResult, SplitOptions } from '../types';
import { SplitProgressCallback, runSplitPdfCore } from './workers/splitPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { SplitProgressCallback };

/**
 * Split a PDF file according to specified mode and options inside a Web Worker.
 */
export async function splitPdfFile(
  fileItem: ProcessingFile,
  options: SplitOptions,
  onProgress?: SplitProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'split',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      {
        signal,
        onProgress,
      }
    );
  }

  return runSplitPdfCore(fileItem, options, onProgress, signal);
}
