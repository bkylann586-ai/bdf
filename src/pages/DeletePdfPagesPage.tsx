import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { DeletePagesTool } from '../components/tools/DeletePagesTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const DELETE_PAGES_FAQS: FaqSchemaItem[] = [
  {
    question: 'How do I remove blank pages without Acrobat?',
    answer: 'Load the PDF, enter page numbers or ranges (like "1, 4-5"), review the remaining count, and download the pruned copy straight from your browser.',
  },
  {
    question: 'Can I target the cover or last page quickly?',
    answer: 'Yes. One-click buttons select Cover Page, Last Page, or Middle Pages, alongside custom comma-separated ranges.',
  },
  {
    question: 'Can I delete every page in a PDF?',
    answer: 'No. PDFQuick blocks removing all pages because valid PDF documents require at least one remaining sheet.',
  },
  {
    question: 'Does formatting stay unchanged on kept pages?',
    answer: 'Yes. Remaining page nodes copy losslessly into a new catalog, keeping Letter or A4 margins, tables, and text intact.',
  },
  {
    question: 'Are removed pages kept private?',
    answer: 'Yes. Filtering happens in local RAM, and omitted pages never enter the exported file or leave your device.',
  },
];

export const DeletePdfPagesPage: React.FC = () => {
  const tool = getToolById('delete-pdf-pages')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load PDF',
      description: 'Add an unencrypted multi-page PDF to check its page count locally.',
    },
    {
      step: '2',
      title: 'Pick Pages',
      description: 'Enter ranges like 1, 3-5 or use quick-select buttons while watching the remaining count.',
    },
    {
      step: '3',
      title: 'Download Result',
      description: 'Save a fresh PDF containing only the pages you chose to keep.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Fresh Catalog Rebuild',
      content: 'Copies only kept page references so deleted pages are absent from the exported PDF.',
    },
    {
      title: 'Live Range Check',
      content: 'Parses intervals upfront and displays exact removed versus kept counts.',
    },
    {
      title: 'Lossless Output',
      content: 'Vector paths, embedded fonts, and selectable text stay untouched.',
    },
    {
      title: 'Memory & Lock Guard',
      content: 'Validates size limits and flags encrypted PDFs cleanly before running.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Blank Legal Tail Pages',
      description: 'Drop "intentionally left blank" sheets and promo inserts from bank packets.',
    },
    {
      region: 'UK',
      title: 'Internal Board Annexes',
      description: 'Remove sensitive appendices from A4 board packs inside your browser.',
    },
    {
      region: 'Canada',
      title: 'Duplex Scanner Blanks',
      description: 'Clear blank reverse-side pages created by automatic feeders on tax forms.',
    },
    {
      region: 'Australia',
      title: 'Lean Property Packets',
      description: 'Keep only required ID and income pages from long statements.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf (2+ pages).',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB. At least 1 page must remain.',
    privacyGuarantee: 'Excluded pages never enter the output file or travel over the network.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Trying to delete all pages',
      fix: 'Leave at least one page selected before building the new PDF.',
    },
    {
      mistake: 'Need to hide one line on a kept page',
      fix: 'Use Redact PDF instead of deleting the entire sheet.',
    },
    {
      mistake: 'Out-of-range page error',
      fix: 'Match your 1-based numbers to the document total shown above the input.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Secure Redaction',
      shortDescription: 'Permanently flatten redacted pages to images & scrub Metadata/XMP offline.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Drop single pages, cover sheets, or continuous ranges',
      'Preview removed and kept counts before exporting',
      'Preserve lossless text and Letter/A4 dimensions',
    ],
    limitations: [
      'Must keep at least 1 page in the output PDF',
      'Removes whole pages only—not individual lines',
      'Unlock encrypted PDFs first via Unlock PDF',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={DELETE_PAGES_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Delete PDF Pages Free?"
      directAnswer="Load your PDF, enter pages or ranges to remove, check the remaining count, and save a clean copy. Everything runs locally inside browser memory."
      technicalIntro="A fresh PDF catalog is assembled using only the pages you keep:"
    >
      <DeletePagesTool />
    </ToolLayout>
  );
};
