import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { ExtractPagesTool } from '../components/tools/ExtractPagesTool';
import { getToolById } from '../lib/toolsCatalog';

export const ExtractPdfPagesPage: React.FC = () => {
  const tool = getToolById('extract-pdf-pages')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Upload PDF in Browser Memory',
      description: 'Drop 1 PDF document onto the workspace. Page thumbnails render locally without uploading your file to any server.',
    },
    {
      step: '2',
      title: 'Click Pages or Type Ranges',
      description: 'Click page cards directly in the preview grid, apply Odd/Even quick presets, or enter exact ranges like 1, 3-6.',
    },
    {
      step: '3',
      title: 'Export Single PDF or ZIP Archive',
      description: 'Choose whether to save all picked pages inside 1 combined PDF or as individual per-page PDFs inside a downloadable ZIP.',
    },
  ];

  const useCases = [
    {
      region: 'US' as const,
      title: 'US Tax Schedules & Exhibit Pulls',
      description: 'Pull signature sheets, Form 1099 summaries, or specific court exhibits out of multi-page US Letter packets locally.',
    },
    {
      region: 'UK' as const,
      title: 'UK Solicitors & Compliance Folders',
      description: 'Extract relevant A4 clauses or identity verification pages from client bundles without exposing PII to cloud converters.',
    },
    {
      region: 'Canada' as const,
      title: 'Canadian Lease & Banking Sections',
      description: 'Save selected pages from long bilingual agreements or monthly bank statement compilations as standalone files.',
    },
    {
      region: 'Australia' as const,
      title: 'Australian Strata & BAS Packets',
      description: 'Separate individual quarterly receipts or building inspection appendices cleanly for sharing or archival.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Lossless Vector & Text Copy',
      content: 'Extracted pages are cloned directly with pdf-lib copyPages(), keeping native fonts, searchable text, and vector artwork intact.',
    },
    {
      title: 'Visual Grid + Range Synchronization',
      content: 'Clicking any page thumbnail automatically updates the range box cleanly, and typing ranges highlights the matching thumbnails.',
    },
    {
      title: 'Two Export Modes Inside Web Worker',
      content: 'Generate one clean combined PDF or package every extracted page into separate numbered PDFs inside a compressed JSZip archive.',
    },
    {
      title: '4× Memory Guard & Instant Cancel',
      content: 'Enforces adaptive device RAM limits (4× file estimate) and terminates the isolated Web Worker immediately when cancelled.',
    },
  ];

  const faqs = [
    {
      question: 'How is Extract PDF Pages different from Split PDF?',
      answer: 'Extract PDF Pages gives you a visual thumbnail grid where you can click individual non-adjacent pages and switch cleanly between one combined PDF or separate ZIP files, while Split PDF focuses on bulk chunking and multi-range splitting.',
    },
    {
      question: 'Can I extract non-consecutive pages into a single PDF?',
      answer: 'Yes. Click any combination of pages (such as pages 1, 4, and 7) or type "1, 4, 7" and keep Single PDF selected to combine only those pages cleanly.',
    },
    {
      question: 'Does extracting pages reduce quality or flatten text?',
      answer: 'No. PDFQuick copies underlying PDF page objects without rasterizing them, so text stays selectable, searchable, and sharp.',
    },
    {
      question: 'Does this modify or upload my original PDF document?',
      answer: 'No. Your source PDF stays read-only inside local browser RAM and never crosses the network.',
    },
  ];

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How Do You Extract Specific Pages from a PDF Without Uploading It?"
      directAnswer="Open PDFQuick Extract PDF Pages, load your PDF in local browser memory, click page thumbnails or type page intervals such as 2, 5-8, pick Single PDF or Separate PDFs (ZIP), and click Extract Pages Now. Your Web Worker copies those exact pages losslessly without uploading the document."
      howToSteps={howToSteps}
      useCases={useCases}
      specsSummary={{
        supportedInputs: '1 unencrypted .pdf file (US Letter, ISO A4, Legal, or mixed sizes).',
        sizeAndMemoryLimit: 'Aligned with 4× browser RAM guard: up to 150–250 MB on desktop (600–1000 MB RAM) and 40–80 MB on mobile (160–320 MB RAM).',
        privacyGuarantee: '100% client-side execution inside an isolated Web Worker; zero uploads.',
      }}
      capabilities={{
        canDo: [
          'Interactive PDF.js thumbnail grid to select or deselect pages with one click',
          'Export selected pages combined into 1 PDF or as separate individual PDFs inside a ZIP archive',
          'Supports quick presets (Cover Page, Odd Pages, Even Pages, All Pages) and instant worker cancel',
        ],
        limitations: [
          'Encrypted open-locked PDFs must be unlocked first via Unlock PDF',
          'Processes one source PDF document per extraction session',
        ],
      }}
      technicalIntro="Extract PDF Pages pairs visual PDF.js page previews with lossless pdf-lib copying inside a cancellable Web Worker:"
      technicalDetails={technicalDetails}
      troubleshooting={[
        {
          mistake: 'Selection range exceeds document page count',
          fix: 'Verify the total page count shown under your file name or simply click the thumbnails you want to include.',
        },
        {
          mistake: 'Trying to extract from a password-protected PDF',
          fix: 'Remove the document open password first using the local Unlock PDF tool before extracting pages.',
        },
        {
          mistake: 'Wanting each page as its own separate PDF file',
          fix: 'Toggle Output Format to "Separate PDFs (ZIP)" before clicking Extract Pages Now.',
        },
      ]}
      faqs={faqs}
    >
      <ExtractPagesTool />
    </ToolLayout>
  );
};
