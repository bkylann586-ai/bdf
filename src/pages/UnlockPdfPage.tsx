import React, { useEffect } from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { UnlockPdfTool } from '../components/tools/UnlockPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { injectFaqSchema, FaqSchemaItem } from '../lib/faqSchema';

const UNLOCK_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does Unlock PDF upload my password or encrypted document to a server?',
    answer:
      'No. Unlock PDF runs 100% locally inside your web browser using a client-side qpdf WebAssembly worker. Both your password and encrypted PDF stay strictly in your device memory with zero server uploads or logging.',
  },
  {
    question: 'Can this tool unlock a PDF if I do not know the password?',
    answer:
      'No. If a PDF is encrypted with an open (user) password, you must provide the correct user or owner password to derive the decryption keys. PDFQuick does not perform brute-force password cracking. However, if a PDF only has owner permission restrictions (such as disabled printing or copying) without an open password, PDFQuick can remove those restrictions immediately.',
  },
  {
    question: 'Which PDF encryption standards are supported?',
    answer:
      'PDFQuick supports all standard PDF encryption revisions, including RC4 40-bit, RC4 128-bit, AES-128 (PDF 1.6+), and AES-256 (PDF 2.0 / ISO 32000-2), as well as Unicode passwords.',
  },
  {
    question: 'Will unlocking my PDF reduce quality or remove selectable text?',
    answer:
      'No. Decryption operates losslessly at the PDF object and stream level without rasterizing pages. Vector fonts, hyperlinks, form fields, annotations, and original image resolution remain completely intact.',
  },
  {
    question: 'What can I do after removing the password from my PDF?',
    answer:
      'Once unlocked, you can save the password-free PDF directly or open it in any other PDFQuick tool—such as Merge PDF, Compress PDF, Edit PDF Metadata, Rotate PDF, or Watermark PDF.',
  },
];

export const UnlockPdfPage: React.FC = () => {
  const tool = getToolById('unlock-pdf')!;

  useEffect(() => {
    return injectFaqSchema(UNLOCK_PDF_FAQS, { toolId: tool.id });
  }, [tool.id]);

  const howToSteps = [
    {
      step: '1',
      title: 'Select or Drop Encrypted PDF',
      description:
        'Choose or drag-and-drop your password-protected PDF (or load the built-in AES-256 sample). PDFQuick inspects encryption status locally in your browser.',
    },
    {
      step: '2',
      title: 'Enter the Document Password',
      description:
        'Type the PDF open password or owner password (if only printing/editing restrictions apply, you can unlock directly without typing a password).',
    },
    {
      step: '3',
      title: 'Download Unlocked PDF',
      description:
        'Click Unlock PDF to decrypt streams losslessly inside browser WebAssembly memory and download a clean, unrestricted PDF immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'WebAssembly qpdf Decryption Engine',
      content:
        'Executes qpdf compiled to WebAssembly inside an isolated browser Web Worker to verify keys and decrypt RC4-40, RC4-128, AES-128, and AES-256 PDF streams.',
    },
    {
      title: '100% Lossless Vector & Text Preservation',
      content:
        'Decrypts content and object streams without re-rendering pages, keeping selectable text, embedded fonts, bookmarks, and graphics identical to the original.',
    },
    {
      title: 'User & Owner Password Handling',
      content:
        'Unlocks user-locked PDFs when supplied with the valid open or owner password, and automatically detects owner-only permission locks.',
    },
    {
      title: 'Zero-Upload Privacy & Memory Cleanup',
      content:
        'Passwords are held only during in-memory decryption, cleared immediately after export, and never transmitted to any remote endpoint.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Unlock Authorized US Bank, Payroll & 1099 PDFs',
      description: 'Decrypt password-protected W-2s, brokerage PDFs, or statements using your valid password locally so you can merge or archive them safely.',
    },
    {
      region: 'UK',
      title: 'Remove Printing & Copying Locks on Payslips & P60s',
      description: 'Clear owner permission restrictions from UK payroll or HMRC downloads locally in browser WebAssembly without uploading sensitive tax files.',
    },
    {
      region: 'Canada',
      title: 'Prepare T4, NOA & Insurance PDFs for Portal Uploads',
      description: 'Many CRA or lender portals reject encrypted PDFs. Unlock authorized files locally first so portals and Merge PDF can read them cleanly.',
    },
    {
      region: 'Australia',
      title: 'Decrypt Superannuation & Utility Statements',
      description: 'Remove open passwords from personal Australian financial statements using your password strictly in browser RAM—never transmitted online.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single encrypted .pdf (RC4-40, RC4-128, AES-128, AES-256).',
    sizeAndMemoryLimit: 'Up to 250 MB; decrypted losslessly inside a qpdf WebAssembly worker.',
    privacyGuarantee: 'Passwords and PDFs stay 100% in local RAM and are cleared on reset.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Expecting a brute-force password cracker when the open password is unknown',
      fix: 'Fix: PDFQuick only decrypts open-locked PDFs when you supply the valid user or owner password. Owner-only permission locks (like disabled printing) can be cleared directly.',
    },
    {
      mistake: 'Mistake: Trailing space or wrong keyboard layout when entering a Unicode password',
      fix: 'Fix: Double-check Caps Lock and trailing spaces, or test pasting the exact password from your password manager.',
    },
    {
      mistake: 'Mistake: Leaving unlocked bank statements unredacted before sharing externally',
      fix: 'Fix: Once decrypted, open Redact Sensitive PDF Info to black out sensitive numbers and scrub metadata before sending.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Black out account numbers & scrub Metadata/XMP after unlocking.',
      path: '/banking/financial-document-privacy',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Decrypt RC4-40, RC4-128, AES-128, and AES-256 PDFs locally using a WebAssembly qpdf worker',
      'Remove owner permission locks (disabled printing/copying) directly when no open password is set',
      'Preserve lossless selectable vector text, fonts, annotations, bookmarks, and form layouts',
    ],
    limitations: [
      'Does not crack or bypass unknown open (user) passwords—you must enter your valid authorized password',
      'Does NOT re-encrypt or add passwords to PDFs (password protection/encryption is not currently offered)',
      'Single-file browser RAM limit of 250 MB; password is cleared from memory immediately on reset',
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
      directAnswerHeading="How Can You Remove a PDF Password or Printing Lock Locally?"
      directAnswer="Load an encrypted PDF into PDFQuick Unlock PDF, enter your valid user or owner password if open-locked (or click Unlock directly for owner-only printing/editing locks), and download a clean unrestricted PDF. Decryption runs 100% locally via qpdf WebAssembly inside your browser—neither passwords nor files ever leave your device."
      technicalIntro="PDFQuick removes password protection and usage restrictions strictly inside browser memory using WebAssembly:"
    >
      <UnlockPdfTool />
    </ToolLayout>
  );
};
