import React, { useEffect } from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { ImagesToPdfTool } from '../components/tools/ImagesToPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { injectFaqSchema, FaqSchemaItem } from '../lib/faqSchema';

const IMAGES_TO_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Can I mix JPG and PNG files in the same PDF?',
    answer: 'Yes! PDFQuick effortlessly combines JPG, JPEG, PNG, and WebP files into a unified multi-page document in any order you choose.',
  },
  {
    question: 'What is the "Fit to Image" page size option?',
    answer: '"Fit to Image" creates each PDF page to match the exact pixel dimensions and aspect ratio of that specific image, avoiding white borders entirely.',
  },
  {
    question: 'Can I reorder the images before converting?',
    answer: 'Yes, use the left and right arrow buttons on each image card in the preview grid to place pages in your desired sequence.',
  },
  {
    question: 'Are there limits on image resolution?',
    answer: 'Standard smartphone and digital camera photos process reliably on modern browsers. When converting many high-resolution photos at once, memory consumption increases accordingly.',
  },
  {
    question: 'Can I choose between A4 and US Letter page sizes?',
    answer: 'Yes! You can select ISO A4, ANSI US Letter, or "Fit to Image" dimensions, with customizable margin options (None, Small, or Large).',
  },
];

export const ImagesToPdfPage: React.FC = () => {
  const tool = getToolById('images-to-pdf')!;

  useEffect(() => {
    return injectFaqSchema(IMAGES_TO_PDF_FAQS, { toolId: tool.id });
  }, [tool.id]);

  const howToSteps = [
    {
      step: '1',
      title: 'Select Images',
      description: 'Upload JPG, JPEG, PNG, or WebP images from your phone, scanner, or desktop.',
    },
    {
      step: '2',
      title: 'Arrange & Configure',
      description: 'Use the arrow buttons on each thumbnail to reorder pages. Choose page size (A4, US Letter, or Fit), orientation, and margins.',
    },
    {
      step: '3',
      title: 'Convert & Download',
      description: 'Click "Convert Images to PDF". Download your cleanly formatted multi-page PDF document.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Aspect-Ratio Preserving Scaling',
      content: 'Images are automatically scaled to fit within the designated page boundaries without stretching, distortion, or pixel cropping.',
    },
    {
      title: 'Native JPEG & PNG Embedding',
      content: 'Standard JPEG files are embedded as raw discrete streams without recompression artifacts, preserving camera photo sharpness.',
    },
    {
      title: 'Color Profile Correction',
      content: 'Non-standard color spaces and WebP graphics are sanitized using an off-screen HTML5 canvas buffer with full alpha-channel support.',
    },
    {
      title: 'Configurable Page Geometry',
      content: 'Supports standardized ISO A4 (595.28 × 841.89 pt), ANSI US Letter (612 × 792 pt), or native "Fit to Image" dimensions with custom margins.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'Expense Receipts & Driver License PDFs (US Letter)',
      description: 'Turn smartphone JPG/PNG photos of paper receipts or signed checks into standardized 8.5 × 11 inch US Letter PDFs for corporate reimbursement.',
    },
    {
      region: 'UK',
      title: 'ISO A4 Proof of Identity & Utility Bills',
      description: 'Convert mobile photos of council tax bills, passports, or bank letters onto crisp UK ISO A4 sheets ready for letting agents or solicitors.',
    },
    {
      region: 'Canada',
      title: 'Medical Claims & Bilingual Permit Photos',
      description: 'Combine prescription receipts or inspection photos into one chronological PDF without uploading personal images to cloud servers.',
    },
    {
      region: 'Australia',
      title: 'Certified ID Packs & Whiteboard Notes (A4)',
      description: 'Package front-and-back ID photos or site inspection images cleanly using Fit to Image or A4 framing with balanced margins.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Multiple JPG, JPEG, PNG, or WebP images.',
    sizeAndMemoryLimit: '250 MB cumulative image queue in browser memory.',
    privacyGuarantee: 'All canvas normalization and PDF assembly occur offline in RAM.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: White borders around wide landscape diagrams on portrait A4 pages',
      fix: 'Fix: Switch Page Size to "Fit to Image" or choose Landscape orientation so every page matches your graphic proportions.',
    },
    {
      mistake: 'Mistake: Smartphone photos appearing out of chronological order',
      fix: 'Fix: Use the thumbnail reorder arrows before clicking Convert Images to PDF so receipts appear in date order.',
    },
    {
      mistake: 'Mistake: Exporting huge 48-megapixel camera RAW/JPG sets into a giant PDF',
      fix: 'Fix: Run Compress PDF after converting if your accounting or visa portal enforces a strict megabyte cap.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-pdf-form-filler',
      name: 'Financial PDF Form Filler',
      shortDescription: 'Generate US Letter or A4 USD budget & expense worksheets locally.',
      path: '/banking/financial-pdf-form-filler',
      iconName: 'FormFiller',
    },
  ];

  const capabilities = {
    canDo: [
      'Combine mixed JPG, JPEG, PNG, and WebP photos into a single PDF in browser memory',
      'Frame every image onto US Letter, ISO A4, or exact Fit-to-Image pages with margins',
      'Embed standard JPEG streams without unnecessary lossy recompression',
    ],
    limitations: [
      'Cumulative image batch size is capped at 250 MB to protect browser tab memory',
      'Does not run OCR text extraction directly (run OCR PDF afterward if searchable text is needed)',
      'Animated images or proprietary RAW formats must be saved as JPG, PNG, or WebP first',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={IMAGES_TO_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Convert JPG, PNG & WebP Photos to PDF Free?"
      directAnswer="Select one or multiple JPG, PNG, or WebP pictures in PDFQuick Images to PDF, arrange thumbnail order, choose US Letter, ISO A4, or Fit to Image framing, and click Convert Images to PDF. All canvas normalization and PDF assembly run offline inside your browser RAM."
      technicalIntro="PDFQuick converts raster pictures into standardized PDF page descriptions by embedding binary image payloads directly as XObject image dictionaries with precise coordinate transformations:"
    >
      <ImagesToPdfTool />
    </ToolLayout>
  );
};
