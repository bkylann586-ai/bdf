import { ProcessingFile, ProcessingResult } from '../../types';
import { assertProcessingMemoryGuard } from '../fileValidation';
import { isWorkerNetEventMessage, reportWorkerNetworkEvent } from '../networkMonitor';
import type { PdfWorkerMessage, PdfWorkerTaskRequest } from './pdfProcessing.worker';

export interface WorkerTaskCallbacks {
  signal?: AbortSignal;
  onProgress?: (current: number, total: number, message: string) => void;
  onItemStatus?: (
    index: number,
    status: 'processing' | 'completed' | 'error',
    itemPercent?: number,
    detail?: string
  ) => void;
  onWorkerRequestCount?: (count: number) => void;
}

type DistributiveOmit<T, K extends keyof any> = T extends any ? Omit<T, K> : never;
export type WorkerTaskPayload = DistributiveOmit<PdfWorkerTaskRequest, 'id'>;

function createAbortError(message: string = 'Processing cancelled.'): Error {
  const err = new Error(message);
  err.name = 'AbortError';
  return err;
}

export function sanitizeProcessingFileForWorker(item: ProcessingFile): ProcessingFile {
  return {
    id: item.id,
    file: item.file,
    name: item.name,
    size: item.size,
    type: item.type,
    pageCount: item.pageCount,
  };
}

function getPayloadTotalBytes(payload: WorkerTaskPayload): number {
  if ('files' in payload) {
    return payload.files.reduce((sum, f) => sum + (f.size || 0), 0);
  }
  return payload.fileItem?.size || 0;
}

export function runPdfWorkerTask(
  payload: WorkerTaskPayload,
  callbacks: WorkerTaskCallbacks = {}
): Promise<ProcessingResult> {
  if (callbacks.signal?.aborted) {
    return Promise.reject(createAbortError());
  }

  const payloadLang =
    payload.action === 'compress' ||
    payload.action === 'sign' ||
    payload.action === 'watermark' ||
    payload.action === 'addPageNumbers' ||
    payload.action === 'crop' ||
    payload.action === 'headerFooter' ||
    payload.action === 'fillForm' ||
    payload.action === 'comparePdfs' ||
    payload.action === 'markdownToPdf' ||
    payload.action === 'editPdf'
      ? payload.options?.language
      : payload.action === 'inspectForm' || payload.action === 'repairRebuild'
        ? payload.language
        : undefined;
  assertProcessingMemoryGuard(getPayloadTotalBytes(payload), payloadLang);

  return new Promise<ProcessingResult>((resolve, reject) => {
    const taskId = `${payload.action}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const worker = new Worker(new URL('./pdfProcessing.worker.ts', import.meta.url), {
      type: 'module',
    });

    let settled = false;

    const cleanup = () => {
      if (callbacks.signal) {
        callbacks.signal.removeEventListener('abort', handleAbort);
      }
      worker.removeEventListener('message', handleMessage);
      worker.removeEventListener('error', handleError);
      worker.terminate();
    };

    const handleAbort = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(createAbortError('Operation cancelled immediately.'));
    };

    const handleMessage = (event: MessageEvent<PdfWorkerMessage | unknown>) => {
      if (isWorkerNetEventMessage(event.data)) {
        reportWorkerNetworkEvent(event.data);
        return;
      }

      const msg = event.data as PdfWorkerMessage;
      if (!msg || msg.id !== taskId || settled) return;

      if (msg.type === 'progress') {
        callbacks.onProgress?.(msg.current, msg.total, msg.message);
        return;
      }

      if (msg.type === 'item-status') {
        callbacks.onItemStatus?.(msg.index, msg.status, msg.itemPercent, msg.detail);
        return;
      }

      if (msg.type === 'success') {
        settled = true;
        if (typeof msg.result.workerRequestCount === 'number') {
          callbacks.onWorkerRequestCount?.(msg.result.workerRequestCount);
        }
        cleanup();
        const blob = new Blob([msg.result.buffer], {
          type: msg.result.mimeType || 'application/pdf',
        });
        resolve({
          blob,
          downloadName: msg.result.downloadName,
          fileSize: msg.result.fileSize,
          originalSize: msg.result.originalSize,
          pageCount: msg.result.pageCount,
          itemCount: msg.result.itemCount,
          message: msg.result.message,
          alreadyCompressed: msg.result.alreadyCompressed,
        });
        return;
      }

      if (msg.type === 'error') {
        settled = true;
        cleanup();
        const err = new Error(msg.message || 'Processing failed inside PDF worker.');
        err.name = msg.name || 'Error';
        reject(err);
      }
    };

    const handleError = (event: ErrorEvent) => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error(event.message || 'Web Worker encountered an unexpected error.'));
    };

    if (callbacks.signal) {
      callbacks.signal.addEventListener('abort', handleAbort, { once: true });
    }
    worker.addEventListener('message', handleMessage);
    worker.addEventListener('error', handleError);

    const request = { id: taskId, ...payload } as PdfWorkerTaskRequest;
    worker.postMessage(request);
  });
}
