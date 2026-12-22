import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { SignPdfTool } from '../components/tools/SignPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const SIGN_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Are contracts or signature images uploaded anywhere?',
    answer:
      'No. Drawing, font rendering, page placement, and pdf-lib embedding all stay inside your browser Web Worker and RAM.',
  },
  {
    question: 'How can I create my signature?',
    answer:
      'Draw on the canvas pad, type your name in Serif, Script, or Sans ink, or upload a PNG, JPG, or WebP signature.',
  },
  {
    question: 'Can I sign only specific pages?',
    answer:
      'Yes. Browse to any page, click or drag to place and resize your mark, and embed only where placed.',
  },
  {
    question: 'Is this a cryptographic PKCS#12 certificate?',
    answer:
      'No. Sign PDF embeds a crisp visual signature graphic suited for everyday leases, NDAs, and invoices without CA timestamp certificates.',
  },
  {
    question: 'Do landscape or rotated pages align properly?',
    answer:
      'Yes. The worker reads CropBox geometry and /Rotate flags (0°–270°) so signatures render upright.',
  },
];

export const SignPdfPage: React.FC = () => {
  const tool = getToolById('sign-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Your PDF',
      description: 'Open any unencrypted PDF or test with the 2-page sample agreement.',
    },
    {
      step: '2',
      title: 'Create Signature',
      description: 'Draw on the pad, type your name, or upload a PNG/JPG/WebP stamp.',
    },
    {
      step: '3',
      title: 'Place & Save',
      description: 'Navigate to the right page, drag and resize, then export locally.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Worker PDF Embedding',
      content: 'Embeds signatures in pdfProcessing.worker.ts with instant Cancel termination.',
    },
    {
      title: 'Rotation-Aware Math',
      content: 'Maps canvas points accurately onto CropBox coordinates across 0°–270° rotations.',
    },
    {
      title: 'Auto-Cropped PNGs',
      content: 'Drawn and typed strokes trim tightly with transparent backgrounds.',
    },
    {
      title: 'RAM Buffer Cleanup',
      content: 'Validates payload memory up front and frees preview canvases after rendering.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Leases, NDAs & W-9s',
      description: 'Sign US Letter agreements without sending SSNs to third-party portals.',
    },
    {
      region: 'UK',
      title: 'Tenancy & Consulting',
      description: 'Initial or sign specific A4 clauses offline with transparent stamps.',
    },
    {
      region: 'Canada',
      title: 'Permits & Quotes',
      description: 'Drop scanned stamps or touchscreen ink directly in browser RAM.',
    },
    {
      region: 'Australia',
      title: 'Invoices & Bond Forms',
      description: 'Align signatures cleanly on portrait or landscape sheets in seconds.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Unencrypted .pdf plus drawn, typed, or PNG/JPG/WebP stamp.',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB, processed in a background worker.',
    privacyGuarantee: 'Signatures and agreements stay on your device from load to download.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Save stays disabled',
      fix: 'Click or drag onto the target page preview so a placement chip appears first.',
    },
    {
      mistake: 'Signature landed on Page 1',
      fix: 'Use Next Page before clicking the signature line on later sheets.',
    },
    {
      mistake: 'Need to lock the signed file',
      fix: 'Open Protect PDF afterward to add an AES-256 open password.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'protect-pdf',
      name: 'Protect PDF',
      shortDescription: 'Lock finalized signed contracts with an AES-256 password offline.',
      path: '/protect-pdf',
      iconName: 'Lock',
    },
  ];

  const capabilities = {
    canDo: [
      'Draw, type, or upload transparent signature images',
      'Drag, resize, and place marks on chosen pages',
      'Preserve CropBox and page rotation alignment',
    ],
    limitations: [
      'Visual signatures only—no third-party PKCS#12 certificates',
      'Decrypt locked PDFs first with Unlock PDF',
      'Limited by device RAM caps',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={SIGN_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Sign a PDF Without Uploading It?"
      directAnswer="Load your PDF, create a signature by drawing, typing, or uploading an image, place it on the right page, and save locally via a Web Worker."
      technicalIntro="PDF.js previews pair with pdf-lib embedding in a background worker:"
    >
      <SignPdfTool />
    </ToolLayout>
  );
};
