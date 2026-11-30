import React, { useEffect } from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { OcrPdfTool } from '../components/tools/OcrPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { injectFaqSchema, FaqSchemaItem } from '../lib/faqSchema';

const OCR_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does PDFQuick OCR upload my scanned PDF to a cloud OCR API?',
    answer:
      'No. Your PDF pages are rasterized locally on HTML5 canvases and analyzed by an in-browser Tesseract.js WebAssembly worker. Only the public OCR language dictionary (traineddata) is fetched once and cached locally by your browser—your documents never leave your device.',
  },
  {
    question: 'What is the difference between Smart Hybrid and Force OCR mode?',
    answer:
      'Smart Hybrid inspects each selected page first via PDF.js. If a page already contains selectable digital vector text, PDFQuick extracts that exact text immediately without slowing down on optical recognition. Force OCR re-renders every page and runs Tesseract OCR even on digital pages.',
  },
  {
    question: 'What output formats can I download after OCR finishes?',
    answer:
      'You can download a Searchable PDF (which preserves your original scanned pages visually while embedding an invisible, selectable Unicode text layer underneath) as well as a clean Plain Text (.txt) transcript or copy the extracted text directly to your clipboard.',
  },
  {
    question: 'Which languages are supported by PDFQuick OCR?',
    answer:
      'PDFQuick supports English, Arabic, Spanish, French, German, plus bilingual combinations (English + Arabic, English + Spanish, English + French). Searchable PDF exports embed Noto Sans and Noto Sans Arabic fonts so recognized Latin and Arabic characters copy cleanly.',
  },
  {
    question: 'Why does the first OCR run take a few extra seconds?',
    answer:
      'To keep PDFQuick fast and lightweight for everyday tools, the Tesseract WebAssembly core and selected language model are loaded lazily only when you run OCR, then cached locally in your browser IndexedDB for faster repeat runs.',
  },
];

export const OcrPdfPage: React.FC = () => {
  const tool = getToolById('ocr-pdf')!;

  useEffect(() => {
    return injectFaqSchema(OCR_PDF_FAQS, { toolId: tool.id });
  }, [tool.id]);

  const howToSteps = [
    {
      step: '1',
      title: 'Upload Scanned PDF',
      description:
        'Select or drop a scanned PDF (receipts, statements, contracts, or photocopies), or test immediately with the built-in 2-page scanned sample.',
    },
    {
      step: '2',
      title: 'Choose Language & Strategy',
      description:
        'Pick your document language (e.g., English, Arabic, Spanish, or bilingual), select Smart Hybrid or Force OCR mode, and optionally specify a page range.',
    },
    {
      step: '3',
      title: 'Export Text or Searchable PDF',
      description:
        'Inspect extracted text page by page, copy passages to your clipboard, download a .TXT file, or save a Searchable PDF with an invisible Unicode text layer.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Lazy-Loaded Tesseract.js LSTM Worker',
      content:
        'Uses a single reusable LSTM WebAssembly worker instantiated on demand and terminated immediately upon completion or cancellation to keep initial app bundles light and RAM usage flat.',
    },
    {
      title: 'Smart Hybrid Text-Layer Short-Circuit',
      content:
        'Automatically detects existing vector text via PDF.js getTextContent() so mixed digital-plus-scan packets skip unnecessary image recognition on already-searchable pages.',
    },
    {
      title: 'Invisible Searchable PDF Layer',
      content:
        'Word bounding boxes extracted by Tesseract are mapped back into PDF CropBox coordinates using pdf-lib and Noto Sans / Noto Sans Arabic fonts at zero opacity, preserving original scan imagery.',
    },
    {
      title: 'Clamped Canvas Memory Management',
      content:
        'Each rendered page canvas is capped at 10 MP and explicitly zeroed out in memory immediately after recognition completes, preventing mobile browser tab crashes on long packets.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Make Scanned Tax Receipts & Contracts Searchable',
      description: 'Convert image-only US Letter scanner PDFs of IRS notices, invoices, and signed leases into searchable PDFs and copyable plain text.',
    },
    {
      region: 'UK',
      title: 'Digitize A4 Legal Bundles & Archive Letters',
      description: 'Extract selectable Unicode text from historical A4 paper scans locally on your machine without sending confidential correspondence to cloud OCR APIs.',
    },
    {
      region: 'Canada',
      title: 'Bilingual English + French Scan Recognition',
      description: 'Run Tesseract.js OCR with combined English + French language packs on Canadian receipts, permits, and mixed-language records.',
    },
    {
      region: 'Australia',
      title: 'Extract Text from Scanned Bills & ATO Paperwork',
      description: 'Turn photographed paperwork into editable .TXT transcripts or searchable PDF archives right inside browser RAM.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single unencrypted scanned or hybrid .pdf document.',
    sizeAndMemoryLimit: '250 MB safety limit; language traineddata cached locally in IndexedDB.',
    privacyGuarantee: 'Zero document uploads—recognition runs inside local WebAssembly.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Running OCR on upside-down or sideways pages',
      fix: 'Fix: Rotate sideways scans upright using Rotate PDF first—OCR accuracy drops dramatically on 90° or 180° rotated text.',
    },
    {
      mistake: 'Mistake: Selecting only English when recognizing bilingual or Arabic text',
      fix: 'Fix: Pick the matching language or bilingual combo (e.g. English + French or English + Arabic) before clicking Run OCR.',
    },
    {
      mistake: 'Mistake: Expecting instant recognition on a 100-page scan',
      fix: 'Fix: Use Page Range (e.g. "1-10") to process key sections first, or keep Smart Hybrid enabled so already-digital pages skip slow optical analysis.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Remove sensitive details & strip hidden OCR/XMP layers permanently.',
      path: '/banking/financial-document-privacy',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Run local Tesseract.js WebAssembly OCR across English, Arabic, Spanish, French, German & bilingual pairs',
      'Export a Searchable PDF with an invisible selectable text layer plus a plain .TXT transcript',
      'Use Smart Hybrid mode so digital pages skip optical scanning while scanned pages run OCR',
    ],
    limitations: [
      'Does not export to Microsoft Word (.docx) or Excel (.xlsx) spreadsheets—outputs Searchable PDF or .TXT',
      'First run downloads the selected public traineddata language file into browser IndexedDB cache',
      'Heavy handwritten notes or severely skewed scans produce lower confidence than clean printed text',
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
      directAnswerHeading="How Do You Make a Scanned PDF Searchable in Your Browser?"
      directAnswer="Upload a scanned PDF into PDFQuick OCR PDF, pick your language (English, Arabic, Spanish, French, German, or bilingual pairs) and Smart Hybrid or Force OCR mode, and click Recognize Text & Build Searchable PDF. A local Tesseract.js WebAssembly worker embeds selectable text underneath your scanned pages with zero document uploads."
      technicalIntro="PDFQuick performs optical character recognition locally by pairing PDF.js page rasterization with a single reusable Tesseract.js LSTM WebAssembly worker:"
    >
      <OcrPdfTool />
    </ToolLayout>
  );
};
