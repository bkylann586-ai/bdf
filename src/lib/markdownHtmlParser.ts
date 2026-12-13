import type { AllLanguageCode } from './i18nConfig';
import { TextPdfInputFormat } from '../types';

export type StructuredDocBlock =
  | { kind: 'heading'; level: 1 | 2 | 3; text: string }
  | { kind: 'paragraph'; text: string; bold?: boolean }
  | { kind: 'list-item'; ordered: boolean; index: number; text: string }
  | { kind: 'blockquote'; text: string }
  | { kind: 'code'; text: string }
  | { kind: 'hr' };

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_m, dec) => {
      const code = Number(dec);
      return Number.isFinite(code) && code > 0 ? String.fromCodePoint(code) : '';
    });
}

function stripUnsafeHtmlContainers(rawHtml: string): string {
  // Explicitly discard active executable/style containers before parsing tags into safe JSX/PDF AST blocks
  return rawHtml
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|iframe|object|embed|svg|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|style|iframe|object|embed|svg)\b[^>]*\/?>/gi, '');
}

function stripInlineTags(fragment: string): string {
  const withLinks = fragment.replace(
    /<a\b[^>]*href=["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi,
    (_m, href: string, label: string) => {
      const cleanLabel = decodeHtmlEntities(label.replace(/<[^>]+>/g, '')).trim();
      const safeHref = /^(https?:\/\/|mailto:)/i.test(href.trim()) ? href.trim() : '';
      return safeHref && cleanLabel !== safeHref ? `${cleanLabel} (${safeHref})` : cleanLabel;
    }
  );
  const withBreaks = withLinks.replace(/<br\s*\/?>/gi, '\n');
  return decodeHtmlEntities(withBreaks.replace(/<[^>]+>/g, ''))
    .replace(/[ \t]+/g, ' ')
    .trim();
}

export function stripInlineMarkdown(text: string): string {
  return text
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|mailto:[^)\s]+)\)/g, '$1 ($2)')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/_([^_]+)_/g, '$1')
    .replace(/~~([^~]+)~~/g, '$1')
    .trim();
}

function parseSafeHtmlToBlocks(rawHtml: string): StructuredDocBlock[] {
  const cleaned = stripUnsafeHtmlContainers(rawHtml);
  const blocks: StructuredDocBlock[] = [];

  // Match block-level tags in document order without ever touching DOM innerHTML
  const blockRegex =
    /<(h[1-6]|p|blockquote|pre|li|hr|div)\b[^>]*>([\s\S]*?)<\/\1>|<hr\b[^>]*\/?>/gi;

  let cursor = 0;
  let orderedCounter = 1;
  let match: RegExpExecArray | null;

  const pushLooseText = (chunk: string) => {
    const plain = decodeHtmlEntities(chunk.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')).trim();
    if (plain) {
      blocks.push({ kind: 'paragraph', text: plain });
    }
  };

  while ((match = blockRegex.exec(cleaned)) !== null) {
    if (match.index > cursor) {
      pushLooseText(cleaned.slice(cursor, match.index));
    }
    cursor = match.index + match[0].length;

    const tag = (match[1] || 'hr').toLowerCase();
    const inner = match[2] || '';

    if (tag === 'hr') {
      blocks.push({ kind: 'hr' });
      orderedCounter = 1;
      continue;
    }

    if (tag.startsWith('h')) {
      const text = stripInlineTags(inner);
      if (text) {
        const rawLevel = Number(tag.slice(1));
        const level: 1 | 2 | 3 = rawLevel <= 1 ? 1 : rawLevel === 2 ? 2 : 3;
        blocks.push({ kind: 'heading', level, text });
      }
      orderedCounter = 1;
      continue;
    }

    if (tag === 'pre') {
      const code = decodeHtmlEntities(inner.replace(/<[^>]+>/g, '')).trim();
      if (code) {
        blocks.push({ kind: 'code', text: code });
      }
      orderedCounter = 1;
      continue;
    }

    if (tag === 'blockquote') {
      const text = stripInlineTags(inner);
      if (text) {
        blocks.push({ kind: 'blockquote', text });
      }
      orderedCounter = 1;
      continue;
    }

    if (tag === 'li') {
      const beforeStart = Math.max(0, match.index - 240);
      const preceding = cleaned.slice(beforeStart, match.index);
      const lastOl = preceding.lastIndexOf('<ol');
      const lastUl = preceding.lastIndexOf('<ul');
      const isOrdered = lastOl > lastUl;
      const text = stripInlineTags(inner);
      if (text) {
        blocks.push({
          kind: 'list-item',
          ordered: isOrdered,
          index: orderedCounter,
          text,
        });
        if (isOrdered) orderedCounter += 1;
      }
      continue;
    }

    const text = stripInlineTags(inner);
    if (text) {
      const hasBoldOnly = /^<(strong|b)\b[^>]*>[\s\S]*<\/\1>$/i.test(inner.trim());
      blocks.push({ kind: 'paragraph', text, bold: hasBoldOnly });
    }
    orderedCounter = 1;
  }

  if (cursor < cleaned.length) {
    pushLooseText(cleaned.slice(cursor));
  }

  return blocks;
}

function parseMarkdownToBlocks(source: string): StructuredDocBlock[] {
  const lines = source.replace(/\r\n?/g, '\n').split('\n');
  const blocks: StructuredDocBlock[] = [];
  let paragraphLines: string[] = [];
  let inCodeBlock = false;
  let codeLines: string[] = [];

  const flushParagraph = () => {
    if (paragraphLines.length === 0) return;
    const joined = stripInlineMarkdown(paragraphLines.join(' '));
    if (joined) {
      blocks.push({ kind: 'paragraph', text: joined });
    }
    paragraphLines = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (trimmed.startsWith('```')) {
      flushParagraph();
      if (!inCodeBlock) {
        inCodeBlock = true;
        codeLines = [];
      } else {
        inCodeBlock = false;
        if (codeLines.length > 0) {
          blocks.push({ kind: 'code', text: codeLines.join('\n') });
        }
        codeLines = [];
      }
      continue;
    }

    if (inCodeBlock) {
      codeLines.push(rawLine);
      continue;
    }

    if (!trimmed) {
      flushParagraph();
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) {
      flushParagraph();
      blocks.push({ kind: 'hr' });
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushParagraph();
      const rawLevel = headingMatch[1].length;
      const level: 1 | 2 | 3 = rawLevel === 1 ? 1 : rawLevel === 2 ? 2 : 3;
      const cleanText = stripInlineMarkdown(headingMatch[2]);
      if (cleanText) {
        blocks.push({ kind: 'heading', level, text: cleanText });
      }
      continue;
    }

    const quoteMatch = trimmed.match(/^>\s?(.*)$/);
    if (quoteMatch) {
      flushParagraph();
      const cleanText = stripInlineMarkdown(quoteMatch[1]);
      if (cleanText) {
        blocks.push({ kind: 'blockquote', text: cleanText });
      }
      continue;
    }

    const ulMatch = trimmed.match(/^[-*+]\s+(.+)$/);
    if (ulMatch) {
      flushParagraph();
      const cleanText = stripInlineMarkdown(ulMatch[1]);
      if (cleanText) {
        blocks.push({ kind: 'list-item', ordered: false, index: 0, text: cleanText });
      }
      continue;
    }

    const olMatch = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
    if (olMatch) {
      flushParagraph();
      const cleanText = stripInlineMarkdown(olMatch[2]);
      if (cleanText) {
        blocks.push({
          kind: 'list-item',
          ordered: true,
          index: Math.max(1, parseInt(olMatch[1], 10)),
          text: cleanText,
        });
      }
      continue;
    }

    paragraphLines.push(trimmed);
  }

  flushParagraph();
  if (inCodeBlock && codeLines.length > 0) {
    blocks.push({ kind: 'code', text: codeLines.join('\n') });
  }

  return blocks;
}

function parsePlainTextToBlocks(source: string): StructuredDocBlock[] {
  const chunks = source.replace(/\r\n?/g, '\n').split(/\n\s*\n/);
  const blocks: StructuredDocBlock[] = [];
  for (const chunk of chunks) {
    const trimmed = chunk.trim();
    if (!trimmed) continue;
    blocks.push({ kind: 'paragraph', text: trimmed });
  }
  return blocks;
}

export function parseDocumentToBlocks(
  content: string,
  inputFormat: TextPdfInputFormat
): StructuredDocBlock[] {
  if (!content || !content.trim()) return [];
  if (inputFormat === 'html') {
    return parseSafeHtmlToBlocks(content);
  }
  if (inputFormat === 'plain') {
    return parsePlainTextToBlocks(content);
  }
  return parseMarkdownToBlocks(content);
}

export function buildSampleSourceContent(
  inputFormat: TextPdfInputFormat,
  language: AllLanguageCode = 'en'
): { title: string; content: string } {
  if (language === 'ar') {
    if (inputFormat === 'html') {
      return {
        title: 'ملخص المشروع الربع سنوي',
        content: `<h1>ملخص المشروع الربع سنوي</h1>
<p>يتم تحويل مستند HTML الآمن إلى PDF متعدد الصفحات محلياً بالكامل داخل المتصفح دون رفع أي نص.</p>
<h2>النقاط الرئيسية</h2>
<ul>
  <li>دعم كامل للغة العربية (RTL) والخطوط المضمنة</li>
  <li>تنظيم الفقرات والقوائم والاقتباسات بمقاس A4 أو US Letter</li>
  <li>حماية كاملة بإزالة وسوم script غير الآمنة تلقائياً</li>
</ul>
<blockquote>ملاحظة: تتم كافة خطوات التنسيق والتصدير داخل ذاكرة المتصفح المؤقتة.</blockquote>`,
      };
    }
    if (inputFormat === 'plain') {
      return {
        title: 'مذكرة نصية رسمية',
        content: `مذكرة داخلية - المتابعة التنفيذية

نؤكد أن جميع البنود المالية والإدارية الخاصة بالربع الحالي جاهزة للمراجعة النهائية.

المخرجات المطلوبة:
1. التحقق من مطابقة الكشوف الشهرية.
2. اعتماد خطة التوريد للربع القادم.`,
      };
    }
    return {
      title: 'خطة تسليم المشروع',
      content: `# خطة تسليم المشروع

مرحبًا بك في محول **النصوص وMarkdown إلى PDF** المحلي.

## المزايا الأساسية
- تحويل فوري مع معاينة حية قبل الإنشاء
- دعم كامل للعربية والاتجاه من اليمين لليسار (RTL)
- تصدير متعدد الصفحات بترقيم تلقائي

## خطوات التنفيذ
1. اكتب أو ألصق النص أو شيفرة Markdown
2. اختر مقاس الصفحة (US Letter أو A4)
3. اضغط زر تحويل لتنزيل ملف PDF نظيف

> تبقى جميع نصوصك ومستنداتك في ذاكرة المتصفح فقط.`,
    };
  }

  if (inputFormat === 'html') {
    return {
      title: 'Quarterly Engineering Memo',
      content: `<h1>Quarterly Engineering &amp; Privacy Memo</h1>
<p>This safe HTML subset is parsed into structured blocks without running scripts or touching external servers.</p>
<h2>Key Deliverables</h2>
<ul>
  <li>Deterministic client-side PDF generation inside a Web Worker</li>
  <li>Automatic pagination across US Letter or ISO A4 geometry</li>
  <li>Built-in Arabic RTL and Latin typography support</li>
</ul>
<blockquote>Notice: Executable tags like scripts and iframes are stripped before rendering.</blockquote>`,
    };
  }

  if (inputFormat === 'plain') {
    return {
      title: 'Executive Summary Notes',
      content: `Executive Summary Notes

All client-side verification checks completed within local browser RAM with zero server roundtrips.

Action Items:
1. Confirm US Letter / ISO A4 paper bounds for recipient portal.
2. Archive signed summary alongside receipt folder.`,
    };
  }

  return {
    title: 'Client Privacy Brief',
    content: `# Client Privacy Brief

Welcome to PDFQuick **Text, HTML & Markdown to PDF** — 100% inside browser memory.

## Why Client-Side Formatting?
- Instant live preview alongside clean page-breaking
- Supports headings, lists, blockquotes, and code snippets
- Exports crisp selectable text using embedded fonts

## Quick Steps
1. Write or paste your Markdown, HTML, or plain text
2. Pick **US Letter** or **ISO A4** and adjust font size
3. Export a multi-page PDF without uploading a single byte

> Everything runs locally inside a dedicated Web Worker with zero external network calls.`,
  };
}
