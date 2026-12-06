import { ProcessingFile, ProcessingResult, SignPdfOptions } from '../types';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export async function signPdfDocument(
  fileItem: ProcessingFile,
  options: SignPdfOptions,
  callbacks?: {
    signal?: AbortSignal;
    onProgress?: (current: number, total: number, message: string) => void;
  }
): Promise<ProcessingResult> {
  return runPdfWorkerTask(
    {
      action: 'sign',
      fileItem: sanitizeProcessingFileForWorker(fileItem),
      options,
    },
    {
      signal: callbacks?.signal,
      onProgress: callbacks?.onProgress,
    }
  );
}
