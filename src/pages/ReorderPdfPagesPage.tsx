import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
} from '../components/ToolLayout';
import { ReorderPagesTool } from '../components/tools/ReorderPagesTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const REORDER_PAGES_FAQS: FaqSchemaItem[] = [
  {
    question: 'How can I fix backward or out-of-order pages after scanning a stack of paper?',
    answer: 'Load your scanned PDF into Reorder PDF Pages, click "Reverse Order" if your scanner fed the stack backward from bottom to top, or use the Up and Down buttons on individual pages to arrange the exact reading sequence.',
  },
  {
    question: 'Can I also drop an extra page while reordering my PDF?',
    answer: 'Yes. Each page row includes Move Up, Move Down, and Remove buttons so you can simultaneously arrange exhibit order and omit stray divider pages (as long as at least 1 page remains).',
  },
  {
    question: 'Is page reordering accessible via keyboard without mouse drag-and-drop?',
    answer: 'Yes. Every Up, Down, Reverse, Reset, and Remove control is a standard focusable button with clear aria-labels, making sequence editing effortless with keyboard Tab/Enter navigation or trackpads.',
  },
  {
    question: 'Does rearranging pages alter text quality or break fillable PDF content?',
    answer: 'No. PDFQuick copies existing page objects directly into a new page tree order using lossless in-browser processing, preserving resolution, typography, and embedded scans.',
  },
  {
    question: 'Can I reorder confidential pitch decks or court bundles safely here?',
    answer: 'Yes. Your file stays exclusively inside your browser tab memory. Nothing is uploaded, cached remotely, or shared with third parties.',
  },
];

export const ReorderPdfPagesPage: React.FC = () => {
  const tool = getToolById('reorder-pdf-pages')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Select Multi-Page PDF',
      description: 'Upload or drop your PDF document (within your unified 4× device RAM cap—up to 150–250 MB desktop; 40–80 MB mobile) to list every page sequentially in your browser.',
    },
    {
      step: '2',
      title: 'Move, Reverse, or Trim',
      description: 'Use the Up and Down arrow buttons to swap page positions, click Reverse Order for backward scans, or Reset anytime.',
    },
    {
      step: '3',
      title: 'Export Reordered PDF',
      description: 'Click Save Reordered PDF to rebuild the PDF document catalog in your chosen sequence.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Direct Index Remapping',
      content: 'Copies page dictionaries using an exact 1-based sequence map into a clean PDFDocument output structure.',
    },
    {
      title: 'One-Click Duplex Reversal',
      content: 'Instantly flips back-to-front office scanner batches into chronological page order without manual swapping.',
    },
    {
      title: 'Keyboard-Friendly Controls',
      content: 'Built with accessible Move Up, Move Down, and Remove buttons that work reliably on desktop, laptop trackpads, and touch screens.',
    },
    {
      title: 'Zero Raster Degradation',
      content: 'Reordering performs pure structural copying—no Canvas re-rendering or JPEG re-compression occurs.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Fix Back-to-Front US Legal & Tax Scans',
      description: 'Click Reverse Order once to turn backwards automatic-feeder batches chronologically before submitting CPA workpapers or court filings.',
    },
    {
      region: 'UK',
      title: 'Arrange UK A4 Contract Clauses & Schedules',
      description: 'Move misplaced appendix or signature pages into exact numbered sequence without re-exporting from desktop software.',
    },
    {
      region: 'Canada',
      title: 'Sort Bilingual French/English Application Packets',
      description: 'Place cover summaries upfront and reorder supporting reference pages cleanly inside browser RAM.',
    },
    {
      region: 'Australia',
      title: 'Organize Multi-Page Property & Audit Reports',
      description: 'Swap individual sheets using keyboard-friendly Up/Down controls and drop spare divider pages simultaneously.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf document.',
    sizeAndMemoryLimit: 'Unified 4× RAM cap (up to 150–250 MB desktop; 40–80 MB mobile / 160–320 MB RAM); lossless copyPages remapping.',
    privacyGuarantee: '100% browser RAM—no server upload or temporary cloud cache.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Manually dragging 30 backward-scanned pages one by one',
      fix: 'Fix: Click the one-click "Reverse Order" button to flip the entire document back-to-front instantly.',
    },
    {
      mistake: 'Mistake: Losing track after moving several pages around',
      fix: 'Fix: Click Reset anytime to restore the original loaded sequence without re-uploading your file.',
    },
    {
      mistake: 'Mistake: Trying to combine pages from two separate PDF files here',
      fix: 'Fix: Use Merge PDF first to combine files together, then adjust individual page positions if needed.',
    },
  ];

  const capabilities = {
    canDo: [
      'Move individual pages up or down or reverse an entire backward-scanned PDF in one click',
      'Remove stray blank sheets inline while rearranging your reading order',
      'Use full keyboard-accessible buttons with lossless page copying and zero raster degradation',
    ],
    limitations: [
      'Operates on one unencrypted PDF at a time (use Merge PDF first to combine multiple files)',
      'Requires at least 1 kept page before saving the reordered PDF',
      'File size enforces unified 4× device caps (up to 150–250 MB desktop; 40–80 MB mobile) to keep mobile and desktop tabs responsive',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={REORDER_PAGES_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      directAnswerHeading="How Do You Rearrange or Reverse PDF Page Order Online?"
      directAnswer="Open PDFQuick Reorder PDF Pages, upload a multi-page PDF, click Reverse Order to flip backward duplex scans or use Up and Down buttons on individual rows, and click Save Reordered PDF. Pages remap losslessly inside browser RAM without re-rendering fonts or images."
      technicalIntro="PDFQuick reorganizes PDF page order by remapping page references inside memory without altering underlying vector graphics or scanned imagery:"
    >
      <ReorderPagesTool />
    </ToolLayout>
  );
};
