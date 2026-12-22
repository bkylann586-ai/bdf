import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { EditPdfMetadataTool } from '../components/tools/EditPdfMetadataTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const EDIT_METADATA_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does editing metadata upload my PDF?',
    answer:
      'No. pdf-lib reads and rewrites properties strictly inside browser memory before downloading the updated file.',
  },
  {
    question: 'Which properties can I edit or clear?',
    answer:
      'Title, Author, Creation Date, Subject, Keywords, Creator, Producer, and Modification Date.',
  },
  {
    question: 'Why strip the embedded XMP stream?',
    answer:
      'Many apps embed duplicate XML packets. Clearing stale XMP ensures Finder, Explorer, and Acrobat show your updated Info fields.',
  },
  {
    question: 'Will pages or graphics change?',
    answer:
      'No. Only the Info dictionary and ViewerPreferences change—vector text, images, and links stay untouched.',
  },
  {
    question: 'Do encrypted PDFs work here?',
    answer:
      'No. Decrypt authorized files first with Unlock PDF before modifying properties.',
  },
];

export const EditPdfMetadataPage: React.FC = () => {
  const tool = getToolById('edit-pdf-metadata')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load PDF',
      description: 'Drop an unencrypted PDF to inspect existing Info and XMP properties.',
    },
    {
      step: '2',
      title: 'Update Fields',
      description: 'Edit or clear Title, Author, Dates, Subject, Keywords, Creator, or Producer.',
    },
    {
      step: '3',
      title: 'Save Locally',
      description: 'Rewrite the dictionary in RAM and download your updated copy.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Targeted Info Writes',
      content: 'Loads with updateMetadata off so only fields you change are overwritten.',
    },
    {
      title: 'DisplayDocTitle Flag',
      content: 'Optional ViewerPreferences toggle displays Title in browser tabs.',
    },
    {
      title: 'XMP Cleanup',
      content: 'Strips legacy XML metadata packets so readers stay consistent.',
    },
    {
      title: 'Encryption Guard',
      content: 'Blocks locked files up front and runs with zero external requests.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Proposals & Filings',
      description: 'Remove draft titles, employee names, and timestamps before sharing.',
    },
    {
      region: 'UK',
      title: 'Clean Browser Tab Titles',
      description: 'Enable DisplayDocTitle so reports show proper names instead of filenames.',
    },
    {
      region: 'Canada',
      title: 'Library & Academic PDFs',
      description: 'Standardize Author, Subject, and Keywords for institutional indexing.',
    },
    {
      region: 'Australia',
      title: 'Tender Submissions',
      description: 'Scrub stale Creator and XMP tags without altering vector layouts.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf document.',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB. Lossless Info + XMP scrub.',
    privacyGuarantee: 'Original metadata and pages stay offline inside browser memory.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Old title still appears in Finder or Acrobat',
      fix: 'Leave "Remove XMP metadata stream" checked so readers use Info fields.',
    },
    {
      mistake: 'Sensitive name still shows on page 1',
      fix: 'Metadata only covers hidden properties—use Redact PDF for visible text.',
    },
    {
      mistake: 'Browser tab still shows filename.pdf',
      fix: 'Turn on DisplayDocTitle before saving.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Black out visible sensitive areas + deep scrub Metadata, XMP & annotations.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Edit or clear Title, Author, Subject, Keywords, Creator, Producer & dates',
      'Remove stale embedded XMP XML packets',
      'Toggle ViewerPreferences DisplayDocTitle',
    ],
    limitations: [
      'Does not remove text printed visibly on pages',
      'One unencrypted PDF at a time within RAM limits',
      'Unlock encrypted PDFs before editing properties',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={EDIT_METADATA_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Edit or Clear PDF Metadata?"
      directAnswer="Load an unencrypted PDF, update or clear Title, Author, Subject, Keywords, and dates (optionally stripping XMP), and save directly inside browser memory."
      technicalIntro="pdf-lib updates document metadata dictionaries locally:"
    >
      <EditPdfMetadataTool />
    </ToolLayout>
  );
};
