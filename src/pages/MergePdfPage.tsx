import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { MergePdfTool } from '../components/tools/MergePdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const MERGE_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Is there a limit on how many PDF files I can merge?',
    answer: 'There is no artificial limit imposed by PDFQuick. Practical limits depend on your device memory. Merging 2 to 30 typical business PDFs runs smoothly on modern browsers.',
  },
  {
    question: 'Are my confidential documents uploaded to a remote server?',
    answer: 'No. Unlike traditional PDF services that upload your files to remote cloud buckets, PDFQuick processes every byte locally inside your web browser via client-side JavaScript and local memory buffers.',
  },
  {
    question: 'Will merging reduce the quality of my PDF text or diagrams?',
    answer: 'Not at all. The merge process is lossless; original page objects, vector lines, text layers, and fonts are copied exactly into the merged document.',
  },
  {
    question: 'Can I merge password-protected PDFs?',
    answer: 'Encrypted or password-locked PDFs cannot be read without the unlock password. Please remove any password protection before merging.',
  },
  {
    question: 'Can I reorder documents before merging?',
    answer: 'Yes! Use the up and down arrow controls on each file card to arrange your PDF documents in the exact order you want them merged.',
  },
];

export const MergePdfPage: React.FC = () => {
  const tool = getToolById('merge-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Select PDF Documents',
      description: 'Upload two or more PDF files from your computer or phone. Page count and combined page span calculate automatically.',
    },
    {
      step: '2',
      title: 'Arrange Order & Output Spans',
      description: 'Drag rows, use arrows, or tap Sort A→Z / Reverse Order while checking live output page numbers (e.g. pp. 1–4, 5–8).',
    },
    {
      step: '3',
      title: 'Merge & Download',
      description: 'Click "Merge PDFs Now". Your unified PDF is assembled inside a local Web Worker and ready to download immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Client-Side Stream Merging',
      content: 'PDFQuick uses pdf-lib to copy native page dictionaries and streams directly between document catalogs without server round-trips.',
    },
    {
      title: 'Browser Memory Safeguards',
      content: 'Documents are processed within your browser sandbox. PDFQuick enforces a unified 4× safety limit (up to 150–250 MB on desktop for 600–1000 MB RAM @ 4×; 40–80 MB on mobile for 160–320 MB RAM @ 4×) per combined queue.',
    },
    {
      title: 'Form & Font Preservation',
      content: 'Embedded TrueType/OpenType fonts and vector paths are preserved verbatim, maintaining exact document typography and print fidelity.',
    },
    {
      title: 'Catalog & Cross-Reference Table Synthesis',
      content: 'When combining documents, PDFQuick synthesizes a unified trailer dictionary and recalculates indirect object byte offsets in an updated cross-reference (xref) table to guarantee strict compliance across Adobe Acrobat and mobile PDF readers.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'US Mortgage & SBA Loan Statement Packets',
      description: 'Combine consecutive 60-day checking statements, W-2s, and signed disclosures into a single US Letter underwriting PDF without uploading account numbers.',
    },
    {
      region: 'UK',
      title: 'UK A4 Solicitor & HMRC Submissions',
      description: 'Assemble A4 court bundles, proof of address, and invoices into one chronological PDF ready for UK legal or tax filing.',
    },
    {
      region: 'Canada',
      title: 'IRCC Immigration & CRA Expense Binders',
      description: 'Merge Canadian bank statements, employment letters, and translated certificates before submitting multi-document packets online.',
    },
    {
      region: 'Australia',
      title: 'ATO Tax & Rental Bond Applications',
      description: 'Join certified IDs, payslips, and rental references into one A4 document locally in browser RAM before applying.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: '2 or more unencrypted .pdf files (PDF 1.3–2.0).',
    sizeAndMemoryLimit: 'Unified 4× RAM cap (up to 150–250 MB desktop / 600–1000 MB RAM; 40–80 MB mobile / 160–320 MB RAM) per queue.',
    privacyGuarantee: 'Zero uploads—files never leave your device memory.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Merging an encrypted bank or payslip PDF directly',
      fix: 'Fix: Encrypted PDFs are blocked to prevent broken output. Unlock the authorized PDF locally with Unlock PDF first, then merge.',
    },
    {
      mistake: 'Mistake: Mixing landscape and portrait pages in the wrong sequence',
      fix: 'Fix: Use the file arrow controls to reorder documents before merging, or run Rotate PDF afterward to turn sideways sheets upright.',
    },
    {
      mistake: 'Mistake: Exceeding portal file-size limits after joining many scanned PDFs',
      fix: 'Fix: Open Compress PDF immediately after downloading the merged binder to shrink embedded scanner images cleanly.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'split-pdf',
      name: 'Split or Extract PDF Pages',
      shortDescription: 'Separate selected page ranges or turn each page into its own PDF before assembling a new document.',
      path: '/split-pdf',
      iconName: 'Scissors',
    },
    {
      id: 'add-page-numbers',
      name: 'Add PDF Page Numbers',
      shortDescription: 'Number the merged document with a header or footer after combining your files.',
      path: '/add-page-numbers',
      iconName: 'Hash',
    },
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Permanently black out account numbers and scrub Metadata/XMP offline.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
    {
      id: 'financial-pdf-form-filler',
      name: 'Financial PDF Form Filler',
      shortDescription: 'Export US Letter or A4 financial helper worksheets to merge with statements.',
      path: '/banking/financial-pdf-form-filler',
      iconName: 'FormFiller',
    },
  ];

  const capabilities = {
    canDo: [
      'Combine 2 or more unlocked PDF documents losslessly in custom reading order',
      'Reorder queued files via accessible arrow buttons before building the merged PDF',
      'Preserve embedded vector fonts, hyperlinks, US Letter (8.5 × 11 in) & ISO A4 dimensions',
    ],
    limitations: [
      'Enforces a unified 4× cumulative queue limit (up to 150–250 MB desktop; 40–80 MB mobile) to keep tab RAM responsive',
      'Password-protected PDFs must be decrypted locally in Unlock PDF before merging',
      'Merges documents at the file-sequence level rather than re-editing text inside pages',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={MERGE_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Merge PDF Files Online Without Uploading Them?"
      directAnswer="To combine multiple PDFs privately, select two or more files in PDFQuick Merge PDF, arrange their order with the arrow buttons, and click Merge PDFs Now. PDFQuick copies page dictionaries directly inside your browser memory using pdf-lib with zero server uploads, preserving original US Letter, Legal, and ISO A4 text quality."
      technicalIntro="PDFQuick merges PDF files by copying low-level indirect object streams and unifying separate page catalog trees into a single structured document directly in browser RAM:"
    >
      <MergePdfTool />
    </ToolLayout>
  );
};
