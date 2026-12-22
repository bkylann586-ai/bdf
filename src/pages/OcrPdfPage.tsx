import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { OcrPdfTool } from '../components/tools/OcrPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';

const OCR_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does OCR PDF upload scanned files to a cloud API?',
    answer:
      'No. Pages render on local canvas elements and run through an in-browser Tesseract.js WebAssembly worker. Only the public language pack is fetched once and cached locally.',
  },
  {
    question: 'Smart Hybrid vs Force OCR: which should I pick?',
    answer:
      'Smart Hybrid extracts existing vector text via PDF.js and only runs OCR on image pages. Force OCR re-renders and scans every selected page.',
  },
  {
    question: 'What outputs can I download?',
    answer:
      'Download a Searchable PDF with an invisible Unicode text layer, save a .TXT transcript, or copy recognized text directly.',
  },
  {
    question: 'Which languages work in OCR PDF?',
    answer:
      'English, Arabic, Spanish, French, German, plus bilingual packs (EN+AR, EN+ES, EN+FR). Noto Sans and Noto Sans Arabic keep exported layers selectable.',
  },
  {
    question: 'Why is the first OCR run slower?',
    answer:
      'The WASM engine and language data load on demand, then cache inside IndexedDB for quicker repeat scans.',
  },
];

export const OcrPdfPage: React.FC = () => {
  const tool = getToolById('ocr-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load a Scan',
      description: 'Drop an unencrypted scanned PDF or try the built-in 2-page sample.',
    },
    {
      step: '2',
      title: 'Set Language & Mode',
      description: 'Choose language pack, Smart Hybrid or Force OCR, and optional page range.',
    },
    {
      step: '3',
      title: 'Export Output',
      description: 'Copy text, save .TXT, or download a Searchable PDF locally.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Reusable LSTM Worker',
      content: 'Runs Tesseract.js on demand in a WebAssembly worker and terminates cleanly on finish or cancel.',
    },
    {
      title: 'Hybrid Short-Circuit',
      content: 'Skips OCR on pages that already expose vector text via PDF.js.',
    },
    {
      title: 'Invisible Text Layer',
      content: 'Places zero-opacity Unicode words over original scan imagery using pdf-lib.',
    },
    {
      title: 'Canvas Memory Cap',
      content: 'Caps page canvases at 10 MP and clears buffers right after recognition.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Tax Receipts & Leases',
      description: 'Turn image-only US Letter scans into searchable archives without cloud APIs.',
    },
    {
      region: 'UK',
      title: 'A4 Legal Letters',
      description: 'Extract selectable Unicode text from historical correspondence right on your device.',
    },
    {
      region: 'Canada',
      title: 'Bilingual EN + FR Records',
      description: 'Recognize mixed English and French receipts or permits in one pass.',
    },
    {
      region: 'Australia',
      title: 'Bills & ATO Paperwork',
      description: 'Convert photographed bills to .TXT notes or searchable PDFs inside RAM.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted scanned or hybrid .pdf.',
    sizeAndMemoryLimit: 'Desktop 150–250 MB; mobile 40–80 MB. Language packs cache in IndexedDB.',
    privacyGuarantee: 'Recognition executes locally in WebAssembly; no document uploads.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Sideways or upside-down scans',
      fix: 'Correct orientation in Rotate PDF before running OCR.',
    },
    {
      mistake: 'Wrong characters on bilingual pages',
      fix: 'Pick the matching bilingual pack (such as EN + FR or EN + AR).',
    },
    {
      mistake: 'Long packets feel slow',
      fix: 'Process a smaller page range first or keep Smart Hybrid enabled.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Remove sensitive details & strip hidden OCR/XMP layers permanently.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Local Tesseract.js OCR for EN, AR, ES, FR, DE & bilingual pairs',
      'Searchable PDF and plain .TXT export options',
      'Smart Hybrid skip for pages with existing text',
    ],
    limitations: [
      'Outputs Searchable PDF or .TXT only (no .docx or .xlsx)',
      'First run caches public traineddata locally',
      'Handwriting or skewed scans reduce recognition accuracy',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={OCR_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Make a Scanned PDF Searchable?"
      directAnswer="Drop a scanned PDF here, pick the document language and Smart Hybrid or Force OCR, then export a Searchable PDF or .TXT file. Tesseract.js runs inside your browser with no document uploads."
      technicalIntro="PDF.js rasterization pairs with an on-demand Tesseract.js LSTM WebAssembly worker:"
    >
      <OcrPdfTool />
    </ToolLayout>
  );
};
