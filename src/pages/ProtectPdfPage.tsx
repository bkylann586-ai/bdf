import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { ProtectPdfTool } from '../components/tools/ProtectPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const PROTECT_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does Protect PDF upload files or passwords?',
    answer:
      'No. A qpdf WebAssembly worker applies AES-256 encryption inside local browser memory.',
  },
  {
    question: 'Can PDFQuick recover a forgotten password?',
    answer:
      'No—there are no servers or recovery keys. Save your open password in a password manager before sharing or deleting the original.',
  },
  {
    question: 'Which cipher and permissions are supported?',
    answer:
      'Standard AES-256 (ISO 32000-2) plus separate toggles for Allow Printing and Allow Copying.',
  },
  {
    question: 'Why does the owner password matter?',
    answer:
      'Without a distinct owner key, PDF viewers ignore print/copy limits. Leaving it blank auto-generates a strong owner key.',
  },
  {
    question: 'How do I remove protection later?',
    answer:
      'Open the locked file in Unlock PDF, enter your password, and decrypt locally.',
  },
];

export const ProtectPdfPage: React.FC = () => {
  const tool = getToolById('protect-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load PDF',
      description: 'Pick an unencrypted PDF or test the built-in sample contract.',
    },
    {
      step: '2',
      title: 'Set Password & Rules',
      description: 'Enter your open password, optional owner password, and print/copy toggles.',
    },
    {
      step: '3',
      title: 'Encrypt & Save',
      description: 'Apply AES-256 in browser memory and download your locked copy.',
    },
  ];

  const technicalDetails = [
    {
      title: 'qpdf AES-256 Worker',
      content: 'Encrypts object and stream dictionaries locally with @mssio/qpdf-wasm.',
    },
    {
      title: 'Print & Copy Flags',
      content: 'Separates user open access from owner keys so viewers respect permissions.',
    },
    {
      title: 'Zero Key Escrow',
      content: 'Clears password inputs after export and supports instant worker Cancel.',
    },
    {
      title: 'Memory Checks',
      content: 'Verifies size against device-tier RAM caps before spawning WASM.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'W-2 & Tax Returns',
      description: 'Lock US Letter tax packets with AES-256 before emailing CPAs or lenders.',
    },
    {
      region: 'UK',
      title: 'P60s & Contracts',
      description: 'Restrict copying on confidential A4 HR or solicitor documents locally.',
    },
    {
      region: 'Canada',
      title: 'T4s & Exhibits',
      description: 'Encrypt legal and payroll attachments offline without cloud APIs.',
    },
    {
      region: 'Australia',
      title: 'Super & Audit Files',
      description: 'Add open passwords to financial PDFs right in browser memory.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf document.',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB. AES-256 output.',
    privacyGuarantee: 'Encryption and secrets stay inside local WASM memory.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Forgot the open password',
      fix: 'AES-256 cannot be recovered—keep a password-manager entry or private backup.',
    },
    {
      mistake: 'Input is already encrypted',
      fix: 'Unlock it first via Unlock PDF before applying a new password.',
    },
    {
      mistake: 'Expecting a watermark to block access',
      fix: 'Watermarks are visual only; AES-256 encrypts the actual PDF streams.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'unlock-pdf',
      name: 'Unlock PDF',
      shortDescription: 'Decrypt an authorized password-protected PDF locally using qpdf WASM.',
      path: '/unlock-pdf',
      iconName: 'KeyUnlock',
    },
  ];

  const capabilities = {
    canDo: [
      'Apply AES-256 open passwords locally via qpdf WASM',
      'Toggle Allow Printing and Allow Copying permissions',
      'Cancel encryption instantly and wipe in-memory secrets',
    ],
    limitations: [
      'Lost passwords cannot be recovered or reset',
      'Unlock already-encrypted files before re-encrypting',
      'Constrained by local browser memory caps',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={PROTECT_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Password Protect a PDF Locally?"
      directAnswer="Open an unencrypted PDF, set an open password and print/copy permissions, and encrypt with AES-256 inside your browser via qpdf WebAssembly."
      technicalIntro="Object and content streams encrypt inside a local WebAssembly worker:"
    >
      <ProtectPdfTool />
    </ToolLayout>
  );
};
