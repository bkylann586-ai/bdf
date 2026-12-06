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
    question: 'Does Protect PDF send my file or password to a remote server?',
    answer:
      'No. Encryption runs 100% locally inside your web browser using a WebAssembly qpdf worker. Both your PDF file and password stay strictly in local browser memory and never leave your device.',
  },
  {
    question: 'Can PDFQuick recover my password if I forget it?',
    answer:
      'No. Because PDFQuick has zero servers, zero accounts, and zero key escrow, a lost AES-256 open password cannot be recovered by PDFQuick or anyone else. Keep a copy in your password manager.',
  },
  {
    question: 'What encryption strength and PDF permissions are supported?',
    answer:
      'PDFQuick applies standard AES-256 PDF encryption (ISO 32000-2 / PDF 2.0 compatible) and lets you independently toggle Allow Printing and Allow Copying & Text Extraction permissions.',
  },
  {
    question: 'Why should I leave or set an Owner Permissions Password?',
    answer:
      'PDF viewers ignore printing and copy restrictions if the user opens the document with owner privileges. Leaving the optional owner password blank generates a cryptographic owner key automatically so recipient restrictions stay enforced.',
  },
  {
    question: 'How do I remove the password later if needed?',
    answer:
      'Open the encrypted file in PDFQuick Unlock PDF, enter the password you created, and decrypt a clean unrestricted copy offline in seconds.',
  },
];

export const ProtectPdfPage: React.FC = () => {
  const tool = getToolById('protect-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Your PDF Document',
      description:
        'Select or drop any unencrypted PDF (within your unified 4× device RAM cap—up to 150–250 MB desktop; 40–80 MB mobile) or load the built-in sample contract.',
    },
    {
      step: '2',
      title: 'Set Password & Permissions',
      description:
        'Enter and confirm your open password, optionally customize an owner password, and toggle Allow Printing and Allow Copying permissions.',
    },
    {
      step: '3',
      title: 'Encrypt & Download Locally',
      description:
        'Click Protect PDF with Password to encrypt object and content streams with AES-256 in browser memory and save the locked PDF.',
    },
  ];

  const technicalDetails = [
    {
      title: 'AES-256 WebAssembly qpdf Encryption',
      content:
        'Uses @mssio/qpdf-wasm inside a dedicated browser Web Worker to apply AES-256 encryption across PDF object and stream dictionaries without uploading bytes.',
    },
    {
      title: 'Enforced Print & Copy Permissions',
      content:
        'Separates user open credentials from cryptographic owner keys so viewers honor disabled printing and disabled clipboard text extraction permissions.',
    },
    {
      title: 'Zero Key Escrow & Instant Cancel',
      content:
        'Passwords are cleared from component memory right after encryption completes, and clicking Cancel terminates the active WebAssembly worker immediately.',
    },
    {
      title: 'Unified 4× Browser Memory Guard',
      content:
        'Validates files against device-tier limits before spawning WASM workers to prevent mobile tab crashes on oversized documents.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Password-Lock W-2s, Tax Returns & Closing Disclosures',
      description: 'Encrypt US Letter tax packets and real-estate closing PDFs with AES-256 before emailing to lenders or CPAs.',
    },
    {
      region: 'UK',
      title: 'Lock UK Payroll P60s & Client Contracts',
      description: 'Apply open passwords and block unauthorized copying on confidential A4 HR or solicitor documents in browser RAM.',
    },
    {
      region: 'Canada',
      title: 'Protect Bilingual Legal & Financial Exhibits',
      description: 'Secure sensitive T4 slips and commercial quotes offline without sending confidential files to cloud encryption APIs.',
    },
    {
      region: 'Australia',
      title: 'Secure MyGov, Super & Audit Attachments',
      description: 'Restrict printing or text copying on read-only financial PDFs right inside your browser prior to sharing.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf document.',
    sizeAndMemoryLimit: 'Unified 4× RAM cap (up to 150–250 MB desktop; 40–80 MB mobile / 160–320 MB RAM); AES-256 encryption.',
    privacyGuarantee: '100% browser WASM execution—passwords and files never leave your device.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Losing the open password after encrypting the only copy',
      fix: 'Fix: Always store your password in a trusted password manager or keep a local backup copy because AES-256 passwords cannot be recovered.',
    },
    {
      mistake: 'Mistake: Trying to add a second password onto an already encrypted PDF',
      fix: 'Fix: Decrypt the existing file locally with Unlock PDF first, then re-encrypt with your updated password and permissions.',
    },
    {
      mistake: 'Mistake: Confusing visual watermarks with real cryptographic access control',
      fix: 'Fix: Watermarks only add visual text labels; Protect PDF encrypts the binary streams so unauthorized users cannot open the document.',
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
      'Encrypt PDF documents with standard AES-256 open passwords locally inside qpdf WebAssembly',
      'Toggle Allow Printing and Allow Copying & Text Extraction permissions independently',
      'Cancel encryption instantly and clear passwords from RAM immediately after export',
    ],
    limitations: [
      'Forgotten open passwords cannot be recovered or reset because no servers hold recovery keys',
      'Already-encrypted files must be unlocked locally first before setting a new password',
      'Unified 4× single-file RAM cap (up to 150–250 MB desktop; 40–80 MB mobile)',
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
      directAnswerHeading="How Do You Password Protect a PDF Without Uploading It?"
      directAnswer="Load an unencrypted PDF into PDFQuick Protect PDF, enter and confirm your open password, set Allow Printing and Allow Copying permissions, and click Protect PDF with Password. Local qpdf WebAssembly applies AES-256 encryption right inside your browser with zero server uploads."
      technicalIntro="PDFQuick encrypts PDF object and content streams using AES-256 inside an isolated client-side WebAssembly worker:"
    >
      <ProtectPdfTool />
    </ToolLayout>
  );
};
