import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { ComparePdfsTool } from '../components/tools/ComparePdfsTool';
import { getToolById } from '../lib/toolsCatalog';

export const ComparePdfsPage: React.FC = () => {
  const tool = getToolById('compare-pdfs')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Load Two PDF Revisions',
      description: 'Place the base PDF in Document A and the revised copy in Document B inside local browser RAM.',
    },
    {
      step: '2',
      title: 'Inspect Text & Visual Diffs',
      description: 'Run the Web Worker comparison to review line-by-line additions/removals or switch to Visual Pixel Diff side-by-side canvases.',
    },
    {
      step: '3',
      title: 'Filter & Export Report',
      description: 'Filter to modified pages only or export a structured .txt diff summary locally with zero server uploads.',
    },
  ];

  const useCases = [
    {
      region: 'US' as const,
      title: 'US Contract Redlines & Closing Packets',
      description: 'Verify fee, clause, or date edits between draft and final signature-ready agreements before signing.',
    },
    {
      region: 'UK' as const,
      title: 'UK Policy & Regulatory Revisions',
      description: 'Compare annual ISO A4 policy handbooks and identify modified pages instantly across multi-page filings.',
    },
    {
      region: 'Canada' as const,
      title: 'Canadian Procurement & RFP Addenda',
      description: 'Track clause additions or removals across tender versions privately on your laptop without cloud leaks.',
    },
    {
      region: 'Australia' as const,
      title: 'Australian Financial Report Audits',
      description: 'Cross-check restated numbers and footnote revisions side-by-side visually using Pixel Difference highlighting.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Isolated Web Worker Text Diff',
      content: 'Extracts text items grouped by vertical coordinate line order inside a background Worker and computes line-level additions and removals.',
    },
    {
      title: 'Client-Side Canvas Pixel Diff',
      content: 'Renders matching page viewports onto off-screen/visible canvases and computes per-pixel RGB deltas to highlight visual layout shifts or scanned edits.',
    },
    {
      title: 'Zero-Inline-Style Architecture',
      content: 'Structured diff rows and responsive canvases render strictly through static stylesheets in full compliance with strict CSP.',
    },
    {
      title: '4× Memory Guard & Instant Cancel',
      content: 'Validates combined file size headroom across Document A and B and terminates background comparison workers immediately on cancel.',
    },
  ];

  const faqs = [
    {
      question: 'Does Compare PDFs detect visual layout changes on scanned documents?',
      answer: 'Yes. Switch to the Visual Pixel Diff tab after running comparison to compare Document A and Document B side-by-side with a red pixel-difference heatmap.',
    },
    {
      question: 'Can I filter the results to see only pages that actually changed?',
      answer: 'Yes. Click Only Modified Pages to hide identical pages and focus directly on revised sections.',
    },
    {
      question: 'Are my confidential contract drafts uploaded to compare them?',
      answer: 'No. Text extraction, line diffing, canvas rendering, and summary export execute 100% locally in your browser memory.',
    },
    {
      question: 'Can I compare two PDFs with different page counts?',
      answer: 'Yes. Extra pages present only in Document B are labeled Added in B, and pages missing from Document B are shown as Only in A.',
    },
  ];

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How Do You Compare Two PDF Documents Privately Without Uploads?"
      directAnswer="Open PDFQuick Compare PDFs, select Document A and Document B locally, and run the Web Worker comparison to inspect page-by-page line diffs or side-by-side Canvas pixel differences completely offline."
      howToSteps={howToSteps}
      useCases={useCases}
      specsSummary={{
        supportedInputs: '2 unencrypted .pdf documents (Document A and Document B).',
        sizeAndMemoryLimit: 'Combined 4× RAM guard: up to 150–250 MB total on desktop and 40–80 MB total on mobile.',
        privacyGuarantee: '100% browser RAM and Web Worker execution; zero uploads.',
      }}
      capabilities={{
        canDo: [
          'Page-by-page line additions, removals, and modified-page summary counts',
          'Interactive side-by-side Canvas view with live pixel-difference percentage map',
          'Downloadable plain-text (.txt) summary report and instant page-change filter',
        ],
        limitations: [
          'Scanned image-only PDFs contain no text layer for line diffing (use the Visual Pixel Diff view or run OCR PDF first)',
          'Encrypted PDFs must be unlocked first via Unlock PDF',
        ],
      }}
      technicalIntro="Compare PDFs pairs isolated Web Worker text extraction with HTML5 Canvas pixel comparison directly inside your browser:"
      technicalDetails={technicalDetails}
      troubleshooting={[
        {
          mistake: 'Text Diff reports zero lines on scanned PDFs',
          fix: 'Scanned PDFs have no embedded text layer; switch to Visual Pixel Diff (Canvas) or run OCR PDF first.',
        },
        {
          mistake: 'Comparing Document A and B in reverse order',
          fix: 'Click Swap A ↔ B above the file slots to invert additions and removals cleanly.',
        },
        {
          mistake: 'One or both PDFs are password-protected',
          fix: 'Decrypt protected files first with PDFQuick Unlock PDF before loading them here.',
        },
      ]}
      faqs={faqs}
    >
      <ComparePdfsTool />
    </ToolLayout>
  );
};
