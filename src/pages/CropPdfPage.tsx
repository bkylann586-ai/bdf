import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { CropPdfTool } from '../components/tools/CropPdfTool';
import { getToolById } from '../lib/toolsCatalog';

export const CropPdfPage: React.FC = () => {
  const tool = getToolById('crop-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Your PDF Locally',
      description: 'Drop 1 unencrypted PDF file into the workspace. Page dimensions and previews render inside local browser RAM.',
    },
    {
      step: '2',
      title: 'Drag Crop Handles or Enter Margins',
      description: 'Drag the blue crop edges on the live canvas preview or type Top, Right, Bottom, and Left trims in PDF points (pt) or percent (%).',
    },
    {
      step: '3',
      title: 'Crop & Download Losslessly',
      description: 'Apply the crop to all pages or a custom range inside a cancellable Web Worker while keeping all text and vector fonts selectable.',
    },
  ];

  const useCases = [
    {
      region: 'US' as const,
      title: 'US Letter Shipping Labels & Bank Statements',
      description: 'Trim excessive blank printer margins around US Letter receipts, shipping labels, and financial statement downloads.',
    },
    {
      region: 'UK' as const,
      title: 'UK A4 Academic Papers & Court Bundles',
      description: 'Remove wide white borders or running headers/footers on two-up A4 journal scans for cleaner tablet reading.',
    },
    {
      region: 'Canada' as const,
      title: 'Canadian Lease & Invoice Trimming',
      description: 'Standardize wide scanned invoice sheets or bilingual forms by trimming uneven scanner edges locally.',
    },
    {
      region: 'Australia' as const,
      title: 'Australian Utility & Tax Receipts',
      description: 'Frame multi-receipt scan sheets tightly around key statement figures without re-encoding or uploading.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Vector-Preserving CropBox & MediaBox Update',
      content: 'Updates both PDF MediaBox and CropBox directly using pdf-lib inside an isolated Web Worker—never rasterizing text to JPEG images.',
    },
    {
      title: 'Page-Rotation Coordinate Awareness',
      content: 'Automatically accounts for /Rotate (0°, 90°, 180°, 270°) so Top, Right, Bottom, and Left insets always match what you see visually.',
    },
    {
      title: 'Points (pt) & Percentage (%) Precision',
      content: 'Switch seamlessly between 1/72-inch PDF points for exact print trims and percentage insets for mixed page sizes.',
    },
    {
      title: '4× Memory Guard & Instant Worker Cancel',
      content: 'Verifies estimated memory headroom before starting and supports immediate Web Worker termination mid-task.',
    },
  ];

  const faqs = [
    {
      question: 'Does cropping a PDF turn text into an image?',
      answer: 'No. PDFQuick updates the page MediaBox and CropBox cleanly, so text remains sharp, searchable, and selectable.',
    },
    {
      question: 'Can I crop only specific pages instead of the whole document?',
      answer: 'Yes. Toggle Apply Crop To from All Pages to Specific Pages and enter intervals such as 1, 3-5.',
    },
    {
      question: 'How does Crop PDF handle rotated landscape or upside-down pages?',
      answer: 'The worker reads each page rotation matrix so visual Top, Right, Bottom, and Left trims map accurately even on 90°, 180°, or 270° rotated pages.',
    },
    {
      question: 'Does my PDF get uploaded to a server during cropping?',
      answer: 'No. Preview rendering and PDF box updates run strictly in your local browser memory with zero network uploads.',
    },
  ];

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How Do You Crop Margins on a PDF Locally Without Losing Text Quality?"
      directAnswer="Open PDFQuick Crop PDF, load your PDF locally, drag the interactive crop handles or type Top/Right/Bottom/Left values in points (pt) or percentage (%), pick All Pages or a range, and click Crop PDF Now. Your Web Worker updates the PDF page boxes losslessly inside browser RAM."
      howToSteps={howToSteps}
      useCases={useCases}
      specsSummary={{
        supportedInputs: '1 unencrypted .pdf file (A4, US Letter, Legal, rotated, or mixed sizes).',
        sizeAndMemoryLimit: 'Aligned with 4× browser RAM guard: up to 150–250 MB on desktop (600–1000 MB RAM) and 40–80 MB on mobile (160–320 MB RAM).',
        privacyGuarantee: '100% client-side execution inside an isolated Web Worker; zero uploads.',
      }}
      capabilities={{
        canDo: [
          'Interactive PDF.js visual crop box with 8 corner/edge drag handles',
          'Exact margin entry in PDF points (pt) or percentages (%) with 1-click presets',
          'Lossless rotation-aware MediaBox & CropBox updates for all pages or custom ranges',
        ],
        limitations: [
          'CropBox trimming hides outer content visually but does not permanently erase underlying hidden objects (use Redact PDF to scrub sensitive elements)',
          'Encrypted PDFs must be unlocked first via Unlock PDF',
        ],
      }}
      technicalIntro="Crop PDF pairs interactive PDF.js visual previews with rotation-aware pdf-lib CropBox and MediaBox trimming inside a Web Worker:"
      technicalDetails={technicalDetails}
      troubleshooting={[
        {
          mistake: 'Crop margins exceed page width or height',
          fix: 'Reduce opposing margins so at least 24 pt width and height remain visible on the smallest target page.',
        },
        {
          mistake: 'Need to permanently destroy content outside the cropped frame',
          fix: 'Note that PDF CropBox adjusts the visible viewport; use Redact PDF first if sensitive text sits in the margin.',
        },
        {
          mistake: 'Cropping fails on a password-protected document',
          fix: 'Unlock the PDF locally with Unlock PDF before cropping its margins.',
        },
      ]}
      faqs={faqs}
    >
      <CropPdfTool />
    </ToolLayout>
  );
};
