import {
  ComparePdfOptions,
  ComparePdfReport,
  ProcessingFile,
} from '../types';
import {
  ComparePdfProgressCallback,
  runComparePdfCore,
} from './workers/comparePdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { ComparePdfProgressCallback };

export async function comparePdfDocuments(
  fileA: ProcessingFile,
  fileB: ProcessingFile,
  options: ComparePdfOptions = {},
  onProgress?: ComparePdfProgressCallback,
  signal?: AbortSignal
): Promise<ComparePdfReport> {
  const files = [
    sanitizeProcessingFileForWorker(fileA),
    sanitizeProcessingFileForWorker(fileB),
  ];

  const res =
    typeof Worker !== 'undefined'
      ? await runPdfWorkerTask(
          {
            action: 'comparePdfs',
            files,
            options,
          },
          { signal, onProgress }
        )
      : await runComparePdfCore(files, options, onProgress, signal);

  const json = await res.blob.text();
  return JSON.parse(json) as ComparePdfReport;
}
