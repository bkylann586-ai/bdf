import { MarkdownToPdfOptions, ProcessingFile, ProcessingResult } from '../types';
import { assertProcessingMemoryGuard } from './fileValidation';
import {
  MarkdownToPdfProgressCallback,
  runMarkdownToPdfCore,
} from './workers/markdownToPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { MarkdownToPdfProgressCallback };

export async function convertMarkdownToPdf(
  options: MarkdownToPdfOptions,
  onProgress?: MarkdownToPdfProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const sourceBytes = new TextEncoder().encode(options.content || '');
  const virtualFile = new File([sourceBytes], 'source.txt', { type: 'text/plain' });
  const fileItem: ProcessingFile = {
    id: `md-${Date.now()}`,
    file: virtualFile,
    name: virtualFile.name,
    size: virtualFile.size,
    type: virtualFile.type,
  };

  assertProcessingMemoryGuard(fileItem.size, options.language);

  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'markdownToPdf',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      { signal, onProgress }
    );
  }

  return runMarkdownToPdfCore(options, onProgress, signal);
}
