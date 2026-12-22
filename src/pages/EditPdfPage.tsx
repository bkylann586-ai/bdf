import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { EditPdfTool } from '../components/tools/EditPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const EDIT_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does Edit PDF modify original paragraphs or add overlays?',
    answer:
      'It adds non-destructive overlay layers—text boxes, highlights, shapes, freehand ink, and images—on top of pages via pdf-lib without reflowing existing embedded text.',
  },
  {
    question: 'Are edited files sent to a server?',
    answer:
      'No. PDF.js previews and pdf-lib serialization execute strictly inside your browser Web Worker and RAM.',
  },
  {
    question: 'Does it support Arabic and English notes?',
    answer:
      'Yes. Saving embeds Noto Sans and Noto Sans Arabic fonts with RTL shaping so both scripts stay selectable.',
  },
  {
    question: 'Should I cover sensitive numbers with an overlay box?',
    answer:
      'No—overlay rectangles leave underlying text copyable. Use Redact PDF for destructive removal.',
  },
];

export const EditPdfPage: React.FC = () => {
  const tool = getToolById('edit-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load PDF',
      description: 'Open an unencrypted PDF or test the 2-page sample inside browser memory.',
    },
    {
      step: '2',
      title: 'Add Overlays',
      description: 'Choose Text Box, Highlight, Shapes, Ink, or Image and drag onto any page.',
    },
    {
      step: '3',
      title: 'Save Locally',
      description: 'Embed layers in a Web Worker with Cancel support and download immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Worker Serialization',
      content: 'pdfProcessing.worker.ts writes overlays off the main thread so tabs stay responsive.',
    },
    {
      title: 'Bilingual Fonts',
      content: 'Loads Noto Sans and Noto Sans Arabic lazily for crisp Latin and RTL text.',
    },
    {
      title: 'CropBox Alignment',
      content: 'Translates canvas positions accurately across 0°, 90°, 180°, and 270° pages.',
    },
    {
      title: 'Dual-Canvas Preview',
      content: 'Renders live annotations cleanly with zero inline styles and memory checks.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'Global',
      title: 'Contract Markups',
      description: 'Drop notes, highlights, and callouts on drafts without desktop software.',
    },
    {
      region: 'US',
      title: 'Invoices & Worksheets',
      description: 'Stamp dates, check boxes, or PNG marks onto US Letter documents locally.',
    },
    {
      region: 'UK',
      title: 'A4 Clause Review',
      description: 'Highlight clauses and sketch quick callouts before client calls.',
    },
    {
      region: 'Canada',
      title: 'Bilingual Annotations',
      description: 'Place English or Arabic comments across multi-page PDFs offline.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Unencrypted .pdf plus text, shapes, highlights, ink, and PNG/JPG/WebP.',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB inside a local worker.',
    privacyGuarantee: 'Files, notes, and inserted images never leave browser memory.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Cannot retype existing PDF paragraphs',
      fix: 'Edit PDF places layers on top—use Text Box to add notes or Redact PDF to remove text.',
    },
    {
      mistake: 'White box used to hide PII',
      fix: 'Original text stays copyable underneath. Switch to Redact PDF for true removal.',
    },
    {
      mistake: 'Canvas scrolls while drawing on mobile',
      fix: 'Toggle between Edit / Draw and Scroll Page modes above the preview.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'redact-pdf',
      name: 'Redact PDF',
      shortDescription: 'Permanently flatten and black out sensitive existing text.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Add bilingual text boxes, highlights, shapes, ink, and images',
      'Manage overlay layers independently per page',
      'Save inside a cancellable Web Worker',
    ],
    limitations: [
      'Does not edit or reflow existing PDF text in place',
      'Overlay shapes are not destructive redaction',
      'Encrypted PDFs must be unlocked first',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={EDIT_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Can You Annotate a PDF Locally?"
      directAnswer="Open an unencrypted PDF, add text boxes, highlights, shapes, freehand ink, or images on any page, and save inside an offline Web Worker."
      technicalIntro="Dual-canvas previews pair with pdf-lib coordinate mapping:"
    >
      <EditPdfTool />
    </ToolLayout>
  );
};
