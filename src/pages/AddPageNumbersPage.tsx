import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { AddPageNumbersTool } from '../components/tools/AddPageNumbersTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const ADD_PAGE_NUMBERS_FAQS: FaqSchemaItem[] = [
  {
    question: 'Which number formats and corners are available?',
    answer: 'Choose Bottom Center/Right/Left or Top Center/Right, formatted as "Page 1 of N", "Page 1", or plain digits ("1") in crisp Helvetica.',
  },
  {
    question: 'Can I skip numbering on the cover page?',
    answer: 'Yes. Turn on "Skip cover page" so Page 1 stays blank and sequential numbering begins on Page 2.',
  },
  {
    question: 'Do US Letter and A4 margins stay accurate?',
    answer: 'Yes. Each page CropBox is measured individually so numbers never clip on mixed Letter, Legal, or A4 packets.',
  },
  {
    question: 'Can numbering start above 1?',
    answer: 'Yes. Enter any custom starting integer (like 21 or 101) to continue pagination across split exhibits.',
  },
  {
    question: 'Are documents uploaded when paginating?',
    answer: 'No. Standard Helvetica glyphs are stamped locally inside your browser tab.',
  },
];

export const AddPageNumbersPage: React.FC = () => {
  const tool = getToolById('add-page-numbers')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load PDF',
      description: 'Add one or more unencrypted Letter, Legal, or A4 PDFs locally.',
    },
    {
      step: '2',
      title: 'Pick Format & Position',
      description: 'Set corner, label style, starting number, font size, and cover-page skip.',
    },
    {
      step: '3',
      title: 'Download Result',
      description: 'Stamp vector page numbers locally and save your print-ready PDF.',
    },
  ];

  const technicalDetails = [
    {
      title: 'CropBox Margins',
      content: 'Measures every page width, height, and origin offset for consistent placement.',
    },
    {
      title: 'Type-1 Helvetica',
      content: 'Adds crisp searchable number labels with minimal file-size overhead.',
    },
    {
      title: 'Cover & Exhibit Rules',
      content: 'Supports custom start integers and optional Page 1 skipping.',
    },
    {
      title: 'Local Processing',
      content: 'Runs inside your browser tab for sensitive binders and court filings.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Court & Loan Binders',
      description: 'Stamp "Page 1 of N" footers on merged US Letter exhibits with cover skip.',
    },
    {
      region: 'UK',
      title: 'A4 Solicitor Bundles',
      description: 'Number UK litigation packs and dissertations cleanly using CropBox margins.',
    },
    {
      region: 'Canada',
      title: 'Batch Proposal Sets',
      description: 'Paginate multiple RFP PDFs sequentially and export a single ZIP.',
    },
    {
      region: 'Australia',
      title: 'Board Packs',
      description: 'Continue page numbering seamlessly across multi-part reports.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single or batch unencrypted .pdf files.',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB. Compact vector font embedding.',
    privacyGuarantee: 'Page numbers stamp inside local RAM with no server uploads.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Numbers touch an existing footer logo',
      fix: 'Move placement to Top Right or Top Center, or reduce font size.',
    },
    {
      mistake: 'Page 1 appears on the cover sheet',
      fix: 'Check "Skip cover page" so numbering begins on Page 2.',
    },
    {
      mistake: 'Part 2 restarts at 1',
      fix: 'Set Starting Page Number to match the end of Part 1 plus one.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-pdf-form-filler',
      name: 'Financial PDF Form Filler',
      shortDescription: 'Create US Letter or A4 USD helper worksheets before paginating.',
      path: '/banking/financial-pdf-form-filler',
      iconName: 'FormFiller',
    },
  ];

  const capabilities = {
    canDo: [
      'Add Page 1, Page 1 of N, or digit labels in 5 positions',
      'Fit Letter, Legal, and ISO A4 margins accurately',
      'Skip cover pages, set custom starts, and run batches',
    ],
    limitations: [
      'Uses standard Helvetica rather than custom uploaded fonts',
      'Does not erase pre-printed numbers already inside a PDF',
      'Unlock encrypted PDFs first via Unlock PDF',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={ADD_PAGE_NUMBERS_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Add Page Numbers to a PDF?"
      directAnswer="Load your PDF, choose top or bottom placement, format, and optional cover-page skip, then download locally. CropBox-aware margins fit Letter and A4 sheets."
      technicalIntro="Vector labels align using per-page CropBox geometry:"
    >
      <AddPageNumbersTool />
    </ToolLayout>
  );
};
