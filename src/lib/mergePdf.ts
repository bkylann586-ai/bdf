import { ProcessingFile, ProcessingResult } from '../types';
import {
  MergeBatchOptions,
  MergeProgressCallback,
  runMergePdfCore,
} from './workers/mergePdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { MergeProgressCallback, MergeBatchOptions };

/**
 * Merge multiple PDF files into a single unified document inside a Web Worker
 * with granular per-file batch progress and immediate abort termination.
 */
export async function mergePdfFiles(
  files: ProcessingFile[],
  outputName: string = 'pdfquick-merged.pdf',
  onProgress?: MergeProgressCallback,
  options: MergeBatchOptions = {}
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'merge',
        files: files.map(sanitizeProcessingFileForWorker),
        outputName,
      },
      {
        signal: options.signal,
        onProgress,
        onItemStatus: options.onItemStatus,
      }
    );
  }

  return runMergePdfCore(files, outputName, onProgress, options);
}
