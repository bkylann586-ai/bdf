import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FileCode2,
  FileText,
  Info,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  ProcessingResult,
  TextPdfInputFormat,
  TextPdfMarginPreset,
  TextPdfPaperSize,
} from '../../types';
import { ProcessingProgress } from '../ProcessingProgress';
import { SuccessDownload } from '../SuccessDownload';
import { ToolErrorBanner } from '../ToolErrorBanner';
import { QuickPresetBar } from '../QuickPresetBar';
import { ToolActionBar } from '../ToolActionBar';
import { convertMarkdownToPdf } from '../../lib/markdownToPdf';
import {
  buildSampleSourceContent,
  parseDocumentToBlocks,
  StructuredDocBlock,
} from '../../lib/markdownHtmlParser';
import { assertProcessingMemoryGuard } from '../../lib/fileValidation';
import { useTranslation } from '../../lib/i18n';
import {
  trackSampleUse,
  trackToolError,
  trackToolStart,
  trackToolSuccess,
} from '../../lib/analytics';

function renderPreviewNodes(blocks: StructuredDocBlock[]): React.ReactNode[] {
  const nodes: React.ReactNode[] = [];
  let idx = 0;

  while (idx < blocks.length) {
    const block = blocks[idx];

    if (block.kind === 'list-item') {
      const ordered = block.ordered;
      const items: StructuredDocBlock[] = [];
      while (
        idx < blocks.length &&
        blocks[idx].kind === 'list-item' &&
        (blocks[idx] as Extract<StructuredDocBlock, { kind: 'list-item' }>).ordered === ordered
      ) {
        items.push(blocks[idx]);
        idx += 1;
      }

      if (ordered) {
        nodes.push(
          <ol key={`ol-${idx}`} className="list-decimal ps-5 space-y-1 text-sm text-[#17243A]">
            {items.map((item, subIdx) => {
              const li = item as Extract<StructuredDocBlock, { kind: 'list-item' }>;
              return (
                <li key={subIdx} dir="auto" className="leading-relaxed">
                  {li.text}
                </li>
              );
            })}
          </ol>
        );
      } else {
        nodes.push(
          <ul key={`ul-${idx}`} className="list-disc ps-5 space-y-1 text-sm text-[#17243A]">
            {items.map((item, subIdx) => {
              const li = item as Extract<StructuredDocBlock, { kind: 'list-item' }>;
              return (
                <li key={subIdx} dir="auto" className="leading-relaxed">
                  {li.text}
                </li>
              );
            })}
          </ul>
        );
      }
      continue;
    }

    if (block.kind === 'hr') {
      nodes.push(<hr key={`hr-${idx}`} className="border-[#E2E8F0] my-3" />);
    } else if (block.kind === 'heading') {
      if (block.level === 1) {
        nodes.push(
          <div
            key={`h1-${idx}`}
            data-preview-level="1"
            dir="auto"
            className="text-xl font-extrabold text-[#0F172A] tracking-tight pt-1"
          >
            {block.text}
          </div>
        );
      } else if (block.level === 2) {
        nodes.push(
          <div
            key={`h2-${idx}`}
            data-preview-level="2"
            dir="auto"
            className="text-base font-bold text-[#0F172A] pt-1"
          >
            {block.text}
          </div>
        );
      } else {
        nodes.push(
          <div
            key={`h3-${idx}`}
            data-preview-level="3"
            dir="auto"
            className="text-sm font-bold text-[#17243A] pt-0.5"
          >
            {block.text}
          </div>
        );
      }
    } else if (block.kind === 'blockquote') {
      nodes.push(
        <blockquote
          key={`bq-${idx}`}
          dir="auto"
          className="border-s-4 border-[#2563EB] bg-[#F4F7FB] px-3.5 py-2 rounded-e-lg text-sm text-[#475569] italic"
        >
          {block.text}
        </blockquote>
      );
    } else if (block.kind === 'code') {
      nodes.push(
        <pre
          key={`code-${idx}`}
          dir="ltr"
          className="bg-[#F4F7FB] border border-[#E2E8F0] rounded-lg p-3 overflow-x-auto text-xs font-mono text-[#0F172A] leading-relaxed"
        >
          <code>{block.text}</code>
        </pre>
      );
    } else {
      nodes.push(
        <p
          key={`p-${idx}`}
          dir="auto"
          className={`text-sm text-[#17243A] leading-relaxed ${block.bold ? 'font-bold' : ''}`}
        >
          {block.text}
        </p>
      );
    }

    idx += 1;
  }

  return nodes;
}

export const MarkdownToPdfTool: React.FC = () => {
  const { t, language } = useTranslation();
  const isAr = language === 'ar';
  const langCode = isAr ? 'ar' : 'en';

  const initialSample = useMemo(
    () => buildSampleSourceContent('markdown', langCode),
    [langCode]
  );

  const [inputFormat, setInputFormat] = useState<TextPdfInputFormat>('markdown');
  const [paperSize, setPaperSize] = useState<TextPdfPaperSize>('letter');
  const [marginPreset, setMarginPreset] = useState<TextPdfMarginPreset>('normal');
  const [fontSize, setFontSize] = useState<number>(11);
  const [includePageNumbers, setIncludePageNumbers] = useState<boolean>(true);
  const [documentTitle, setDocumentTitle] = useState<string>(initialSample.title);
  const [content, setContent] = useState<string>(initialSample.content);
  const [hasUserEdited, setHasUserEdited] = useState<boolean>(false);

  const [status, setStatus] = useState<'idle' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState({ current: 0, total: 10, message: '' });
  const [result, setResult] = useState<ProcessingResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hasUserEdited) {
      const sample = buildSampleSourceContent(inputFormat, langCode);
      setDocumentTitle(sample.title);
      setContent(sample.content);
    }
  }, [langCode, inputFormat, hasUserEdited]);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const parsedBlocks = useMemo(
    () => parseDocumentToBlocks(content, inputFormat),
    [content, inputFormat]
  );

  const previewNodes = useMemo(
    () => renderPreviewNodes(parsedBlocks),
    [parsedBlocks]
  );

  const handleLoadSample = () => {
    if (status === 'processing') return;
    setErrorMessage(null);
    trackSampleUse('markdown-to-pdf');
    const sample = buildSampleSourceContent(inputFormat, langCode);
    setDocumentTitle(sample.title);
    setContent(sample.content);
    setHasUserEdited(false);
  };

  const handleSourceFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    e.target.value = '';
    if (!selected || status === 'processing') return;

    setErrorMessage(null);
    try {
      assertProcessingMemoryGuard(selected.size, langCode);
      const text = await selected.text();
      const lowerName = selected.name.toLowerCase();
      if (lowerName.endsWith('.html') || lowerName.endsWith('.htm')) {
        setInputFormat('html');
      } else if (lowerName.endsWith('.txt')) {
        setInputFormat('plain');
      } else {
        setInputFormat('markdown');
      }
      const cleanName = selected.name.replace(/\.[^.]+$/, '');
      setDocumentTitle(cleanName || (isAr ? 'مستند نصي' : 'Text Document'));
      setContent(text);
      setHasUserEdited(true);
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر قراءة الملف النصي في الذاكرة المحلية.'
            : 'Unable to read the selected text/source file in browser memory.'
      );
    }
  };

  const handleCancel = () => {
    abortControllerRef.current?.abort();
    setStatus('idle');
    setErrorMessage(
      isAr
        ? 'تم إلغاء تحويل النص وإيقاف المعالج المحلي فوراً.'
        : 'PDF generation cancelled and local Web Worker stopped.'
    );
  };

  const handleGeneratePdf = async () => {
    if (!content.trim() || parsedBlocks.length === 0) {
      setErrorMessage(
        isAr
          ? 'أدخل نصاً أو شيفرة Markdown/HTML صالحة قبل التصدير إلى PDF.'
          : 'Please enter valid text, Markdown, or HTML content before exporting a PDF.'
      );
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setErrorMessage(null);
    setStatus('processing');
    setProgress({
      current: 0,
      total: 10,
      message: isAr
        ? 'جاري تجهيز الخطوط وتنسيق الصفحات داخل Web Worker...'
        : 'Preparing fonts and laying out PDF pages inside Web Worker...',
    });
    trackToolStart('markdown-to-pdf');
    const startedAt = Date.now();

    try {
      const output = await convertMarkdownToPdf(
        {
          content,
          inputFormat,
          paperSize,
          marginPreset,
          fontSize,
          documentTitle: documentTitle.trim() || 'document',
          includePageNumbers,
          language: langCode,
        },
        (curr, tot, msg) => setProgress({ current: curr, total: tot, message: msg }),
        controller.signal
      );

      setResult(output);
      setStatus('success');
      trackToolSuccess('markdown-to-pdf', {
        durationMs: Date.now() - startedAt,
        pageCount: output.pageCount,
      });
    } catch (err: unknown) {
      if (err instanceof Error && err.name === 'AbortError') {
        setStatus('idle');
        setErrorMessage(
          isAr
            ? 'تم إلغاء عملية التصدير. محتواك لا يزال محفوظاً في المحرر.'
            : 'PDF export cancelled. Your editor content remains intact.'
        );
        return;
      }

      const msg =
        err instanceof Error
          ? err.message
          : isAr
            ? 'تعذر تحويل النص إلى ملف PDF.'
            : 'Failed to convert document content into PDF.';
      setStatus('error');
      setErrorMessage(msg);
      trackToolError('markdown-to-pdf', err instanceof Error ? err.name : 'MarkdownPdfError');
    } finally {
      abortControllerRef.current = null;
    }
  };

  const handleReset = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setResult(null);
    setStatus('idle');
    setErrorMessage(null);
  };

  if (status === 'processing') {
    return (
      <ProcessingProgress
        current={progress.current}
        total={progress.total}
        message={progress.message}
        operationTitle={t('tool.markdownPdf.title')}
        onCancel={handleCancel}
      />
    );
  }

  if (status === 'success' && result) {
    return (
      <SuccessDownload
        result={result}
        onReset={handleReset}
        title={t('tool.markdownPdf.successTitle')}
        relatedToolPath="/add-page-numbers"
        relatedToolName={isAr ? 'ترقيم صفحات PDF' : 'Add Page Numbers'}
      />
    );
  }

  return (
    <div
      data-hydrated={hydrated ? 'true' : undefined}
      className="w-full bg-white border border-[#E2E8F0] rounded-2xl p-5 sm:p-8 shadow-[0_1px_3px_rgba(16,42,86,0.06)] space-y-6 text-start"
    >
      {/* Honest Safety & HTML Subset Notice */}
      <div
        data-testid="markdown-honest-notice"
        className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900"
      >
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="text-xs leading-relaxed space-y-1">
          <p className="font-bold">
            {isAr
              ? 'معالجة آمنة ونظيفة: تجريد وسوم script و iframe تلقائياً'
              : 'Safe Static Subset: Active Scripts & External Resources Blocked'}
          </p>
          <p>
            {isAr
              ? 'يدعم الوضع الآمن العناوين والفقرات والقوائم والاقتباسات والشيفرة البرمجية، ويحذف وسوم <script> و<style> و<iframe> تلقائياً قبل المعاينة والتصدير إلى PDF دون استخدام innerHTML.'
              : 'Supports headings, paragraphs, lists, blockquotes, links, and code blocks cleanly. Executable tags (<script>, <style>, <iframe>, <svg>) and remote scripts are stripped automatically without using DOM innerHTML.'}
          </p>
        </div>
      </div>

      {/* Mode & Layout Quick Presets */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <QuickPresetBar
          title={isAr ? 'صيغة الإدخال' : 'Source Input Mode'}
          presets={[
            {
              id: 'mode-markdown',
              label: isAr ? 'Markdown (.md)' : 'Markdown (.md)',
              active: inputFormat === 'markdown',
              onSelect: () => setInputFormat('markdown'),
            },
            {
              id: 'mode-html',
              label: isAr ? 'HTML الآمن' : 'HTML (Safe Subset)',
              active: inputFormat === 'html',
              onSelect: () => setInputFormat('html'),
            },
            {
              id: 'mode-plain',
              label: isAr ? 'نص عادي (.txt)' : 'Plain Text (.txt)',
              active: inputFormat === 'plain',
              onSelect: () => setInputFormat('plain'),
            },
          ]}
        />

        <QuickPresetBar
          title={isAr ? 'مقاس الصفحة والهوامش' : 'Paper Size & Margins'}
          presets={[
            {
              id: 'paper-letter',
              label: 'US Letter',
              active: paperSize === 'letter',
              onSelect: () => setPaperSize('letter'),
            },
            {
              id: 'paper-a4',
              label: 'ISO A4',
              active: paperSize === 'a4',
              onSelect: () => setPaperSize('a4'),
            },
            {
              id: 'margin-compact',
              label: isAr ? 'هامش ضيق' : 'Compact',
              active: marginPreset === 'compact',
              onSelect: () => setMarginPreset('compact'),
            },
            {
              id: 'margin-normal',
              label: isAr ? 'هامش قياسي' : 'Normal',
              active: marginPreset === 'normal',
              onSelect: () => setMarginPreset('normal'),
            },
            {
              id: 'margin-wide',
              label: isAr ? 'هامش واسع' : 'Wide',
              active: marginPreset === 'wide',
              onSelect: () => setMarginPreset('wide'),
            },
          ]}
        />
      </div>

      {/* Title, Font Size, Footer Pagination & Actions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 bg-[#F4F7FB] border border-[#E2E8F0] rounded-xl p-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="markdownDocTitle"
            className="block text-xs font-bold text-[#17243A] mb-1.5"
          >
            {isAr ? 'عنوان ملف PDF (البيانات الوصفية واسم التنزيل)' : 'PDF Document Title & Filename'}
          </label>
          <input
            id="markdownDocTitle"
            type="text"
            dir="auto"
            value={documentTitle}
            onChange={(e) => {
              setDocumentTitle(e.target.value);
              setHasUserEdited(true);
            }}
            placeholder={isAr ? 'مثال: ملخص المشروع' : 'e.g. Client Privacy Brief'}
            className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:border-[#2563EB] outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="markdownFontSize"
            className="block text-xs font-bold text-[#17243A] mb-1.5"
          >
            {isAr ? 'حجم الخط الأساسي' : 'Base Font Size'}
          </label>
          <select
            id="markdownFontSize"
            value={fontSize}
            onChange={(e) => setFontSize(Number(e.target.value))}
            className="w-full min-h-[40px] px-3 py-1.5 text-sm bg-white border border-[#E2E8F0] rounded-lg text-[#0F172A] focus:border-[#2563EB] outline-none"
          >
            <option value={10}>10 pt</option>
            <option value={11}>11 pt</option>
            <option value={12}>12 pt</option>
            <option value={14}>14 pt</option>
          </select>
        </div>

        <div className="flex items-end pb-1.5">
          <label
            htmlFor="includePageNumbersToggle"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#17243A] cursor-pointer select-none min-h-[36px]"
          >
            <input
              id="includePageNumbersToggle"
              type="checkbox"
              checked={includePageNumbers}
              onChange={(e) => setIncludePageNumbers(e.target.checked)}
              className="w-4 h-4 rounded border-[#CBD5E1] text-[#2563EB] focus:ring-[#2563EB]"
            />
            <span>{isAr ? 'ترقيم الصفحات أسفل كل صفحة' : 'Include footer page numbers'}</span>
          </label>
        </div>
      </div>

      {/* File Loader & Sample Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".md,.markdown,.html,.htm,.txt,text/plain,text/markdown,text/html"
            onChange={(e) => void handleSourceFileUpload(e)}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#17243A] bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] rounded-xl cursor-pointer transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
            <span>
              {isAr ? 'استيراد ملف (.md / .html / .txt)' : 'Load Local File (.md / .html / .txt)'}
            </span>
          </button>

          <button
            type="button"
            data-testid="load-markdown-sample"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-2 px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#102A56] bg-[#EFF6FF] border border-[#BFDBFE] hover:border-[#2563EB] rounded-xl cursor-pointer transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>{isAr ? 'تحميل نص نموذجي' : 'Load Sample Content'}</span>
          </button>
        </div>

        <div className="text-xs font-mono tabular-nums text-[#64748B]">
          {isAr
            ? `${parsedBlocks.length} كتلة نصية · ${content.length} حرف`
            : `${parsedBlocks.length} structured block(s) · ${content.length} chars`}
        </div>
      </div>

      {/* Dual-Pane Editor & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="flex flex-col space-y-2">
          <label
            htmlFor="markdownSourceInput"
            className="flex items-center justify-between text-xs font-bold text-[#17243A]"
          >
            <span className="inline-flex items-center gap-1.5">
              <FileCode2 className="w-4 h-4 text-[#B45309]" />
              <span>
                {inputFormat === 'html'
                  ? isAr
                    ? 'محرر HTML الآمن'
                    : 'Safe HTML Editor'
                  : inputFormat === 'plain'
                    ? isAr
                      ? 'محرر النص العادي'
                      : 'Plain Text Editor'
                    : isAr
                      ? 'محرر Markdown'
                      : 'Markdown Editor'}
              </span>
            </span>
            <span className="text-[11px] font-normal text-[#64748B]">
              {isAr ? 'يدعم العربية RTL والإنجليزية' : 'Supports EN & Arabic RTL'}
            </span>
          </label>
          <textarea
            id="markdownSourceInput"
            data-testid="markdown-source-input"
            dir="auto"
            rows={14}
            value={content}
            onChange={(e) => {
              setContent(e.target.value);
              setHasUserEdited(true);
            }}
            placeholder={
              isAr
                ? 'اكتب أو ألصق نصك أو وسم Markdown/HTML هنا...'
                : 'Type or paste Markdown, safe HTML, or plain text here...'
            }
            className="w-full p-4 text-xs sm:text-sm font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none resize-y leading-relaxed"
          />
        </div>

        <div className="flex flex-col space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#17243A]">
            <span className="inline-flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-[#2563EB]" />
              <span>{isAr ? 'المعاينة الحية لمحتوى PDF' : 'Live Sanitized PDF Preview'}</span>
            </span>
            <span className="text-[11px] font-mono text-[#047857]">
              {paperSize === 'a4' ? 'ISO A4' : 'US Letter'} · {fontSize}pt
            </span>
          </div>
          <div
            data-testid="live-doc-preview"
            className="flex-1 min-h-[320px] max-h-[420px] overflow-y-auto p-5 bg-white border border-[#E2E8F0] rounded-xl shadow-xs space-y-3"
          >
            {previewNodes.length > 0 ? (
              previewNodes
            ) : (
              <p className="text-xs text-[#64748B] italic py-8 text-center">
                {isAr
                  ? 'لا توجد كتل نصية صالحة للمعاينة حتى الآن.'
                  : 'No renderable blocks found yet. Enter text, Markdown, or HTML headings/paragraphs.'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Bilingual Font & RTL Tip */}
      <div className="p-3.5 rounded-xl bg-[#F4F7FB] border border-[#E2E8F0] flex items-start gap-2.5 text-xs text-[#475569]">
        <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          {isAr
            ? 'يضمّن العامل المحلي خطوط Noto Sans وNoto Sans Arabic لتبقى النصوص العربية والإنجليزية قابلة للنسخ والبحث والطباعة دون تحويل الصفحات إلى صور.'
            : 'The Web Worker embeds Noto Sans and Noto Sans Arabic fonts inside browser RAM so exported English and Arabic RTL text remains crisp, selectable, and searchable.'}
        </p>
      </div>

      <ToolErrorBanner message={errorMessage} />

      <ToolActionBar>
        <button
          type="button"
          data-testid="generate-markdown-pdf-btn"
          onClick={() => void handleGeneratePdf()}
          className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] active:bg-[#102A56] rounded-xl shadow-xs transition-colors whitespace-nowrap cursor-pointer"
        >
          <FileCode2 className="w-4 h-4" />
          <span>{t('tool.markdownPdf.button')}</span>
        </button>
      </ToolActionBar>
    </div>
  );
};
