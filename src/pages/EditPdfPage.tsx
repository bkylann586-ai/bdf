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
    question: 'Does Edit PDF rewrite existing text inside a PDF or add overlay layers?',
    answer:
      'Edit PDF adds non-destructive overlay layers—such as bilingual text annotations, highlights, rectangles, circles, lines, freehand ink, and images—directly on top of PDF pages via pdf-lib. It does not edit or reflow existing embedded PDF paragraphs in place.',
  },
  {
    question: 'Are my documents sent to a cloud server during PDF editing?',
    answer:
      'No. Preview rendering via PDF.js and vector layer embedding via pdf-lib execute 100% locally inside your browser Web Worker and RAM with zero uploads.',
  },
  {
    question: 'Can I write both English and Arabic annotations inside Edit PDF?',
    answer:
      'Yes. When saving text layers, the Web Worker embeds Noto Sans and Noto Sans Arabic fonts with proper RTL shaping so both Arabic and English annotations remain crisp and selectable.',
  },
  {
    question: 'How should I permanently remove sensitive text already printed on a PDF page?',
    answer:
      'Drawing an opaque rectangle or highlight over text only covers it visually in an overlay layer. Always use PDFQuick Redact PDF when you need destructive pixel redaction that strips hidden underlying text.',
  },
];

export const EditPdfPage: React.FC = () => {
  const tool = getToolById('edit-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Your Unencrypted PDF',
      description:
        'Select or drop a PDF (validated against the unified 4× browser RAM guard—up to 150–250 MB desktop; 40–80 MB mobile) or test with the 2-page sample document.',
    },
    {
      step: '2',
      title: 'Add Overlay Text, Highlights, Shapes & Ink',
      description:
        'Choose Text Box, Highlight, Rectangle, Circle, Line, Freehand Ink, or Image, then click or drag on any page to position and resize your overlay layers.',
    },
    {
      step: '3',
      title: 'Save Locally Inside Web Worker',
      description:
        'Click Save & Download Edited PDF to embed all vector layers, Arabic/Latin text, and images via pdf-lib inside an isolated Web Worker with instant Cancel support.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Web Worker Overlay Serialization (pdf-lib)',
      content:
        'Runs overlay embedding inside pdfProcessing.worker.ts without blocking the main tab UI, with full AbortController worker termination.',
    },
    {
      title: 'Multilingual Text Shaping & Embedding',
      content:
        'Detects text layers and embeds Noto Sans + Noto Sans Arabic lazily so both English and Arabic RTL notes save as real selectable PDF text.',
    },
    {
      title: 'CropBox & Page Rotation Coordinate Mapping',
      content:
        'Maps normalized canvas coordinates accurately onto each page CropBox across 0°, 90°, 180°, and 270° page rotations.',
    },
    {
      title: 'CSP-Safe Dual-Canvas Studio',
      content:
        'Draws live overlay previews on a dedicated interactive HTML5 canvas with zero inline style attributes and strict 4× memory guard protection.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'Global',
      title: 'Annotate Contracts, Briefs & Proof Sheets',
      description: 'Add reviewer notes, callout boxes, and yellow highlights to PDF drafts without subscribing to desktop suites.',
    },
    {
      region: 'US',
      title: 'Mark Up Invoices & US Letter Applications',
      description: 'Overlay text dates, approval boxes, or PNG rubber stamps directly onto tax worksheets and vendor invoices locally.',
    },
    {
      region: 'UK',
      title: 'Highlight Key Clauses on A4 Agreements',
      description: 'Use translucent highlight bars, circles, and freehand marks to draw team attention to clauses before client calls.',
    },
    {
      region: 'Canada',
      title: 'Embed Bilingual EN/AR Notes & Diagrams',
      description: 'Insert English or Arabic comments and uploaded image stamps on multi-page plans completely offline.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted .pdf + text annotations, shapes, highlights, ink strokes, and PNG/JPG/WebP images.',
    sizeAndMemoryLimit: 'Unified 4× RAM cap (up to 150–250 MB desktop; 40–80 MB mobile / 160–320 MB RAM); runs in Web Worker.',
    privacyGuarantee: '100% browser RAM execution—your PDF files, notes, and inserted images never leave your device.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Trying to select or retype an existing embedded paragraph inside the PDF',
      fix: 'Fix: Edit PDF creates overlay layers on top of pages without altering original PDF content streams; use Text Box to place a note or Redact PDF to remove sensitive text.',
    },
    {
      mistake: 'Mistake: Covering confidential account digits with a white box and assuming they are deleted',
      fix: 'Fix: Overlay shapes sit on top of existing text layers which remain copyable underneath. Use Redact PDF for destructive PII removal.',
    },
    {
      mistake: 'Mistake: Accidentally scrolling the page while drawing ink on mobile',
      fix: 'Fix: Switch between Edit / Draw mode and Scroll Page mode right above the document canvas.',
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
      'Add draggable, resizable text boxes (English & Arabic RTL), highlights, rectangles, circles, lines, freehand ink, and images',
      'Annotate multiple pages independently and inspect or delete layers per page',
      'Embed all overlay layers via pdf-lib inside an offline Web Worker with instant Cancel support',
    ],
    limitations: [
      'Adds overlay layers on top of pages—cannot edit, delete, or reflow existing PDF paragraphs in place',
      'Not a replacement for destructive PII redaction (existing text underneath opaque shapes remains intact)',
      'Requires unencrypted PDFs within the unified 4× device memory cap',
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
      directAnswerHeading="How Can You Edit and Annotate a PDF in Your Browser Without Uploading?"
      directAnswer="Open PDFQuick Edit PDF, drop an unencrypted PDF, select Text Box, Highlight, Rectangle, Circle, Line, Freehand Ink, or Image, draw or click onto any page preview, and click Save & Download Edited PDF. Every layer is embedded cleanly onto the PDF inside an offline Web Worker using pdf-lib—while keeping original content streams untouched."
      technicalIntro="PDFQuick combines HTML5 dual-canvas preview rendering with pdf-lib Web Worker geometry translation:"
    >
      <EditPdfTool />
    </ToolLayout>
  );
};
