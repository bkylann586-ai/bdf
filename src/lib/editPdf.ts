import { EditPdfOptions, ProcessingFile, ProcessingResult } from '../types';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export async function editPdfDocument(
  fileItem: ProcessingFile,
  options: EditPdfOptions,
  callbacks?: {
    signal?: AbortSignal;
    onProgress?: (current: number, total: number, message: string) => void;
  }
): Promise<ProcessingResult> {
  return runPdfWorkerTask(
    {
      action: 'editPdf',
      fileItem: sanitizeProcessingFileForWorker(fileItem),
      options,
    },
    {
      signal: callbacks?.signal,
      onProgress: callbacks?.onProgress,
    }
  );
}
