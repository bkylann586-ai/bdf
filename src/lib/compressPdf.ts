import { ProcessingFile, ProcessingResult, CompressOptions } from '../types';
import { CompressProgressCallback, runCompressPdfCore } from './workers/compressPdfCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { CompressProgressCallback };

/**
 * Genuine in-browser PDF compression inside a Web Worker:
 * - lossless: structural object-stream recompression only
 * - recommended / extreme: XObject embedded-image recompression keeping text, links, and fonts intact
 * - flatten: separate full-page rasterization mode ("Flatten (Max compression, text not selectable)")
 */
export async function compressPdfFile(
  fileItem: ProcessingFile,
  options: CompressOptions,
  onProgress?: CompressProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'compress',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      {
        signal,
        onProgress,
      }
    );
  }

  return runCompressPdfCore(fileItem, options, onProgress, signal);
}
