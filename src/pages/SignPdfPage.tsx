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
    question: 'Does PDFQuick upload my contracts or handwritten signatures to any server?',
    answer:
      'No. Signature drawing, typed font rendering, uploaded stamp normalization, interactive page placement, and final PDF embedding all run inside your browser Web Worker and RAM with zero server uploads.',
  },
  {
    question: 'Which ways can I create a signature in Sign PDF?',
    answer:
      'You can draw smoothly on the interactive HTML5 canvas pad with your mouse, trackpad, or touchscreen; type your name in Serif, Script, or Sans ink styles; or upload a transparent PNG, JPG, or WebP signature image.',
  },
  {
    question: 'Can I drag, resize, and place my signature on specific pages?',
    answer:
      'Yes. Switch to any page using Previous/Next page controls, click or drag directly on the page preview canvas to position your signature, resize from the corner handle, and embed only on the pages you marked.',
  },
  {
    question: 'What is the difference between visual PDF signing and cryptographic digital certificates?',
    answer:
      'Sign PDF embeds a crisp visual signature image directly onto the PDF pages you select (ideal for leases, NDA acceptances, invoices, and everyday forms). It does not issue PKCS#12 cryptographic authority certificates.',
  },
  {
    question: 'Does Sign PDF support rotated or landscape PDF pages cleanly?',
    answer:
      'Yes. The Web Worker reads each page CropBox geometry and /Rotate flag (0°, 90°, 180°, or 270°) so placed signatures appear upright and properly aligned on US Letter, Legal, and ISO A4 pages.',
  },
];

export const SignPdfPage: React.FC = () => {
  const tool = getToolById('sign-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Your PDF Document',
      description:
        'Select or drop any unencrypted PDF (within your unified 4× device RAM cap—up to 150–250 MB desktop; 40–80 MB mobile) or open the 2-page sample agreement.',
    },
    {
      step: '2',
      title: 'Draw, Type, or Upload Signature',
      description:
        'Create your signature on the Draw canvas pad, type your name in clean ink typography, or upload an existing PNG signature image.',
    },
    {
      step: '3',
      title: 'Place on Pages & Save Locally',
      description:
        'Browse to the signature page, click or drag to position and resize your signature, and save inside an offline Web Worker.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Dedicated Web Worker PDF Embedding',
      content:
        'Runs pdf-lib signature embedding inside pdfProcessing.worker.ts so heavy multi-page contracts never freeze the browser tab, with instant Cancel termination.',
    },
    {
      title: 'CropBox & Rotation-Aware Coordinates',
      content:
        'Translates normalized preview canvas coordinates accurately across CropBox origins and page /Rotate angles (0°, 90°, 180°, 270°) so signatures stay upright.',
    },
    {
      title: 'Auto-Cropped Transparent PNG Capture',
      content:
        'Hand-drawn canvas strokes and typed signatures are cropped tightly to ink bounding boxes with clean transparency for crisp document placement.',
    },
    {
      title: 'Unified 4× Browser Memory Guard',
      content:
        'Validates payload size against device memory tiers before spawning signing workers and frees rendered PDF.js canvas buffers after preview.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Sign US Rental Leases, NDAs & W-9 Contracts',
      description: 'Place handwritten or typed signatures onto US Letter closing sheets and tax forms without exposing confidential SSNs to cloud signing portals.',
    },
    {
      region: 'UK',
      title: 'Initial & Sign UK Tenancy & Consultancy Agreements',
      description: 'Navigate to specific signature clauses across multi-page A4 contracts and embed transparent PNG signatures offline.',
    },
    {
      region: 'Canada',
      title: 'Sign Bilingual Permit Applications & Client Quotes',
      description: 'Upload your existing scanned signature stamp or draw cleanly on touchscreens in browser RAM.',
    },
    {
      region: 'Australia',
      title: 'Approve Invoices, Proposals & Bond Forms Offline',
      description: 'Position signatures accurately on rotated or portrait sheets and download your signed PDF in seconds.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf + PNG/JPG/WebP, typed, or drawn signature.',
    sizeAndMemoryLimit: 'Unified 4× RAM cap (up to 150–250 MB desktop; 40–80 MB mobile / 160–320 MB RAM); runs in Web Worker.',
    privacyGuarantee: '100% client-side signing—your documents and signature images never leave your device.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Clicking Save before placing the signature on at least one PDF page',
      fix: 'Fix: After drawing, typing, or uploading your signature, click or drag directly on the target page preview so a page placement chip (e.g. P.2) appears.',
    },
    {
      mistake: 'Mistake: Placing your signature on Page 1 when the signature line is on the last page',
      fix: 'Fix: Use the Next page control to inspect Page 2 or the final sheet first, then click the signature line to place accurately.',
    },
    {
      mistake: 'Mistake: Leaving a newly signed agreement open without access control',
      fix: 'Fix: After downloading your signed PDF, open Protect PDF to lock the finalized contract with an AES-256 password.',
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
      'Draw smooth handwritten signatures, type formatted names, or upload PNG/JPG/WebP stamps',
      'Drag, reposition, and resize signature placements across specific pages cleanly',
      'Embed signatures inside a dedicated Web Worker while honoring page rotation & CropBox bounds',
    ],
    limitations: [
      'Embeds visual page-level signature graphics—does not apply third-party PKCS#12 CA timestamps',
      'Encrypted PDFs must be unlocked via Unlock PDF before pages can be signed',
      'Unified 4× single-file RAM cap (up to 150–250 MB desktop; 40–80 MB mobile)',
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
      directAnswerHeading="How Do You Sign a PDF Online Without Uploading Confidential Documents?"
      directAnswer="Open PDFQuick Sign PDF, load any unencrypted PDF, create your signature via Draw, Type, or Upload, switch to the signature page and drag your signature into position, then click Save & Download Signed PDF. All canvas capture and PDF embedding execute inside a local Web Worker with zero server uploads."
      technicalIntro="PDFQuick signs documents strictly inside your browser by rendering preview pages via PDF.js and embedding transparent PNG assets in a Web Worker using pdf-lib:"
    >
      <SignPdfTool />
    </ToolLayout>
  );
};
