import React from 'react';
import { ToolLayout } from '../components/ToolLayout';
import { RepairPdfTool } from '../components/tools/RepairPdfTool';
import { getToolById } from '../lib/toolsCatalog';

export const RepairPdfPage: React.FC = () => {
  const tool = getToolById('repair-pdf')!;

  return (
    <ToolLayout
      tool={tool}
      directAnswerHeading="How do you repair a damaged PDF locally without uploading it?"
      directAnswer="Drop your broken or unreadable PDF into PDFQuick Repair PDF and click Repair PDF Now. Client-side qpdf WebAssembly scans the document structure, rebuilds damaged cross-reference (XRef) tables and trailers, and saves a clean copy inside browser RAM."
      howToSteps={[
        {
          step: '1',
          title: 'Select or drop the damaged PDF',
          description:
            'Add a corrupted or non-opening PDF (or load our broken-XRef sample PDF) directly into local browser memory.',
        },
        {
          step: '2',
          title: 'Choose a recovery mode',
          description:
            'Pick QPDF Recovery (recommended for broken XRef tables), Repair + Linearize, or Clean Page Rebuild in Web Worker.',
        },
        {
          step: '3',
          title: 'Review diagnostics and download',
          description:
            'Inspect any resolved qpdf structural warnings, verify page count, and save the repaired PDF locally.',
        },
      ]}
      useCases={[
        {
          region: 'Global',
          title: 'Recover partially downloaded or email-mangled PDFs',
          description:
            'Rebuild missing trailers and shifted byte offsets on documents that fail to open in Preview or Chrome.',
        },
        {
          region: 'US',
          title: 'Fix court & portal submission rejections',
          description:
            'Normalize non-standard XRef indexes and linearized headers before e-filing legal or tax packets.',
        },
        {
          region: 'UK',
          title: 'Repair archived A4 receipts & scanned invoices',
          description:
            'Reconstruct damaged indirect object tables from older multifunction scanner exports locally.',
        },
        {
          region: 'Canada',
          title: 'Preserve multilingual & financial tables offline',
          description:
            'Repair structure without rasterizing selectable text, Arabic fonts, or vector spreadsheets.',
        },
      ]}
      specsSummary={{
        supportedInputs: 'One unencrypted .pdf file with an intact %PDF- header signature.',
        sizeAndMemoryLimit:
          'Unified 4x browser RAM guard: up to 150-250 MB on desktop (600-1000 MB RAM) and 40-80 MB on mobile (160-320 MB RAM).',
        privacyGuarantee:
          '100% local qpdf WebAssembly / Web Worker execution with instant Cancel and zero cloud uploads.',
      }}
      capabilities={{
        canDo: [
          'Reconstruct damaged cross-reference (XRef) tables and missing PDF trailers using qpdf WebAssembly',
          'Re-index orphaned objects and optionally linearize streams for fast browser viewing',
          'Cleanly salvage readable page objects into a fresh PDF container via Web Worker rebuild mode',
        ],
        limitations: [
          'Severely truncated files, zeroed-out streams, or missing %PDF- binary headers cannot always be recovered if raw data is gone',
          'Password-encrypted files must be unlocked first via Unlock PDF before repair can inspect or rewrite objects',
        ],
      }}
      technicalIntro="Repair PDF combines qpdf WebAssembly structural recovery with an optional pdf-lib Worker page rebuild path inside browser RAM:"
      technicalDetails={[
        {
          title: 'qpdf WebAssembly XRef Reconstruction',
          content:
            'Scans indirect object markers (obj/endobj) when the cross-reference table or startxref offset is wrong, building a fresh valid index.',
        },
        {
          title: 'Exit-Code & Warning Transparency',
          content:
            'Displays qpdf exit codes (0 clean or 3 recovered with warnings) alongside raw stderr warnings resolved during repair.',
        },
        {
          title: 'Lossless Vector Preservation',
          content:
            'Rebuilds internal PDF indexing without flattening vector graphics, text, or fonts to images.',
        },
        {
          title: '4x Memory Guard & Instant Worker Cancel',
          content:
            'Enforces device-aware RAM limits before loading large buffers and terminates qpdf/Worker immediately on Cancel.',
        },
      ]}
      troubleshooting={[
        {
          mistake: 'Trying to repair a password-locked PDF directly',
          fix: 'Unlock the PDF locally in Unlock PDF first so qpdf can inspect and reconstruct internal object streams.',
        },
        {
          mistake: 'Uploading a file whose %PDF- binary header was overwritten or truncated to 0 KB',
          fix: 'No PDF repair engine can invent missing bytes; verify the original download source or re-export the document.',
        },
        {
          mistake: 'A viewer still complains about malformed content streams after XRef repair',
          fix: 'Switch to Clean Page Rebuild (Worker) mode to copy surviving pages into a fresh PDF catalog.',
        },
      ]}
      faqs={[
        {
          question: 'What types of PDF corruption can Repair PDF fix locally?',
          answer:
            'It fixes broken cross-reference (XRef) tables, invalid startxref offsets, missing EOF trailers, and recoverable object stream indexing errors when the underlying page data is still intact.',
        },
        {
          question: 'Can every corrupted PDF file be repaired 100% of the time?',
          answer:
            'No. Files missing their binary %PDF- header, truncated mid-transfer, or containing overwritten raw content streams cannot be reconstructed once underlying bytes are gone.',
        },
        {
          question: 'Does repairing a PDF convert text into flat images?',
          answer:
            'No. qpdf WebAssembly and clean page rebuild rewrite PDF structure losslessly, keeping text searchable and selectable.',
        },
        {
          question: 'Are damaged contracts or statements sent to an external server?',
          answer:
            'Never. Both qpdf WebAssembly and the Web Worker rebuild run 100% offline in your browser memory with zero network uploads.',
        },
      ]}
    >
      <RepairPdfTool />
    </ToolLayout>
  );
};
