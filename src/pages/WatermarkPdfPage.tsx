import React, { useEffect } from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { WatermarkPdfTool } from '../components/tools/WatermarkPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { injectFaqSchema, FaqSchemaItem } from '../lib/faqSchema';

const WATERMARK_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'What presets and layout options can I use to watermark a PDF?',
    answer: 'Use one-click presets like CONFIDENTIAL, DRAFT, COPY, or DO NOT DISTRIBUTE—or type any custom phrase up to 80 characters. Choose Diagonal 45°, Centered Horizontal, or a Tiled 2x3 repeating grid with custom opacity, size, and color.',
  },
  {
    question: 'Will long watermark phrases get cut off at page edges?',
    answer: 'No. PDFQuick measures text width against your chosen page CropBox span and automatically scales oversized phrases so diagonal or centered stamps fit cleanly within margins.',
  },
  {
    question: 'Can I apply a watermark to just the first few pages or specific exhibits?',
    answer: 'Yes. Switch between All Pages and Specific Page Range (for example "1-3, 8") so title pages or drafts receive stamps while finalized signature sheets stay clean.',
  },
  {
    question: 'Does text stay readable underneath the watermark?',
    answer: 'Yes. Adjustable transparency (from 15% to 65% opacity) keeps underlying financial figures, clauses, and CAD diagrams clearly legible behind your watermark.',
  },
  {
    question: 'Are proprietary proposals or NDAs sent to a cloud API during stamping?',
    answer: 'Never. All font embedding, transparency alpha compositing, and PDF serialization happen inside your local browser RAM with zero server uploads.',
  },
];

export const WatermarkPdfPage: React.FC = () => {
  const tool = getToolById('watermark-pdf')!;

  useEffect(() => {
    return injectFaqSchema(WATERMARK_PDF_FAQS, { toolId: tool.id });
  }, [tool.id]);

  const howToSteps = [
    {
      step: '1',
      title: 'Load Document',
      description: 'Select an unencrypted PDF (up to 250 MB) from your device or test immediately with our sample contract.',
    },
    {
      step: '2',
      title: 'Enter Text & Appearance',
      description: 'Pick a preset or type your custom watermark label, then set diagonal, centered, or tiled layout, ink color, size, and opacity.',
    },
    {
      step: '3',
      title: 'Stamp & Download',
      description: 'Apply vector HelveticaBold stamps across all pages or selected ranges and save your watermarked PDF locally.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Vector Alpha Compositing',
      content: 'Draws semi-transparent HelveticaBold vector text directly over PDF page content without rasterizing crisp typography.',
    },
    {
      title: 'Auto-Fit Span Protection',
      content: 'Measures text metrics against each page diagonal or horizontal width and scales long strings so text stays inside margins.',
    },
    {
      title: 'Three Structural Layouts',
      content: 'Supports single 45° diagonal stamps, centered horizontal overlays, and repeating 2x3 tiled grids across US Letter and A4 sheets.',
    },
    {
      title: 'Selective Page Targeting',
      content: 'Stamp entire packets or limit watermarks strictly to draft sections using validated page interval syntax.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'US Rental, Lender & NDA Draft Watermarks',
      description: 'Stamp "FOR MORTGAGE UNDERWRITING ONLY" or "CONFIDENTIAL" across US Letter bank statements and contracts without exposing files to third-party servers.',
    },
    {
      region: 'UK',
      title: 'UK Solicitor Drafts & Intellectual Property Proofs',
      description: 'Mark UK A4 legal drafts or creative proofs with "DRAFT" or copyright notices at clean 25%–35% opacity.',
    },
    {
      region: 'Canada',
      title: 'Batch Watermark Client Deliverables Locally',
      description: 'Apply consistent recipient-specific diagonal or tiled watermarks across multiple PDFs in one browser queue.',
    },
    {
      region: 'Australia',
      title: 'Protect Shared Quotes & Financial Exhibits',
      description: 'Label sensitive tender bids or proof-of-funds PDFs "COPY – DO NOT DISTRIBUTE" while keeping numbers crisp and readable.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single or batch unencrypted .pdf files.',
    sizeAndMemoryLimit: 'Up to 250 MB; supports custom text up to 80 characters.',
    privacyGuarantee: 'Zero uploads—unwatermarked originals stay strictly in local RAM.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Thinking a visual watermark hides or deletes sensitive text underneath',
      fix: 'Fix: Watermarks are designed to label ownership—not hide data. To permanently destroy sensitive numbers, use Redact Sensitive PDF Info.',
    },
    {
      mistake: 'Mistake: Setting opacity too high so dark ink blocks small spreadsheet figures',
      fix: 'Fix: Keep opacity between 20% and 35% with slate or blue ink so diagonal stamps remain clear without obscuring numbers.',
    },
    {
      mistake: 'Mistake: Stamping signed final pages when only draft body pages need marking',
      fix: 'Fix: Switch to Specific Page Range to stamp only selected pages.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Permanently black out confidential text & scrub Metadata/XMP offline.',
      path: '/banking/financial-document-privacy',
      iconName: 'PrivacyRedact',
    },
  ];

  const capabilities = {
    canDo: [
      'Apply CONFIDENTIAL, DRAFT, COPY, or custom text up to 80 characters locally',
      'Choose 45° diagonal, centered horizontal, or 2×3 tiled layouts with opacity (15%–65%)',
      'Stamp all pages or selected page ranges across single PDFs or batch ZIP downloads',
    ],
    limitations: [
      'Visual text watermarks label ownership—they do not erase or obscure underlying text (use Redaction to destroy PII)',
      'Draws text stamps using HelveticaBold vector ink rather than custom uploaded PNG logo stamps',
      'Encrypted files require local decryption in Unlock PDF prior to watermarking',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={WATERMARK_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Add a Confidential or Custom Text Watermark to a PDF Free?"
      directAnswer="Open PDFQuick Watermark PDF, select an unencrypted PDF (or batch), choose a preset like CONFIDENTIAL or DRAFT (or type custom text), adjust diagonal, centered, or tiled layout and opacity, and export. Vector text watermarks composite directly in browser memory with zero server uploads."
      technicalIntro="PDFQuick stamps semi-transparent vector text overlays across single or multi-page documents strictly inside browser memory:"
    >
      <WatermarkPdfTool />
    </ToolLayout>
  );
};
