import React, { useEffect } from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { AddPageNumbersTool } from '../components/tools/AddPageNumbersTool';
import { getToolById } from '../lib/toolsCatalog';
import { injectFaqSchema, FaqSchemaItem } from '../lib/faqSchema';

const ADD_PAGE_NUMBERS_FAQS: FaqSchemaItem[] = [
  {
    question: 'Which page number formats and positions are supported?',
    answer: 'You can place numbers at Bottom Center, Bottom Right, Bottom Left, Top Center, or Top Right, formatted as "Page 1 of N", "Page 1", or plain digits ("1") using crisp Helvetica typography.',
  },
  {
    question: 'Can I skip numbering the cover page on US or UK business proposals?',
    answer: 'Yes. Enable "Skip cover page" to leave Page 1 blank while starting sequential numbering cleanly from Page 2 onward.',
  },
  {
    question: 'How does PDFQuick avoid cutting off numbers on US Letter, Legal, or A4 pages?',
    answer: 'Instead of assuming fixed coordinates, our engine reads each page CropBox dimensions and calculates proportional margins so numbers fit neatly inside both US Letter (8.5 x 11 in) and UK/ISO A4 sheets.',
  },
  {
    question: 'Can I start pagination at a custom number above 1 for multi-part exhibits?',
    answer: 'Yes. Adjust "Starting Page Number" to any integer starting value (such as 15 or 101) to continue numbering across split binders or court appendices.',
  },
  {
    question: 'Are contracts or legal filings uploaded when adding page numbers?',
    answer: 'No. PDFQuick embeds standard Helvetica glyphs and saves the paginated file locally in your browser without sending documents to any external server.',
  },
];

export const AddPageNumbersPage: React.FC = () => {
  const tool = getToolById('add-page-numbers')!;

  useEffect(() => {
    return injectFaqSchema(ADD_PAGE_NUMBERS_FAQS, { toolId: tool.id });
  }, [tool.id]);

  const howToSteps = [
    {
      step: '1',
      title: 'Upload Your PDF',
      description: 'Select any unencrypted PDF document (up to 250 MB), whether formatted for US Letter, Legal, or A4 printing.',
    },
    {
      step: '2',
      title: 'Customize Style & Margins',
      description: 'Pick header or footer position, label style (e.g. Page 1 of N), starting number, font size, and whether to skip Page 1.',
    },
    {
      step: '3',
      title: 'Download Paginated PDF',
      description: 'Stamp crisp vector page numbers onto every target page and download your print-ready PDF immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'CropBox-Aware Placement',
      content: 'Measures every individual page CropBox width, height, and origin offsets so mixed-size packets align accurately.',
    },
    {
      title: 'Standard Type-1 Font Embedding',
      content: 'Embeds Standard Helvetica font metrics directly, adding clean searchable text labels with negligible byte overhead.',
    },
    {
      title: 'Flexible Cover & Exhibit Rules',
      content: 'Supports custom start integers and optional Page 1 cover skipping for reports, dissertations, and legal briefs.',
    },
    {
      title: 'Offline Memory Execution',
      content: 'Runs purely in JavaScript inside your browser tab, ideal for sensitive M&A binders, HR packets, and court filings.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'US Court Exhibits & Loan Closing Binders (US Letter)',
      description: 'Stamp "Page 1 of N" footers across merged 8.5 × 11 inch legal exhibits with Skip Cover Page enabled for title sheets.',
    },
    {
      region: 'UK',
      title: 'UK Solicitor Court Bundles & Dissertations (A4)',
      description: 'Apply clean top or bottom page numbering across UK A4 academic papers and litigation bundles using CropBox-aware margins.',
    },
    {
      region: 'Canada',
      title: 'Multi-PDF Batch Numbering for Reports & Bids',
      description: 'Paginate multiple RFP proposals or audit PDFs sequentially inside your browser and download one ZIP archive.',
    },
    {
      region: 'Australia',
      title: 'Board Packs & Government Submission Indexing',
      description: 'Continue page numbering cleanly across multi-part documents by setting a custom starting integer above 1.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single or batch unencrypted .pdf files.',
    sizeAndMemoryLimit: 'Up to 250 MB total; embeds compact Helvetica Type-1 metrics.',
    privacyGuarantee: '100% client-side vector stamping with zero cloud uploads.',
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Numbering collides with an existing bottom footer logo or disclaimer',
      fix: 'Fix: Switch position to Top Right or Top Center, or adjust font size smaller before exporting.',
    },
    {
      mistake: 'Mistake: Putting "Page 1" onto the cover title page of a report',
      fix: 'Fix: Enable "Skip cover page" so Page 1 stays clean and numbering begins cleanly from Page 2.',
    },
    {
      mistake: 'Mistake: Continuing a 20-page Part 2 binder starting back at 1',
      fix: 'Fix: Set Starting Page Number to 21 (or your next continuous number) so multi-part binders match.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-pdf-form-filler',
      name: 'Financial PDF Form Filler',
      shortDescription: 'Create US Letter or A4 USD helper worksheets before paginating.',
      path: '/banking/financial-pdf-form-filler',
      iconName: 'FormFiller',
    },
  ];

  const capabilities = {
    canDo: [
      'Insert Page 1, Page 1 of N, or digit-only labels across 5 header/footer positions',
      'Align labels cleanly via CropBox geometry on US Letter (8.5 × 11 in), Legal, & ISO A4 PDFs',
      'Skip cover Page 1, begin at custom starting integers, and process batch PDFs locally',
    ],
    limitations: [
      'Uses crisp Standard Helvetica font metrics rather than custom uploaded script typefaces',
      'Stamps new page labels cleanly—does not detect or auto-erase pre-printed numbers in existing footers',
      'Password-protected PDFs must be decrypted via Unlock PDF before paginating',
    ],
  };

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={ADD_PAGE_NUMBERS_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Do You Add Page Numbers to a PDF While Skipping the Cover Page?"
      directAnswer="Load one or more PDFs into PDFQuick Add Page Numbers, pick Top or Bottom placement, choose a format (1, Page 1, or Page 1 of N), enable Skip Cover Page if desired, and click Add Page Numbers Now. CropBox-aware margins keep US Letter and A4 documents neatly paginated in browser RAM."
      technicalIntro="PDFQuick adds clean, print-ready header and footer pagination across US Letter, Legal, and ISO A4 documents using CropBox coordinate geometry:"
    >
      <AddPageNumbersTool />
    </ToolLayout>
  );
};
