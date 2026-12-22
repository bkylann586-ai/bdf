import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { MarkdownToPdfTool } from '../components/tools/MarkdownToPdfTool';
import { getToolById } from '../lib/toolsCatalog';

export const MarkdownToPdfPage: React.FC = () => {
  const tool = getToolById('markdown-to-pdf')!;

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How Do You Convert Markdown, HTML, or Text to PDF?"
      directAnswer="Paste or open a .md, safe .html, or .txt file, choose US Letter or ISO A4, check the sanitized preview, and click Create PDF. A local Web Worker builds a searchable PDF with Latin and Arabic fonts."
      howToSteps={[
        {
          step: '1',
          title: 'Choose Format & Input',
          description: 'Pick Markdown, Safe HTML, or Plain Text; paste text or open a local file.',
        },
        {
          step: '2',
          title: 'Set Paper & Margins',
          description: 'Choose Letter or A4, margin width, font size, title, and page numbers.',
        },
        {
          step: '3',
          title: 'Export PDF',
          description: 'Generate a selectable multi-page PDF locally in your Web Worker.',
        },
      ]}
      useCases={[
        {
          region: 'Global',
          title: 'READMEs & Study Notes',
          description: 'Turn Markdown specs and changelogs into numbered PDF handouts.',
        },
        {
          region: 'US',
          title: 'US Letter Memos',
          description: 'Format plain text or HTML notes on 8.5 × 11 in pages offline.',
        },
        {
          region: 'UK',
          title: 'ISO A4 Client Docs',
          description: 'Paginate clean HTML checklists on air-gapped networks.',
        },
        {
          region: 'Canada',
          title: 'Bilingual Briefs',
          description: 'Mix Arabic RTL paragraphs and Latin lists using Noto Sans fonts.',
        },
      ]}
      specsSummary={{
        supportedInputs: 'Markdown (.md), Safe Static HTML (.html/.htm), or Plain Text (.txt).',
        sizeAndMemoryLimit: 'Loaded file guard: desktop 150–250 MB; mobile 40–80 MB.',
        privacyGuarantee: 'Local Web Worker layout with zero innerHTML execution or uploads.',
      }}
      capabilities={{
        canDo: [
          'Render headings, bold text, lists, quotes, code blocks, and dividers',
          'Parse a safe HTML subset without running scripts or CSS',
          'Embed Noto Sans and Noto Sans Arabic for selectable output',
        ],
        limitations: [
          'Strips scripts, styles, iframes, and external images for safety',
          'Simplifies complex tables or grids into sequential blocks',
        ],
      }}
      technicalIntro="A pure-TypeScript parser feeds pdf-lib layout inside a background worker:"
      technicalDetails={[
        {
          title: 'Safe AST Parsing',
          content: 'Drops script, style, iframe, svg, and unsafe URLs without innerHTML.',
        },
        {
          title: 'Letter & A4 Pagination',
          content: 'Wraps lines inside Compact, Normal, or Wide margins with optional footers.',
        },
        {
          title: 'Bilingual Fonts',
          content: 'Bundles Noto Sans and Noto Sans Arabic for real selectable text.',
        },
        {
          title: 'Cancellable Worker',
          content: 'Stops immediately on Cancel and works offline once cached.',
        },
      ]}
      troubleshooting={[
        {
          mistake: 'Full webpage CSS and images disappear',
          fix: 'Paste clean article HTML or Markdown rather than full styled pages.',
        },
        {
          mistake: '#Heading does not render as a heading',
          fix: 'Put a space after hash marks (e.g., # Heading).',
        },
        {
          mistake: 'Long code lines clip at the margin',
          fix: 'Switch margins to Compact or lower font size to 10 pt.',
        },
      ]}
      faqs={[
        {
          question: 'How does PDFQuick sanitize HTML safely?',
          answer: 'A custom tokenizer parses allowed tags directly without innerHTML, discarding script, style, iframe, object, embed, and svg nodes.',
        },
        {
          question: 'Can I mix English and Arabic in one PDF?',
          answer: 'Yes. Paragraphs apply automatic directional shaping using embedded Noto Sans and Noto Sans Arabic fonts.',
        },
        {
          question: 'Is the exported PDF selectable text or an image?',
          answer: 'It produces vector text with embedded fonts, keeping headings, lists, and code searchable.',
        },
        {
          question: 'Do drafted notes leave my browser?',
          answer: 'No. Parsing, previewing, and PDF generation run strictly in local memory.',
        },
      ]}
    >
      <MarkdownToPdfTool />
    </ToolLayout>
  );
};
