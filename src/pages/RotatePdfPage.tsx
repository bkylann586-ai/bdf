import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
} from '../components/ToolLayout';
import { RotatePdfTool } from '../components/tools/RotatePdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const ROTATE_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does Rotate PDF permanently save orientation?',
    answer: 'Yes. It updates each target page dictionary /Rotate flag so the file stays upright in Acrobat, Preview, Edge, and mobile readers.',
  },
  {
    question: 'Can I rotate only sideways pages?',
    answer: 'Yes. Pick Specific Page Range (like "2, 4-6") so portrait pages remain unchanged.',
  },
  {
    question: 'Does rotating blur text or images?',
    answer: 'No. Only the orientation metadata flag changes—vector text, linework, and scan resolution stay identical.',
  },
  {
    question: 'Are US Letter and A4 dimensions preserved?',
    answer: 'Yes. Physical page sizes remain unchanged while display orientation swaps on 90° or 270° turns.',
  },
  {
    question: 'Are files uploaded during rotation?',
    answer: 'Never. Reading and updating /Rotate attributes runs strictly inside browser memory.',
  },
];

export const RotatePdfPage: React.FC = () => {
  const tool = getToolById('rotate-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load PDF',
      description: 'Add one or more unencrypted PDFs locally inside browser memory.',
    },
    {
      step: '2',
      title: 'Pick Angle & Pages',
      description: 'Select 90°, 180°, or 270° for all pages or a custom range.',
    },
    {
      step: '3',
      title: 'Save Fixed PDF',
      description: 'Write permanent /Rotate headers and download immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Lossless /Rotate Flags',
      content: 'Updates page dictionaries in 90-degree increments without re-encoding artwork.',
    },
    {
      title: 'Cumulative Math',
      content: 'Respects existing rotation angles and computes modulo-360 results cleanly.',
    },
    {
      title: 'Range Parsing',
      content: 'Handles single pages and intervals with bounds validation before saving.',
    },
    {
      title: 'Encryption Detection',
      content: 'Flags password-protected PDFs upfront rather than corrupting them.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: '1099-B & Financial Schedules',
      description: 'Turn sideways tables and upside-down disclosures upright for underwriters.',
    },
    {
      region: 'UK',
      title: 'A4 Deeds & Floorplans',
      description: 'Fix wide plan sheets inside mixed bundles without altering portrait pages.',
    },
    {
      region: 'Canada',
      title: 'Batch Office Scans',
      description: 'Straighten multi-file scanner sets sequentially and download a ZIP archive.',
    },
    {
      region: 'Australia',
      title: 'Mobile Scans & IDs',
      description: 'Fix 180° phone scans permanently so recipients never rotate manually.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single or batch unencrypted .pdf files.',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB. Lossless /Rotate edits.',
    privacyGuarantee: 'Forms and scans remain inside local browser RAM.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Rotating inside a viewer only',
      fix: 'Viewer rotation resets on close—export here to write permanent flags.',
    },
    {
      mistake: 'Turning upright pages sideways',
      fix: 'Use Specific Page Range (e.g., "3, 5-7") to target only crooked sheets.',
    },
    {
      mistake: 'Wrong turn direction',
      fix: 'Switch between 90° clockwise and 270° counter-clockwise before saving.',
    },
  ];

  const capabilities = {
    canDo: [
      'Write permanent 90°, 180°, or 270° /Rotate flags losslessly',
      'Target all pages or specific ranges across single or batch files',
      'Keep searchable text and Letter/Legal/A4 dimensions intact',
    ],
    limitations: [
      '90-degree increments only—no 2° deskew for tilted scans',
      'Decrypt locked PDFs via Unlock PDF first',
      'Batch queues share the device RAM ceiling',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={ROTATE_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      directAnswerHeading="How Do You Permanently Rotate PDF Pages?"
      directAnswer="Add your PDF, choose 90°, 180°, or 270° for all pages or a range, and save. Permanent /Rotate flags update losslessly in browser RAM."
      technicalIntro="Page orientation dictionaries update directly in memory:"
    >
      <RotatePdfTool />
    </ToolLayout>
  );
};
