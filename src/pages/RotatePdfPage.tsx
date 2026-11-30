import React, { useEffect } from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
} from '../components/ToolLayout';
import { RotatePdfTool } from '../components/tools/RotatePdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { injectFaqSchema, FaqSchemaItem } from '../lib/faqSchema';

const ROTATE_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: 'Does Rotate PDF permanently save the new page orientation?',
    answer: 'Yes. Unlike viewing rotation inside a browser PDF previewer, PDFQuick updates each target page dictionary Rotate metadata attribute inside the PDF structure and exports a newly saved PDF file that stays upright in Adobe Acrobat, macOS Preview, Windows Edge, and mobile viewers.',
  },
  {
    question: 'Can I rotate only specific sideways pages instead of the whole document?',
    answer: 'Yes. Choose "Specific Page Range" and enter individual page numbers or intervals such as "2, 4-6". Only those selected pages will turn by your chosen 90°, 180°, or 270° angle while portrait pages remain untouched.',
  },
  {
    question: 'Will rotating PDF pages reduce text sharpness or rasterize graphics?',
    answer: 'No. Page rotation modifies the page orientation flag inside the PDF catalog rather than re-encoding or screenshotting page artwork. Vector fonts, searchable text, CAD linework, and original embedded scans retain 100% of their fidelity.',
  },
  {
    question: 'Does this support both US Letter and UK A4 scanned contracts?',
    answer: 'Yes. PDFQuick preserves the native physical page dimensions (including 8.5 x 11 inch US Letter, Legal, and ISO A4 or A3 sheets) while swapping display orientation cleanly when pages are turned 90° or 270°.',
  },
  {
    question: 'Are tax forms, IDs, or legal exhibits uploaded to any server during rotation?',
    answer: 'Never. All PDF inspection and rotation happen strictly inside your local browser memory sandbox with zero cloud uploads, no account registration, and no server storage.',
  },
];

export const RotatePdfPage: React.FC = () => {
  const tool = getToolById('rotate-pdf')!;

  useEffect(() => {
    return injectFaqSchema(ROTATE_PDF_FAQS, { toolId: tool.id });
  }, [tool.id]);

  const howToSteps = [
    {
      step: '1',
      title: 'Load Your PDF Document',
      description: 'Select or drop an unencrypted PDF file (up to 250 MB). Page count is read locally in your browser without network upload.',
    },
    {
      step: '2',
      title: 'Pick Angle & Target Pages',
      description: 'Choose 90° clockwise, 180° upside down, or 270° counter-clockwise rotation for all pages or a custom page range.',
    },
    {
      step: '3',
      title: 'Download Permanently Fixed PDF',
      description: 'Click Rotate PDF Now to write updated page orientation headers and download your corrected document immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Lossless Dictionary Orientation',
      content: 'Updates the PDF /Rotate entry on target page objects in multiples of 90 degrees without re-compressing fonts or images.',
    },
    {
      title: 'Cumulative Relative Turning',
      content: 'Respects any existing page rotation angle stored in the source file and computes modulo-360 orientation accurately.',
    },
    {
      title: 'Selective Range Parsing',
      content: 'Supports single pages and closed intervals (e.g. "2, 5-8") with strict out-of-bounds validation before modifying any page.',
    },
    {
      title: 'Encrypted File Protection',
      content: 'Automatically inspects for PDF encryption dictionaries so password-protected files are flagged cleanly rather than corrupted.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'US 1099-B & Sideways Financial Schedules',
      description: 'Turn wide landscape brokerage tables or upside-down signed mortgage disclosures upright permanently for underwriters.',
    },
    {
      region: 'UK',
      title: 'UK A4 Deeds, Floorplans & Land Registry Scans',
      description: 'Rotate specific sideways architectural sheets inside mixed-orientation A4 legal bundles without touching portrait text pages.',
    },
    {
      region: 'Canada',
      title: 'Batch Rotate Multi-File Office Scans',
      description: 'Fix upside-down scanner batches across single or multiple PDFs sequentially and download clean ZIP outputs offline.',
    },
    {
      region: 'Australia',
      title: 'Fix Upside-Down Signed Agreements & IDs',
      description: 'Correct 180-degree rotated mobile scans permanently so recipients never have to turn pages manually in their PDF viewer.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single or batch unencrypted .pdf files.',
    sizeAndMemoryLimit: 'Up to 250 MB total; lossless /Rotate dictionary updates in milliseconds.',
    privacyGuarantee: 'Zero cloud processing—confidential forms remain inside local RAM.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Rotating only in a browser previewer instead of saving the PDF',
      fix: 'Fix: Viewer rotation resets as soon as the file closes. Export with PDFQuick Rotate PDF to rewrite the permanent /Rotate page flag.',
    },
    {
      mistake: 'Mistake: Rotating every page when only Page 3 is sideways',
      fix: 'Fix: Select "Specific Page Range" and enter "3" (or "3, 5-7") so upright pages remain untouched.',
    },
    {
      mistake: 'Mistake: Confusing 90° clockwise vs 270° counter-clockwise',
      fix: 'Fix: If a clockwise turn points text upside-down or the wrong way, simply re-run or pick 270° (90° counter-clockwise) before saving.',
    },
  ];

  const capabilities = {
    canDo: [
      'Permanently update /Rotate page dictionary flags by 90°, 180°, or 270° losslessly',
      'Rotate all pages or target specific ranges across single PDFs or sequential batches',
      'Keep searchable vector text, US Letter, Legal, and ISO A4 print dimensions intact',
    ],
    limitations: [
      'Rotates in strict 90-degree orthogonal increments (does not auto-deskew 2° crooked scans)',
      'Password-protected PDFs must be decrypted locally using Unlock PDF first',
      'Cumulative single-file or batch queue size is capped at 250 MB in browser RAM',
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
      directAnswerHeading="How Do You Permanently Rotate PDF Pages in Your Browser?"
      directAnswer="Upload one or more PDFs into PDFQuick Rotate PDF, select 90° clockwise, 180°, or 270° counter-clockwise for all pages or a custom range, and click Rotate PDF Now. PDFQuick writes the updated /Rotate page metadata directly into a fresh lossless PDF without server uploads."
      technicalIntro="PDFQuick permanently rotates scanned forms, wide financial spreadsheets, and upside-down pages by modifying page orientation dictionaries in memory:"
    >
      <RotatePdfTool />
    </ToolLayout>
  );
};
