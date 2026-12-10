import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { MarkdownToPdfTool } from '../components/tools/MarkdownToPdfTool';
import { getToolById } from '../lib/toolsCatalog';

export const MarkdownToPdfPage: React.FC = () => {
  const tool = getToolById('markdown-to-pdf')!;

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How do you convert Text, HTML, or Markdown to PDF privately in a browser?"
      directAnswer="Paste or load your Markdown, safe static HTML, or plain text into PDFQuick Text / HTML / Markdown to PDF, choose US Letter or ISO A4 paper geometry, review the sanitized live preview, and click Create PDF. A dedicated Web Worker paginates headings, lists, blockquotes, and code into a searchable PDF inside browser memory."
      howToSteps={[
        {
          step: '1',
          title: 'Choose format & paste or load text',
          description:
            'Select Markdown, Safe HTML, or Plain Text, type directly in the editor, load our sample, or open a local .md/.html/.txt file.',
        },
        {
          step: '2',
          title: 'Pick US Letter or ISO A4 & preview live',
          description:
            'Set paper dimensions, margins, font size, document title, and page numbers while inspecting the live sanitized preview pane.',
        },
        {
          step: '3',
          title: 'Export searchable PDF in Web Worker',
          description:
            'Click Create PDF Now to generate and download a multi-page PDF locally with embedded Latin and Arabic RTL fonts.',
        },
      ]}
      useCases={[
        {
          region: 'Global',
          title: 'Turn technical READMEs & notes into clean deliverables',
          description:
            'Convert Markdown project specifications, changelogs, and study summaries into numbered PDF handouts offline.',
        },
        {
          region: 'US',
          title: 'Format US Letter executive memos & legal notes',
          description:
            'Export drafted plain text or clean HTML reports onto standard 8.5 x 11 inch pages without cloud office tools.',
        },
        {
          region: 'UK',
          title: 'Generate ISO A4 client documentation offline',
          description:
            'Paginate structured HTML summaries and Markdown checklists to A4 bounds inside sensitive air-gapped networks.',
        },
        {
          region: 'Canada',
          title: 'Export bilingual Arabic & English briefs',
          description:
            'Combine right-to-left Arabic paragraphs and Latin lists seamlessly using embedded Noto Sans typography.',
        },
      ]}
      specsSummary={{
        supportedInputs: 'Markdown (.md), Safe Static HTML (.html/.htm), or Plain Text (.txt) pasted or loaded locally.',
        sizeAndMemoryLimit:
          'Unified 4x browser RAM guard on loaded files: up to 150-250 MB on desktop and 40-80 MB on mobile.',
        privacyGuarantee:
          '100% local Web Worker synthesis with zero server uploads and zero DOM innerHTML execution.',
      }}
      capabilities={{
        canDo: [
          'Convert Markdown headings, bold emphasis, bullet/numbered lists, blockquotes, code blocks, and horizontal rules to PDF',
          'Parse a sanitized static HTML subset (h1-h6, p, ul, ol, li, blockquote, pre, hr, a) without running scripts or styles',
          'Embed Noto Sans and Noto Sans Arabic fonts for selectable English & Arabic RTL output on US Letter or ISO A4',
        ],
        limitations: [
          'Dynamic JavaScript, <style> CSS stylesheets, <iframe> embeds, and external remote images are stripped intentionally for security',
          'HTML tables or multi-column CSS grids simplify to clean sequential paragraphs/blocks rather than full headless Chrome print layout',
        ],
      }}
      technicalIntro="Text / HTML / Markdown to PDF uses a zero-dependency AST parser paired with a pdf-lib Web Worker layout engine:"
      technicalDetails={[
        {
          title: 'AST Sanitization Without innerHTML',
          content:
            'Discards <script>, <style>, <iframe>, <object>, <embed>, <svg>, and unsafe URI schemes before rendering React JSX preview nodes or PDF primitives.',
        },
        {
          title: 'Deterministic Pagination & Margins',
          content:
            'Measures wrapped line heights against US Letter or ISO A4 page boundaries with Compact, Normal, or Wide margins and optional page footers.',
        },
        {
          title: 'Embedded Bilingual Typography',
          content:
            'Bundles Noto Sans and Noto Sans Arabic inside the Web Worker so Arabic RTL shaping and Latin characters remain crisp and selectable.',
        },
        {
          title: 'Instant Cancel & Offline PWA Ready',
          content:
            'Runs inside a cancellable pdfProcessing Worker backed by the 4x device RAM guard and works offline once cached.',
        },
      ]}
      troubleshooting={[
        {
          mistake: 'Pasting full webpage HTML expecting external CSS styling and images to load',
          fix: 'Only clean structured HTML tags are converted offline; copy core article text or Markdown for predictable pagination.',
        },
        {
          mistake: 'Source markdown headings missing spaces after # (e.g., #Heading)',
          fix: 'Leave one space after hash markers (# Heading) so the parser recognizes heading levels 1-3 cleanly.',
        },
        {
          mistake: 'Code lines look clipped inside narrow margins',
          fix: 'Switch Margin Preset from Wide to Compact or reduce Base Font Size to 10 pt before exporting.',
        },
      ]}
      faqs={[
        {
          question: 'How does PDFQuick safely handle HTML without XSS risks?',
          answer:
            'It parses HTML with a pure-TypeScript block tokenizer without calling innerHTML or dangerouslySetInnerHTML, stripping all script, style, iframe, object, embed, and svg tags completely.',
        },
        {
          question: 'Can I mix English and Arabic text in the same Markdown or HTML document?',
          answer:
            'Yes. Each paragraph, list item, heading, and quote uses automatic directional shaping with embedded Noto Sans and Noto Sans Arabic fonts inside the Web Worker.',
        },
        {
          question: 'Does Text / Markdown to PDF make an image or real selectable text?',
          answer:
            'It exports a vector PDF with embedded fonts, keeping all headings, body copy, lists, and code blocks crisp, selectable, and searchable.',
        },
        {
          question: 'Is my drafted text or private HTML memo sent to any external server?',
          answer:
            'No. Parsing, previewing, font embedding, and PDF serialization happen strictly inside your browser tab and local Web Worker.',
        },
      ]}
    >
      <MarkdownToPdfTool />
    </ToolLayout>
  );
};
