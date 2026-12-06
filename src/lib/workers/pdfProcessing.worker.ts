import {
  CompressOptions,
  ImagesToPdfOptions,
  ProcessingFile,
  ProcessingResult,
  SignPdfOptions,
  SplitOptions,
} from '../../types';
import { runCompressPdfCore } from './compressPdfCore';
import { runImagesToPdfCore } from './imagesToPdfCore';
import { runMergePdfCore } from './mergePdfCore';
import { runSignPdfCore } from './signPdfCore';
import { runSplitPdfCore } from './splitPdfCore';

export type PdfWorkerTaskRequest =
  | {
      id: string;
      action: 'merge';
      files: ProcessingFile[];
      outputName: string;
    }
  | {
      id: string;
      action: 'split';
      fileItem: ProcessingFile;
      options: SplitOptions;
    }
  | {
      id: string;
      action: 'compress';
      fileItem: ProcessingFile;
      options: CompressOptions;
    }
  | {
      id: string;
      action: 'imagesToPdf';
      files: ProcessingFile[];
      options: ImagesToPdfOptions;
      outputName: string;
    }
  | {
      id: string;
      action: 'sign';
      fileItem: ProcessingFile;
      options: SignPdfOptions;
    };

export interface SerializedWorkerProcessingResult {
  buffer: ArrayBuffer;
  mimeType: string;
  downloadName: string;
  fileSize: number;
  originalSize?: number;
  pageCount?: number;
  itemCount?: number;
  message?: string;
  alreadyCompressed?: boolean;
}

export type PdfWorkerMessage =
  | {
      id: string;
      type: 'progress';
      current: number;
      total: number;
      message: string;
    }
  | {
      id: string;
      type: 'item-status';
      index: number;
      status: 'processing' | 'completed' | 'error';
      itemPercent?: number;
      detail?: string;
    }
  | {
      id: string;
      type: 'success';
      result: SerializedWorkerProcessingResult;
    }
  | {
      id: string;
      type: 'error';
      name: string;
      message: string;
    };

async function serializeResult(result: ProcessingResult): Promise<SerializedWorkerProcessingResult> {
  const buffer = await result.blob.arrayBuffer();
  return {
    buffer,
    mimeType: result.blob.type || 'application/pdf',
    downloadName: result.downloadName,
    fileSize: result.fileSize,
    originalSize: result.originalSize,
    pageCount: result.pageCount,
    itemCount: result.itemCount,
    message: result.message,
    alreadyCompressed: result.alreadyCompressed,
  };
}

self.addEventListener('message', async (event: MessageEvent<PdfWorkerTaskRequest>) => {
  const req = event.data;
  if (!req || typeof req.id !== 'string') return;

  const postProgress = (current: number, total: number, message: string) => {
    const msg: PdfWorkerMessage = {
      id: req.id,
      type: 'progress',
      current,
      total,
      message,
    };
    self.postMessage(msg);
  };

  const postItemStatus = (
    index: number,
    status: 'processing' | 'completed' | 'error',
    itemPercent?: number,
    detail?: string
  ) => {
    const msg: PdfWorkerMessage = {
      id: req.id,
      type: 'item-status',
      index,
      status,
      itemPercent,
      detail,
    };
    self.postMessage(msg);
  };

  try {
    let result: ProcessingResult;

    if (req.action === 'merge') {
      result = await runMergePdfCore(req.files, req.outputName, postProgress, {
        onItemStatus: postItemStatus,
      });
    } else if (req.action === 'split') {
      result = await runSplitPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'compress') {
      result = await runCompressPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'imagesToPdf') {
      result = await runImagesToPdfCore(req.files, req.options, req.outputName, postProgress, {
        onItemStatus: postItemStatus,
      });
    } else if (req.action === 'sign') {
      result = await runSignPdfCore(req.fileItem, req.options, postProgress);
    } else {
      throw new Error('Unknown PDF worker operation.');
    }

    const serialized = await serializeResult(result);
    const successMsg: PdfWorkerMessage = {
      id: req.id,
      type: 'success',
      result: serialized,
    };
    self.postMessage(successMsg, { transfer: [serialized.buffer] });
  } catch (err: any) {
    const errorMsg: PdfWorkerMessage = {
      id: req.id,
      type: 'error',
      name: typeof err?.name === 'string' ? err.name : 'Error',
      message: typeof err?.message === 'string' ? err.message : 'PDF worker processing failed.',
    };
    self.postMessage(errorMsg);
  }
});
