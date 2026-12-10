import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { HeaderFooterPdfTool } from '../components/tools/HeaderFooterPdfTool';
import { getToolById } from '../lib/toolsCatalog';

export const HeaderFooterPdfPage: React.FC = () => {
  const tool = getToolById('header-footer-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Document Locally',
      description: 'Select 1 PDF file in your browser memory without uploading anything to external servers.',
    },
    {
      step: '2',
      title: 'Customize 6 Header & Footer Slots',
      description: 'Fill Left, Center, or Right bands using plain text or dynamic placeholders like {page}, {total}, {date}, and {filename}, while watching the live canvas preview update.',
    },
    {
      step: '3',
      title: 'Stamp Pages Inside Web Worker',
      description: 'Pick font size, edge margin, cover-page skip, and page scope, then download your stamped PDF cleanly.',
    },
  ];

  const useCases = [
    {
      region: 'US' as const,
      title: 'US Legal Exhibits & Discovery Packets',
      description: 'Stamp running case captions, confidentiality labels, and "Page {page} of {total}" footers across multi-page filings.',
    },
    {
      region: 'UK' as const,
      title: 'UK Company Reports & Board Packs',
      description: 'Add document filenames, dates, and distribution headers consistently across A4 board reports while skipping cover sheets.',
    },
    {
      region: 'Canada' as const,
      title: 'Canadian Bilingual Proposals & Contracts',
      description: 'Insert multilingual French/English or Arabic/English header stamps cleanly with embedded Unicode fonts.',
    },
    {
      region: 'Australia' as const,
      title: 'Australian Compliance & Strata Minutes',
      description: 'Stamp meeting dates and running section titles at uniform top or bottom margins across scanned agendas.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Dynamic Placeholder Resolution',
      content: 'Automatically expands {page}, {total}, {date}, and {filename} per page accurately within each page CropBox.',
    },
    {
      title: 'Multilingual & Arabic RTL Typography',
      content: 'Detects non-ASCII text and embeds Noto Sans / Noto Sans Arabic subsets with contextual shaping and BiDi ordering.',
    },
    {
      title: 'Live Pre-Apply Canvas Preview',
      content: 'Preview exact header and footer margin placements interactively before committing edits inside the Web Worker.',
    },
    {
      title: '4× Memory Guard & Instant Worker Cancel',
      content: 'Validates estimated RAM headroom beforehand and lets you terminate the background worker immediately at any moment.',
    },
  ];

  const faqs = [
    {
      question: 'Which dynamic tokens can I put in headers and footers?',
      answer: 'You can insert {page} for the current page number, {total} for the total page count, {date} for today’s date, and {filename} for the document name.',
    },
    {
      question: 'Can I skip the cover page so headers start on Page 2?',
      answer: 'Yes. Check "Skip first cover page" to leave Page 1 untouched while stamping remaining pages.',
    },
    {
      question: 'Does it support Arabic headers and footers properly?',
      answer: 'Yes. PDFQuick embeds Noto Sans Arabic and applies contextual letter shaping and right-to-left reordering automatically.',
    },
    {
      question: 'Are my confidential headers or PDF files uploaded anywhere?',
      answer: 'No. Preview rendering, placeholder expansion, and PDF output generation execute strictly in your local browser memory.',
    },
  ];

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How Do You Add Custom Headers and Footers to a PDF Privately?"
      directAnswer="Open PDFQuick Header & Footer PDF, load your PDF in local memory, enter left, center, or right header and footer text with tokens like {page}, {total}, {date}, and {filename}, check the live canvas preview, and click Add Header & Footer Now."
      howToSteps={howToSteps}
      useCases={useCases}
      specsSummary={{
        supportedInputs: '1 unencrypted .pdf file (A4, US Letter, Legal, mixed sizes).',
        sizeAndMemoryLimit: 'Aligned with 4× browser RAM guard: up to 150–250 MB on desktop (600–1000 MB RAM) and 40–80 MB on mobile (160–320 MB RAM).',
        privacyGuarantee: '100% client-side execution inside an isolated Web Worker; zero uploads.',
      }}
      capabilities={{
        canDo: [
          'Independent Left, Center, and Right text slots for both Header and Footer',
          'Supports {page}, {total}, {date}, and {filename} dynamic tokens with live preview',
          'Full English and Arabic RTL typography with cover-page skip and custom page ranges',
        ],
        limitations: [
          'Encrypted PDFs must be unlocked first via Unlock PDF',
          'Overlays text at fixed page margins without reflowing existing page body text',
        ],
      }}
      technicalIntro="Header & Footer PDF stamps typography inside each page CropBox while keeping underlying document vectors selectable:"
      technicalDetails={technicalDetails}
      troubleshooting={[
        {
          mistake: 'Header or footer overlaps tight body content near page edges',
          fix: 'Decrease Edge Margin to 18 pt or lower Font Size to 9 pt and verify placement in the Live Preview.',
        },
        {
          mistake: 'Header appearing on cover sheet unintentionally',
          fix: 'Enable "Skip first cover page" so Page 1 remains blank.',
        },
        {
          mistake: 'Encrypted document rejected on upload',
          fix: 'Unlock the file first using PDFQuick Unlock PDF locally.',
        },
      ]}
      faqs={faqs}
    >
      <HeaderFooterPdfTool />
    </ToolLayout>
  );
};
