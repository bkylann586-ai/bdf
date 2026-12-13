import type { AllLanguageCode } from '../i18nConfig';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import {
  AddPageNumbersOptions,
  ComparePdfOptions,
  CompressOptions,
  CropPdfOptions,
  EditPdfOptions,
  ExtractPagesOptions,
  FillPdfFormOptions,
  HeaderFooterPdfOptions,
  ImagesToPdfOptions,
  MarkdownToPdfOptions,
  ProcessingFile,
  ProcessingResult,
  SignPdfOptions,
  SplitOptions,
  WatermarkOptions,
} from '../../types';
import { runAddPageNumbersPdfCore } from './addPageNumbersPdfCore';
import { runComparePdfCore } from './comparePdfCore';
import { runCompressPdfCore } from './compressPdfCore';
import { runCropPdfCore } from './cropPdfCore';
import { runEditPdfCore } from './editPdfCore';
import { runExtractPagesPdfCore } from './extractPagesPdfCore';
import { runFillPdfFormCore, runInspectPdfFormCore } from './fillPdfFormCore';
import { runHeaderFooterPdfCore } from './headerFooterPdfCore';
import { runImagesToPdfCore } from './imagesToPdfCore';
import { runMarkdownToPdfCore } from './markdownToPdfCore';
import { runMergePdfCore } from './mergePdfCore';
import { runRepairRebuildPdfCore } from './repairPdfCore';
import { runSignPdfCore } from './signPdfCore';
import { runSplitPdfCore } from './splitPdfCore';
import { runWatermarkPdfCore } from './watermarkPdfCore';
import {
  getWorkerNetworkRequestCount,
  installWorkerNetworkMonitor,
} from './workerNetworkMonitor';

installWorkerNetworkMonitor({ postToParent: true });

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
    }
  | {
      id: string;
      action: 'watermark';
      fileItem: ProcessingFile;
      options: WatermarkOptions;
    }
  | {
      id: string;
      action: 'addPageNumbers';
      fileItem: ProcessingFile;
      options: AddPageNumbersOptions;
    }
  | {
      id: string;
      action: 'extractPages';
      fileItem: ProcessingFile;
      options: ExtractPagesOptions;
    }
  | {
      id: string;
      action: 'crop';
      fileItem: ProcessingFile;
      options: CropPdfOptions;
    }
  | {
      id: string;
      action: 'headerFooter';
      fileItem: ProcessingFile;
      options: HeaderFooterPdfOptions;
    }
  | {
      id: string;
      action: 'inspectForm';
      fileItem: ProcessingFile;
      language?: AllLanguageCode;
    }
  | {
      id: string;
      action: 'fillForm';
      fileItem: ProcessingFile;
      options: FillPdfFormOptions;
    }
  | {
      id: string;
      action: 'comparePdfs';
      files: ProcessingFile[];
      options: ComparePdfOptions;
    }
  | {
      id: string;
      action: 'repairRebuild';
      fileItem: ProcessingFile;
      language?: AllLanguageCode;
    }
  | {
      id: string;
      action: 'markdownToPdf';
      fileItem: ProcessingFile;
      options: MarkdownToPdfOptions;
    }
  | {
      id: string;
      action: 'editPdf';
      fileItem: ProcessingFile;
      options: EditPdfOptions;
    }
  | {
      id: string;
      action: 'verify';
      fileItem?: ProcessingFile;
      mode: 'sample' | 'user-file' | 'airplane';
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
  workerRequestCount?: number;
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

async function runVerifyPdfInWorker(
  fileItem?: ProcessingFile,
  mode: 'sample' | 'user-file' | 'airplane' = 'sample'
): Promise<ProcessingResult> {
  let doc: PDFDocument;
  const fileName =
    fileItem?.name ||
    (mode === 'airplane' ? 'airplane-offline-check.pdf' : 'local-verify-sample.pdf');
  let inputBytes = fileItem?.size || 0;

  if (fileItem) {
    const ab = await fileItem.file.arrayBuffer();
    doc = await PDFDocument.load(ab, { ignoreEncryption: false });
  } else {
    doc = await PDFDocument.create();
    const page = doc.addPage([612, 792]);
    const font = await doc.embedFont(StandardFonts.HelveticaBold);
    page.drawText('PDFQuick Local Verification Receipt', {
      x: 56,
      y: 710,
      size: 16,
      font,
      color: rgb(0.06, 0.09, 0.16),
    });
    page.drawText(`Verified locally inside Browser & Worker RAM (${new Date().toISOString()})`, {
      x: 56,
      y: 682,
      size: 11,
      font,
      color: rgb(0.15, 0.39, 0.92),
    });
    const initialBytes = await doc.save();
    inputBytes = initialBytes.byteLength;
  }

  const firstPage = doc.getPage(0);
  const stampFont = await doc.embedFont(StandardFonts.Helvetica);
  firstPage.drawText('Verified locally in Browser & Web Worker RAM', {
    x: 40,
    y: 28,
    size: 9,
    font: stampFont,
    color: rgb(0.02, 0.47, 0.34),
  });

  const outBytes = await doc.save();
  const blob = new Blob([outBytes.buffer as ArrayBuffer], { type: 'application/pdf' });
  return {
    blob,
    downloadName: fileName,
    fileSize: outBytes.byteLength,
    originalSize: inputBytes,
    pageCount: doc.getPageCount(),
    message: fileName,
  };
}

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
    workerRequestCount: getWorkerNetworkRequestCount(),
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
    } else if (req.action === 'watermark') {
      result = await runWatermarkPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'addPageNumbers') {
      result = await runAddPageNumbersPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'extractPages') {
      result = await runExtractPagesPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'crop') {
      result = await runCropPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'headerFooter') {
      result = await runHeaderFooterPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'inspectForm') {
      result = await runInspectPdfFormCore(req.fileItem, req.language, postProgress);
    } else if (req.action === 'fillForm') {
      result = await runFillPdfFormCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'comparePdfs') {
      result = await runComparePdfCore(req.files, req.options, postProgress);
    } else if (req.action === 'repairRebuild') {
      result = await runRepairRebuildPdfCore(req.fileItem, req.language || 'en', postProgress);
    } else if (req.action === 'markdownToPdf') {
      result = await runMarkdownToPdfCore(req.options, postProgress);
    } else if (req.action === 'editPdf') {
      result = await runEditPdfCore(req.fileItem, req.options, postProgress);
    } else if (req.action === 'verify') {
      result = await runVerifyPdfInWorker(req.fileItem, req.mode);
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
