import type { AllLanguageCode } from './i18nConfig';
import {
  FillPdfFormOptions,
  InspectedPdfFormField,
  ProcessingFile,
  ProcessingResult,
} from '../types';
import {
  FillFormProgressCallback,
  runFillPdfFormCore,
  runInspectPdfFormCore,
} from './workers/fillPdfFormCore';
import { runPdfWorkerTask, sanitizeProcessingFileForWorker } from './workers/workerClient';

export type { FillFormProgressCallback };

export interface InspectedPdfFormResult {
  pageCount: number;
  fields: InspectedPdfFormField[];
}

export async function inspectPdfFormFields(
  fileItem: ProcessingFile,
  language?: AllLanguageCode,
  onProgress?: FillFormProgressCallback,
  signal?: AbortSignal
): Promise<InspectedPdfFormResult> {
  const res =
    typeof Worker !== 'undefined'
      ? await runPdfWorkerTask(
          {
            action: 'inspectForm',
            fileItem: sanitizeProcessingFileForWorker(fileItem),
            language,
          },
          { signal, onProgress }
        )
      : await runInspectPdfFormCore(fileItem, language, onProgress, signal);

  const text = await res.blob.text();
  return JSON.parse(text) as InspectedPdfFormResult;
}

export async function fillPdfFormDocument(
  fileItem: ProcessingFile,
  options: FillPdfFormOptions,
  onProgress?: FillFormProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  if (typeof Worker !== 'undefined') {
    return runPdfWorkerTask(
      {
        action: 'fillForm',
        fileItem: sanitizeProcessingFileForWorker(fileItem),
        options,
      },
      { signal, onProgress }
    );
  }

  return runFillPdfFormCore(fileItem, options, onProgress, signal);
}
