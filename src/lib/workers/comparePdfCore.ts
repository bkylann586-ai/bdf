import {
  CompareDiffLine,
  ComparePageDiffResult,
  ComparePdfOptions,
  ComparePdfReport,
  ProcessingFile,
  ProcessingResult,
} from '../../types';
import { readFileAsArrayBuffer } from '../fileHelpers';
import { openUnencryptedPdfJsDocument } from '../pdfUtils';

export interface ComparePdfProgressCallback {
  (current: number, total: number, message: string): void;
}

function throwIfAborted(signal?: AbortSignal, isAr?: boolean): void {
  if (signal?.aborted) {
    const err = new Error(isAr ? 'تم إلغاء مقارنة المستندات.' : 'PDF comparison cancelled.');
    err.name = 'AbortError';
    throw err;
  }
}

async function extractNormalizedPageLines(pdfDoc: any, pageNumber: number): Promise<string[]> {
  const page = await pdfDoc.getPage(pageNumber);
  const content = await page.getTextContent();
  const rawItems = (content?.items || []) as Array<{
    str?: string;
    transform?: number[];
    hasEOL?: boolean;
  }>;

  const lines: string[] = [];
  let currentLine = '';
  let lastY: number | null = null;

  for (const item of rawItems) {
    const text = typeof item.str === 'string' ? item.str : '';
    const y = Array.isArray(item.transform) && item.transform.length >= 6 ? item.transform[5] : null;

    if (lastY !== null && y !== null && Math.abs(y - lastY) > 3.5) {
      const trimmed = currentLine.trim();
      if (trimmed.length > 0) lines.push(trimmed);
      currentLine = text;
    } else {
      if (currentLine && text && !currentLine.endsWith(' ') && !text.startsWith(' ')) {
        currentLine += ' ';
      }
      currentLine += text;
    }

    if (item.hasEOL) {
      const trimmed = currentLine.trim();
      if (trimmed.length > 0) lines.push(trimmed);
      currentLine = '';
      lastY = null;
    } else if (y !== null) {
      lastY = y;
    }
  }

  const tail = currentLine.trim();
  if (tail.length > 0) lines.push(tail);
  return lines;
}

function computeLineDiff(linesA: string[], linesB: string[]): CompareDiffLine[] {
  // Trim common prefix & suffix first for speed
  let start = 0;
  while (start < linesA.length && start < linesB.length && linesA[start] === linesB[start]) {
    start++;
  }

  let endA = linesA.length - 1;
  let endB = linesB.length - 1;
  while (endA >= start && endB >= start && linesA[endA] === linesB[endB]) {
    endA--;
    endB--;
  }

  const prefix: CompareDiffLine[] = linesA.slice(0, start).map((text) => ({ type: 'same', text }));
  const suffix: CompareDiffLine[] = linesA.slice(endA + 1).map((text) => ({ type: 'same', text }));

  const midA = linesA.slice(start, endA + 1);
  const midB = linesB.slice(start, endB + 1);

  // Guard extreme DP matrix size (> 450x450 lines) with deterministic paired hunk output
  if (midA.length * midB.length > 200_000) {
    return [
      ...prefix,
      ...midA.map((text): CompareDiffLine => ({ type: 'removed', text })),
      ...midB.map((text): CompareDiffLine => ({ type: 'added', text })),
      ...suffix,
    ];
  }

  const m = midA.length;
  const n = midB.length;
  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));

  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (midA[i] === midB[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const middle: CompareDiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (midA[i] === midB[j]) {
      middle.push({ type: 'same', text: midA[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      middle.push({ type: 'removed', text: midA[i] });
      i++;
    } else {
      middle.push({ type: 'added', text: midB[j] });
      j++;
    }
  }
  while (i < m) {
    middle.push({ type: 'removed', text: midA[i++] });
  }
  while (j < n) {
    middle.push({ type: 'added', text: midB[j++] });
  }

  return [...prefix, ...middle, ...suffix];
}

export async function runComparePdfCore(
  files: ProcessingFile[],
  options: ComparePdfOptions = {},
  onProgress?: ComparePdfProgressCallback,
  signal?: AbortSignal
): Promise<ProcessingResult> {
  const isAr = options.language === 'ar';
  throwIfAborted(signal, isAr);

  if (!files || files.length < 2) {
    throw new Error(
      isAr
        ? 'اختر ملفي PDF (المستند أ والمستند ب) لإجراء المقارنة.'
        : 'Select two PDF files (Document A and Document B) to compare.'
    );
  }

  const [fileA, fileB] = files;
  onProgress?.(
    1,
    10,
    isAr ? 'جاري قراءة وفك بنية المستندين محلياً...' : 'Loading both PDFs in isolated Worker RAM...'
  );

  const [bufA, bufB] = await Promise.all([
    readFileAsArrayBuffer(fileA.file),
    readFileAsArrayBuffer(fileB.file),
  ]);
  throwIfAborted(signal, isAr);

  const [docAHandle, docBHandle] = await Promise.all([
    openUnencryptedPdfJsDocument(bufA),
    openUnencryptedPdfJsDocument(bufB),
  ]);

  try {
    const pageCountA: number = docAHandle.doc.numPages;
    const pageCountB: number = docBHandle.doc.numPages;
    const maxPages = Math.max(pageCountA, pageCountB);

    const pages: ComparePageDiffResult[] = [];
    let modifiedPages = 0;
    let identicalPages = 0;
    let totalAddedLines = 0;
    let totalRemovedLines = 0;

    for (let p = 1; p <= maxPages; p++) {
      throwIfAborted(signal, isAr);
      onProgress?.(
        p,
        maxPages,
        isAr
          ? `مقارنة نصوص الصفحة ${p} من ${maxPages}...`
          : `Comparing text on page ${p} of ${maxPages}...`
      );

      const hasA = p <= pageCountA;
      const hasB = p <= pageCountB;

      const [linesA, linesB] = await Promise.all([
        hasA ? extractNormalizedPageLines(docAHandle.doc, p) : Promise.resolve<string[]>([]),
        hasB ? extractNormalizedPageLines(docBHandle.doc, p) : Promise.resolve<string[]>([]),
      ]);

      const diffLines = computeLineDiff(linesA, linesB);
      let added = 0;
      let removed = 0;
      for (const line of diffLines) {
        if (line.type === 'added') added++;
        else if (line.type === 'removed') removed++;
      }

      let status: ComparePageDiffResult['status'];
      if (!hasA && hasB) {
        status = 'added-in-b';
      } else if (hasA && !hasB) {
        status = 'removed-in-a';
      } else if (added === 0 && removed === 0) {
        status = 'identical';
      } else {
        status = 'modified';
      }

      if (status === 'identical') {
        identicalPages++;
      } else {
        modifiedPages++;
      }
      totalAddedLines += added;
      totalRemovedLines += removed;

      pages.push({
        pageNumber: p,
        status,
        addedLines: added,
        removedLines: removed,
        lines: diffLines,
      });
    }

    const report: ComparePdfReport = {
      pageCountA,
      pageCountB,
      maxPages,
      modifiedPages,
      identicalPages,
      totalAddedLines,
      totalRemovedLines,
      pages,
    };

    const blob = new Blob([JSON.stringify(report)], { type: 'application/json' });
    return {
      blob,
      downloadName: 'pdf-comparison-report.json',
      fileSize: blob.size,
      originalSize: (fileA.size || 0) + (fileB.size || 0),
      pageCount: maxPages,
      itemCount: modifiedPages,
      message: String(modifiedPages),
    };
  } finally {
    await Promise.allSettled([docAHandle.cleanup(), docBHandle.cleanup()]);
  }
}
