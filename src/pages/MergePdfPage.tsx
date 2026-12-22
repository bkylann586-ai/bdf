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
    answer: 'PDFQuick imposes no artificial file count cap; practical limits depend on device memory. Combining 2 to 30 typical business PDFs runs smoothly.',
  },
  {
    question: 'Are my confidential documents uploaded to a remote server?',
    answer: 'No. Every byte stays in your browser memory via client-side JavaScript—nothing is sent to cloud storage.',
  },
  {
    question: 'Will merging reduce the quality of my PDF text or diagrams?',
    answer: 'No. Page objects, vector lines, text layers, and embedded fonts copy verbatim into the combined document.',
  },
  {
    question: 'Can I merge password-protected PDFs?',
    answer: 'Encrypted PDFs cannot be read without their password. Unlock them first before combining.',
  },
  {
    question: 'Can I reorder documents before merging?',
    answer: 'Yes. Drag rows or use the arrow buttons on each card to set the exact output order.',
  },
];

export const MergePdfPage: React.FC = () => {
  const tool = getToolById('merge-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Select PDF Documents',
      description: 'Add two or more PDFs from your device. Page counts calculate automatically.',
    },
    {
      step: '2',
      title: 'Arrange Order & Output Spans',
      description: 'Drag rows, use arrows, or Sort A→Z / Reverse while checking live page spans (e.g. pp. 1–4, 5–8).',
    },
    {
      step: '3',
      title: 'Merge & Download',
      description: 'Click "Merge PDFs Now". Your combined PDF builds in a local Web Worker for immediate download.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Client-Side Stream Merging',
      content: 'pdf-lib copies native page dictionaries directly between catalogs with no server round-trips.',
    },
    {
      title: 'Browser Memory Safeguards',
      content: 'A 4× RAM cap keeps tabs stable: up to 150–250 MB on desktop (600–1000 MB RAM) and 40–80 MB on mobile.',
    },
    {
      title: 'Form & Font Preservation',
      content: 'Embedded TrueType/OpenType fonts and vector paths copy intact, preserving typography and print fidelity.',
    },
    {
      title: 'Catalog & Cross-Reference Synthesis',
      content: 'Rebuilds a unified trailer and recalculates indirect object offsets in an updated xref table for Acrobat and mobile readers.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'US Mortgage & SBA Loan Packets',
      description: 'Join 60-day checking statements, W-2s, and disclosures into one US Letter underwriting PDF without uploading account numbers.',
    },
    {
      region: 'UK',
      title: 'UK A4 Solicitor & HMRC Bundles',
      description: 'Assemble A4 court bundles, proof of address, and invoices into one chronological legal or tax PDF.',
    },
    {
      region: 'Canada',
      title: 'IRCC & CRA Document Binders',
      description: 'Combine Canadian bank statements, employment letters, and translated certificates before online portal submission.',
    },
    {
      region: 'Australia',
      title: 'ATO Tax & Rental Bond Packets',
      description: 'Join certified IDs, payslips, and rental references into one A4 file directly in browser RAM.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: '2+ unencrypted .pdf files (PDF 1.3–2.0).',
    sizeAndMemoryLimit: '4× RAM queue cap: up to 150–250 MB desktop; 40–80 MB mobile.',
    privacyGuarantee: 'Zero uploads—bytes remain in local device memory.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Merging an encrypted bank PDF directly',
      fix: 'Encrypted files are blocked. Decrypt authorized copies in Unlock PDF first, then merge.',
    },
    {
      mistake: 'Landscape and portrait pages out of sequence',
      fix: 'Reorder with arrow controls beforehand, or rotate sideways sheets in Rotate PDF afterward.',
    },
    {
      mistake: 'Combined scan exceeds portal size limits',
      fix: 'Run the merged binder through Compress PDF to shrink embedded images.',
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
      'Combine 2+ unlocked PDFs losslessly in custom order',
      'Reorder queued files with drag, arrows, Sort A→Z, or Reverse',
      'Preserve vector fonts, hyperlinks, US Letter, and ISO A4 sizing',
    ],
    limitations: [
      'Cumulative 4× RAM cap (150–250 MB desktop; 40–80 MB mobile) per queue',
      'Encrypted PDFs must be unlocked locally first',
      'Joins whole files rather than editing text inside pages',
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
      directAnswer="Select two or more PDFs, arrange their order, and click Merge PDFs Now. PDFQuick joins page dictionaries locally using pdf-lib with zero uploads, keeping US Letter, Legal, and ISO A4 quality intact."
      technicalIntro="Merging copies indirect object streams and unifies page catalog trees inside browser RAM:"
    >
      <MergePdfTool />
    </ToolLayout>
  );
};
