import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { SplitPdfTool } from '../components/tools/SplitPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const SPLIT_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'How do I extract only page 1 and page 4?',
    answer: 'Select "Custom Page Range" and enter "1, 4" in the range input field. PDFQuick will assemble a new 2-page document with just those pages.',
  },
  {
    question: 'How does splitting every page work?',
    answer: 'Choosing "Separate Every Page" turns each page into an independent 1-page PDF document. All files are bundled into a convenient .zip archive.',
  },
  {
    question: 'Do hyperlinks and bookmarks stay intact?',
    answer: 'Hyperlinks to external websites stay functional. Internal bookmarks referencing pages that were excluded will be safely cleaned up.',
  },
  {
    question: 'Is my data secure when splitting sensitive contracts?',
    answer: 'Yes. Files never leave your browser sandbox. No server logs, no cloud storage, and no tracking scripts access your document.',
  },
  {
    question: 'Can I split large multi-page PDF documents?',
    answer: 'Yes! PDFQuick handles multi-page documents directly within your browser memory without file upload limits, server timeouts, or subscription paywalls.',
  },
];

export const SplitPdfPage: React.FC = () => {
  const tool = getToolById('split-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Upload Document',
      description: 'Select the PDF document you want to split or extract pages from. Total page count is calculated immediately.',
    },
    {
      step: '2',
      title: 'Pick Split Mode & Preview Count',
      description: 'Choose Custom Page Range (or tap Odd Pages, Even Pages, Cover Only, or Inspect thumbnails), Separate Every Page, or Equal Groups.',
    },
    {
      step: '3',
      title: 'Download Result',
      description: 'Verify the live output page summary, then download the extracted PDF or organized ZIP archive instantly.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Page Tree Parsing',
      content: 'PDFQuick parses the document Page Tree (Pages dictionary) inside a Web Worker, slicing out requested page nodes into clean independent PDFs.',
    },
    {
      title: 'In-Browser ZIP Packaging',
      content: 'When generating multiple separated files, a browser-side deflate compression engine (JSZip) packages files directly into a single .zip download.',
    },
    {
      title: 'Live Range Validation & Quick Filters',
      content: 'Supports single pages ("1, 3, 5"), closed intervals ("2-6"), Odd/Even quick selectors, and live page count previews before splitting.',
    },
    {
      title: 'Resource Isolation',
      content: 'Extracted files retain only the font and image resources associated with the chosen pages, minimizing output footprint.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Extract Single Pages from 1099 & Tax Packets',
      description: 'Pull specific schedule pages or signature sheets out of consolidated year-end brokerage PDFs before sharing with an accountant.',
    },
    {
      region: 'UK',
      title: 'Separate Multi-Invoice PDFs for HMRC Bookkeeping',
      description: 'Split combined monthly supplier statements into individual A4 invoice PDFs bundled in one clean ZIP download.',
    },
    {
      region: 'Canada',
      title: 'Isolate Single Lease or Employer Proof Pages',
      description: 'Extract just the employment verification or rent receipt page from a multi-page contract without exposing unrelated clauses.',
    },
    {
      region: 'Australia',
      title: 'Divide Long Tender & Visa Evidence Bundles',
      description: 'Split oversized government or corporate PDFs into balanced chunks when portals cap pages or attachment sizes.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf document (multi-page).',
    sizeAndMemoryLimit: '4× RAM cap (150–250 MB desktop; 40–80 MB mobile); ZIP via JSZip.',
    privacyGuarantee: 'Local browser RAM only with zero remote storage.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Entering page numbers outside the total document page count',
      fix: 'Fix: Check the detected page count badge after loading your PDF and ensure ranges like "2-5" do not exceed the last page.',
    },
    {
      mistake: 'Mistake: Splitting an annual PDF and accidentally keeping sensitive pages in the output',
      fix: 'Fix: Use Custom Page Range (e.g. "1, 4-6") for targeted extraction, or pair with Redact Sensitive PDF Info to scrub remaining pages.',
    },
    {
      mistake: 'Mistake: Expecting individual browser download popups when splitting 20+ pages',
      fix: 'Fix: Separate Every Page automatically packs all single-page PDFs into one tidy .zip archive so browsers do not block multiple downloads.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'merge-pdf',
      name: 'Merge PDF Files',
      shortDescription: 'Combine the selected pages or separate PDFs into one ordered document.',
      path: '/merge-pdf',
      iconName: 'Layers',
    },
    {
      id: 'add-page-numbers',
      name: 'Add PDF Page Numbers',
      shortDescription: 'Apply page numbers to the extracted document or each prepared PDF packet.',
      path: '/add-page-numbers',
      iconName: 'Hash',
    },
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Black out sensitive details permanently and scrub Metadata/XMP.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Extract single pages or ranges (e.g. "1-3, 5") into one PDF',
      'Split every page into standalone PDFs inside one ZIP archive',
      'Divide long files into equal chunks (every 2, 5, or N pages)',
    ],
    limitations: [
      'One unencrypted PDF per run (150–250 MB desktop; 40–80 MB mobile)',
      'Out-of-range page numbers beyond total length are blocked',
      'Bookmarks targeting excluded pages are removed on export',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={SPLIT_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Split a PDF or Extract Specific Pages Free?"
      directAnswer="Load an unencrypted PDF (within your 4× RAM cap), pick Custom Page Range (such as 1-3, 5), Equal Groups, or Every Page to ZIP, and download immediately. Page slicing runs locally in browser RAM with zero uploads."
      technicalIntro="Splitting traverses the page tree, copies requested page dictionaries, and builds standalone PDFs in memory:"
    >
      <SplitPdfTool />
    </ToolLayout>
  );
};
