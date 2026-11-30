import React, { useEffect } from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { DeletePagesTool } from '../components/tools/DeletePagesTool';
import { getToolById } from '../lib/toolsCatalog';
import { injectFaqSchema, FaqSchemaItem } from '../lib/faqSchema';

const DELETE_PAGES_FAQS: FaqSchemaItem[] = [
  {
    question: 'How do I remove blank or unwanted pages from a PDF without Adobe Acrobat?',
    answer: 'Upload your PDF into the Delete PDF Pages tool, enter the page numbers or ranges you want removed (for example "1, 4-5"), check the live remaining-page preview, and download your clean pruned PDF directly in your browser.',
  },
  {
    question: 'Can I delete a cover page, trailing signature blank, or specific middle range?',
    answer: 'Yes. Quick-select buttons let you target the Cover Page (1), the Last Page, or Middle Pages in one click, or type any comma-separated combination such as "2, 7, 10-12".',
  },
  {
    question: 'What happens if I try to delete every page in the document?',
    answer: 'PDFQuick validates your selection against the total page count and prevents removing 100% of pages, because every valid PDF must retain at least 1 page.',
  },
  {
    question: 'Does removing pages keep formatting intact on US Letter and UK A4 filings?',
    answer: 'Yes. Only the excluded pages are omitted when copying kept page nodes into a fresh PDF catalog, so margins, tables, form fields, and text clarity on remaining pages stay identical to the original.',
  },
  {
    question: 'Is it safe to strip confidential salary or client exhibit pages here?',
    answer: 'Yes. Deleted pages are omitted inside local RAM on your device and never touch any external server. Neither the original PDF nor the removed pages are ever uploaded or logged.',
  },
];

export const DeletePdfPagesPage: React.FC = () => {
  const tool = getToolById('delete-pdf-pages')!;

  useEffect(() => {
    return injectFaqSchema(DELETE_PAGES_FAQS, { toolId: tool.id });
  }, [tool.id]);

  const howToSteps = [
    {
      step: '1',
      title: 'Load Your PDF File',
      description: 'Drop any multi-page PDF document (up to 250 MB) to inspect its total page count inside browser memory.',
    },
    {
      step: '2',
      title: 'Specify Pages to Delete',
      description: 'Type page numbers or ranges (like 1, 3-5) or click quick-select buttons while previewing how many pages remain.',
    },
    {
      step: '3',
      title: 'Save Clean PDF',
      description: 'Generate and download a fresh PDF containing only the kept pages without blank sheets or extra appendices.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Clean Page Catalog Rebuild',
      content: 'Copies only the kept page references into a clean PDFDocument catalog so removed pages do not stay hidden inside the file.',
    },
    {
      title: 'Real-Time Remaining Preview',
      content: 'Parses range intervals before processing so you can verify the exact removed and remaining page counts upfront.',
    },
    {
      title: 'Lossless Font & Vector Retention',
      content: 'Retains original vector paths, searchable text layers, and embedded images on all kept pages.',
    },
    {
      title: '250 MB Safety Ceiling',
      content: 'Enforces browser memory guardrails cleanly and rejects password-locked PDFs with clear unlocking instructions.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Strip Blank & Legal Disclosure Tail Pages',
      description: 'Remove recurring "This page intentionally left blank" separators and promotional inserts from US bank or loan PDFs.',
    },
    {
      region: 'UK',
      title: 'Trim Confidential HR or Board Pack Appendices',
      description: 'Drop salary or internal annex pages from UK A4 board packs cleanly inside your browser before external circulation.',
    },
    {
      region: 'Canada',
      title: 'Clean Double-Sided Duplex Scanner Outputs',
      description: 'Eliminate every blank reverse-side sheet produced by automatic document feeders on tax slips and leases.',
    },
    {
      region: 'Australia',
      title: 'Prepare Lean Property & Application PDFs',
      description: 'Keep only essential identification and income pages from long multi-section statements without losing vector clarity.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf document (2+ pages).',
    sizeAndMemoryLimit: 'Up to 250 MB; at least 1 page must remain in the final PDF.',
    privacyGuarantee: 'Omitted pages are never copied into the output catalog or sent online.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Attempting to delete all pages in the file',
      fix: 'Fix: A PDF requires at least 1 remaining page. Check the live Remaining Pages indicator before saving.',
    },
    {
      mistake: 'Mistake: Deleting a page only removes whole sheets—not a single sensitive line on a kept page',
      fix: 'Fix: To black out an account number or SSN while keeping the rest of that page, use Redact Sensitive PDF Info.',
    },
    {
      mistake: 'Mistake: Getting an out-of-range validation error',
      fix: 'Fix: Verify the 1-based page numbers match the document page count displayed above the range field.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Destructively black out text regions on kept pages & scrub Metadata/XMP.',
      path: '/banking/financial-document-privacy',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Omit individual pages, cover sheets, or continuous ranges cleanly into a fresh PDF catalog',
      'Preview exact removed and remaining page counts before building the output PDF',
      'Preserve lossless text, embedded vector graphics, and US Letter / A4 geometry on kept pages',
    ],
    limitations: [
      'At least 1 page must remain in the final PDF (100% deletion is blocked)',
      'Deletes whole pages only—use Financial Document Privacy Redaction to black out text on a kept page',
      'Encrypted PDFs must be decrypted locally in Unlock PDF before removing pages',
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
      directAnswerHeading="How Do You Delete Pages from a PDF Free Without Acrobat?"
      directAnswer="Load your PDF into PDFQuick Delete PDF Pages, enter the page numbers or ranges you want removed (such as 1, 4-5) or click Cover/Last Page presets, verify the remaining page count, and export immediately. Omitted pages stay strictly off servers and are excluded from the new PDF catalog."
      technicalIntro="PDFQuick removes unwanted, blank, or sensitive pages by constructing a new pruned document catalog containing only the pages you choose to keep:"
    >
      <DeletePagesTool />
    </ToolLayout>
  );
};
