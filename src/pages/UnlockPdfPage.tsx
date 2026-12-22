import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { UnlockPdfTool } from '../components/tools/UnlockPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const UNLOCK_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does Unlock PDF upload my password or file?',
    answer:
      'No. A qpdf WebAssembly worker decrypts the PDF inside local browser memory. Passwords clear on reset and never reach any server.',
  },
  {
    question: 'Can it open a PDF if I forgot the password?',
    answer:
      'No—brute-force cracking is not supported. You need the valid open or owner password. Owner-only print/copy locks without an open password can be removed directly.',
  },
  {
    question: 'Which encryption versions work?',
    answer:
      'RC4 40-bit, RC4 128-bit, AES-128, and AES-256 PDFs, including Unicode passwords.',
  },
  {
    question: 'Will unlocking alter text or image quality?',
    answer:
      'No. Stream decryption is lossless, keeping vector text, fonts, forms, links, and resolution unchanged.',
  },
  {
    question: 'What next after unlocking?',
    answer:
      'Download the unrestricted copy or pass it to Merge PDF, Compress PDF, Edit Metadata, or Redact PDF.',
  },
];

export const UnlockPdfPage: React.FC = () => {
  const tool = getToolById('unlock-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Locked PDF',
      description: 'Drop an encrypted PDF or try the AES-256 sample to detect lock type.',
    },
    {
      step: '2',
      title: 'Enter Password',
      description: 'Type the authorized password, or leave blank for owner-only print/copy locks.',
    },
    {
      step: '3',
      title: 'Save Unlocked Copy',
      description: 'Decrypt losslessly in WebAssembly memory and download immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'qpdf WASM Worker',
      content: 'Handles RC4-40, RC4-128, AES-128, and AES-256 keys inside an isolated worker.',
    },
    {
      title: 'Lossless Decryption',
      content: 'Decrypts object streams directly without rasterizing pages or breaking fonts.',
    },
    {
      title: 'Lock Detection',
      content: 'Distinguishes open-password encryption from owner-only permission restrictions.',
    },
    {
      title: 'Password Wipe',
      content: 'Secrets live in volatile RAM only during decryption and clear afterward.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'W-2, 1099 & Bank PDFs',
      description: 'Unlock statements with your valid password so you can merge or archive them.',
    },
    {
      region: 'UK',
      title: 'Payslips & P60 Locks',
      description: 'Lift print/copy restrictions locally without sending tax records online.',
    },
    {
      region: 'Canada',
      title: 'T4 & NOA Portal Prep',
      description: 'Decrypt authorized files before uploading to portals that refuse locked PDFs.',
    },
    {
      region: 'Australia',
      title: 'Super & Utility Statements',
      description: 'Clear open passwords strictly in RAM on your own device.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single encrypted .pdf (RC4 / AES-128 / AES-256).',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB via qpdf WASM.',
    privacyGuarantee: 'Passwords and decrypted bytes remain local to your browser tab.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Unknown open password',
      fix: 'Supply the authorized user or owner password; only owner-only locks clear without one.',
    },
    {
      mistake: 'Password rejected unexpectedly',
      fix: 'Check Caps Lock, trailing spaces, or paste cleanly from your password manager.',
    },
    {
      mistake: 'Sharing unlocked financial PDFs',
      fix: 'Run Redact PDF afterward to remove sensitive numbers and metadata.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Black out account numbers & scrub Metadata/XMP after unlocking.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Decrypt RC4-40/128 and AES-128/256 PDFs via qpdf WASM',
      'Remove owner-only printing and copying restrictions',
      'Preserve lossless text, forms, fonts, and bookmarks',
    ],
    limitations: [
      'Cannot crack unknown open passwords',
      'Does not add new encryption (use Protect PDF instead)',
      'Bound by browser RAM limits on very large files',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={UNLOCK_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Can You Unlock a PDF Locally?"
      directAnswer="Select your encrypted PDF, enter its authorized password (or unlock owner-only restrictions directly), and save an unrestricted copy. qpdf WebAssembly runs strictly in browser memory."
      technicalIntro="Decryption executes inside an isolated WebAssembly worker:"
    >
      <UnlockPdfTool />
    </ToolLayout>
  );
};
