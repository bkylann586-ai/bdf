import { BankingServiceMeta, UsBankGuide, UsBankSlug } from '../types';

export const BANKING_SERVICES: BankingServiceMeta[] = [
  {
    id: 'bank-statement-merger',
    number: 1,
    name: 'Bank Statement Merger',
    shortDescription:
      'Combine 2 to 24 monthly checking, savings, or credit card PDFs into one underwriting-ready packet in chronological order.',
    status: 'active',
    primaryPath: '/merge-pdf',
    linkedToolIds: ['merge-pdf'],
    usUseCases: [
      'US 60-day mortgage checking and savings statement packets',
      'SBA 7(a) & business line-of-credit applications',
      'CPA tax year consolidation across checking and credit accounts',
    ],
    keywords: [
      'bank statement merger',
      'combine bank statements',
      'merge checking statements',
      'mortgage statement packet',
      'underwriting pdf',
      'chase',
      'bank of america',
      'wells fargo',
      'citi',
      'us bank',
    ],
  },
  {
    id: 'bank-statement-splitter',
    number: 2,
    name: 'Bank Statement Splitter',
    shortDescription:
      'Isolate a specific statement month, transaction page, or tax summary out of multi-month financial PDF packets.',
    status: 'active',
    primaryPath: '/split-pdf',
    linkedToolIds: ['split-pdf'],
    usUseCases: [
      'Separating annual consolidated 12-month statements by billing cycle',
      'Extracting proof-of-deposit or wire confirmation pages for escrow',
      'Removing multi-account sections before sharing single-account records',
    ],
    keywords: [
      'bank statement splitter',
      'split annual bank statement',
      'extract deposit page',
      'separate account statement',
      'escrow proof',
    ],
  },
  {
    id: 'bank-statement-compressor',
    number: 3,
    name: 'Bank Statement Compressor',
    shortDescription:
      'Reduce oversized scanned statements and check-image PDFs to satisfy US mortgage portal and lender upload limits.',
    status: 'active',
    primaryPath: '/compress-pdf',
    linkedToolIds: ['compress-pdf'],
    usUseCases: [
      'Fitting scanned statements under strict lender portal upload limits',
      'Shrinking check-image heavy business bank statements',
      'Keeping legible text while stripping bloated embedded scanner overhead',
    ],
    keywords: [
      'bank statement compressor',
      'compress financial pdf',
      'lender upload limit',
      'reduce bank pdf size',
      'shrink scanned statement',
    ],
  },
  {
    id: 'financial-pdf-organizer',
    number: 4,
    name: 'Financial PDF Organizer',
    shortDescription:
      'Sort out-of-order statement pages chronologically, reverse duplex scans, or delete blank disclosure and marketing inserts.',
    status: 'active',
    primaryPath: '/reorder-pdf-pages',
    linkedToolIds: ['reorder-pdf-pages', 'delete-pdf-pages'],
    secondaryLinks: [
      { label: 'Delete Unwanted Pages', path: '/delete-pdf-pages' },
      { label: 'Reorder & Reverse Pages', path: '/reorder-pdf-pages' },
    ],
    usUseCases: [
      'Deleting "This page intentionally left blank" and card promo inserts',
      'Arranging January-to-December statements in chronological sequence',
      'Removing non-essential disclosure appendices before audit submission',
    ],
    keywords: [
      'financial pdf organizer',
      'remove blank bank statement pages',
      'reorder financial pdf',
      'delete bank disclosure page',
      'chronological statements',
    ],
  },
  {
    id: 'bank-document-converter',
    number: 5,
    name: 'Bank Document Converter',
    shortDescription:
      'Convert smartphone photos of paper checks, wire receipts, and W-2/1099 slips into US Letter PDFs—or export PDF pages as images.',
    status: 'active',
    primaryPath: '/images-to-pdf',
    linkedToolIds: ['images-to-pdf', 'pdf-to-images'],
    secondaryLinks: [
      { label: 'Photos & Receipts to PDF', path: '/images-to-pdf' },
      { label: 'Statement Pages to PNG/JPG', path: '/pdf-to-images' },
    ],
    usUseCases: [
      'Converting receipt & cashier-check photos into US Letter 8.5 x 11 in PDFs',
      'Turning paper deposit slips into multi-page expense documentation',
      'Exporting crisp PNG previews of specific statement charts or schedules',
    ],
    keywords: [
      'bank document converter',
      'receipts to pdf',
      'check photo to pdf',
      'us letter financial pdf',
      'statement to png',
      '1099 jpg to pdf',
    ],
  },
  {
    id: 'financial-pdf-watermark',
    number: 6,
    name: 'Financial PDF Watermark',
    shortDescription:
      'Stamp "CONFIDENTIAL", "FOR LENDER REVIEW ONLY", or "COPY" across sensitive statements and tax exhibits before external sharing.',
    status: 'active',
    primaryPath: '/watermark-pdf',
    linkedToolIds: ['watermark-pdf'],
    usUseCases: [
      'Marking statements strictly for landlord or mortgage broker review',
      'Labeling draft P&L schedules as "DRAFT – UNAUDITED"',
      'Applying recipient-specific diagonal stamps to deter unauthorized reuse',
    ],
    keywords: [
      'financial pdf watermark',
      'watermark bank statement',
      'confidential statement stamp',
      'draft financial report watermark',
      'lender copy stamp',
    ],
  },
  {
    id: 'financial-pdf-page-numbering',
    number: 7,
    name: 'Financial PDF Page Numbering',
    shortDescription:
      'Add sequential "Page 1 of N" numbering across US Letter financial exhibits, loan binders, and CPA audit workpapers.',
    status: 'active',
    primaryPath: '/add-page-numbers',
    linkedToolIds: ['add-page-numbers'],
    usUseCases: [
      'Indexing multi-statement loan packages and due-diligence binders',
      'Paginating CPA audit schedules while skipping the cover transmittal page',
      'Formatting exhibits cleanly on US Letter and UK/ISO A4 paper sizes',
    ],
    keywords: [
      'financial pdf page numbering',
      'number loan binder pdf',
      'bates style page numbering',
      'audit packet pagination',
      'page n of total',
    ],
  },
  {
    id: 'bank-document-rotator',
    number: 8,
    name: 'Bank Document Rotator',
    shortDescription:
      'Fix sideways landscape transaction tables, 1099 forms, and upside-down check scans permanently by 90°, 180°, or 270°.',
    status: 'active',
    primaryPath: '/rotate-pdf',
    linkedToolIds: ['rotate-pdf'],
    usUseCases: [
      'Turning wide landscape 1099-B brokerage or year-end interest summaries upright',
      'Correcting upside-down mobile scanner feeds of signed loan disclosures',
      'Rotating only landscape appendix pages inside a mixed-orientation packet',
    ],
    keywords: [
      'bank document rotator',
      'rotate 1099 pdf',
      'rotate landscape bank statement',
      'fix sideways check scan',
      'permanent pdf rotation',
    ],
  },
  {
    id: 'financial-pdf-form-filler',
    number: 9,
    name: 'Financial PDF Form Filler',
    shortDescription:
      'Fill out Personal Financial, Income & Expense, Monthly Budget, Business Financial, and Beneficiary helper worksheets locally and export print-ready US Letter or A4 PDFs.',
    status: 'active',
    primaryPath: '/banking/financial-pdf-form-filler',
    linkedToolIds: [],
    secondaryLinks: [
      { label: 'Inspect Field Schemas', path: '/banking/financial-templates' },
    ],
    usUseCases: [
      'Preparing Personal Financial Information & Net Worth worksheets in USD',
      'Building print-ready US Letter or A4 Income & Expense and Monthly Budget PDFs',
      'Organizing Business P&L and Beneficiary allocation worksheets strictly in browser RAM',
    ],
    keywords: [
      'financial pdf form filler',
      'personal financial statement helper',
      'income and expense template',
      'monthly budget pdf',
      'business financial form',
      'beneficiary information template',
      'usd worksheet',
      'us letter pdf',
    ],
  },
  {
    id: 'financial-document-privacy',
    number: 10,
    name: 'Secure Redaction (pages are flattened to images)',
    shortDescription:
      'Permanent pixel redaction and Metadata/XMP scrubbing: preview PDF pages, black out sensitive regions by rasterizing pages to images (disabling text selection on flattened pages and adjusting file size by chosen DPI), and verify zero extractable text.',
    status: 'active',
    primaryPath: '/redact-pdf',
    linkedToolIds: [],
    secondaryLinks: [
      { label: 'Delete Whole Pages', path: '/delete-pdf-pages' },
    ],
    usUseCases: [
      'Destroying account suffixes, addresses, or sensitive lines visually and structurally (NOT cosmetic overlays)',
      'Scrubbing Author, Title, Creator, timestamps, annotations, and XMP streams',
      'Comparing Before vs After previews with automated post-export verification',
    ],
    keywords: [
      'financial document privacy tools',
      'true pdf redaction',
      'remove account number pdf',
      'scrub pdf metadata',
      'xmp scrubber',
      'destructive redaction',
      'pdf redaction privacy',
    ],
  },
];

export const US_BANK_GUIDES: UsBankGuide[] = [
  {
    slug: 'chase',
    path: '/banking/us-banks#chase',
    bankName: 'Chase',
    legalEntityNote:
      'Independent user workflow guide for PDFs downloaded by JPMorgan Chase Bank, N.A. customers. PDFQuick is not affiliated with, endorsed by, or integrated with Chase.',
    headline: 'Preparing & Organizing Chase Bank Statement PDFs Locally',
    metaTitle: 'Chase Statement PDF Guide – Merge & Organize | PDFQuick',
    metaDescription:
      'Independent privacy-first guide to merging, trimming, redacting, and unlocking Chase checking, savings, and Sapphire/Ink credit card PDF statements locally.',
    overview:
      'Chase checking, savings, and Sapphire or Ink cardholders frequently download individual monthly statement PDFs alongside combined relationship summaries and annual 1099-INT PDFs. Preparing a 60-day US mortgage packet or rental application means assembling consecutive monthly statements chronologically, removing unneeded trailing disclosure sheets when permitted, and blacking out sensitive numbers strictly in browser RAM.',
    commonStatementTasks: [
      'Combining 2 to 6 consecutive Chase checking and savings statement PDFs chronologically for mortgage or lease underwriting',
      'Stripping trailing Chase legal notice, fee-change, and card-benefit insert pages when sharing internal CPA binders',
      'Removing owner-only permission locks on downloaded statements locally via Unlock PDF before merging multiple months',
      'Permanently blacking out full account numbers, routing digits, or home addresses via Secure Redaction (pages are flattened to images) before sharing personal copies—never altering balances or figures',
    ],
    recommendedWorkflows: [
      {
        title: 'Build 60-Day Chronological Underwriting Packet',
        description: 'Order two or three consecutive Chase checking and savings PDFs chronologically into one combined PDF with zero server uploads.',
        toolPath: '/merge-pdf',
        toolLabel: 'Open Merge PDF',
      },
      {
        title: 'Strip Trailing Disclosures & Blank Sheets',
        description: 'Exclude trailing boilerplate notice pages or blank separator sheets while keeping every transaction page intact.',
        toolPath: '/delete-pdf-pages',
        toolLabel: 'Open Delete PDF Pages',
      },
      {
        title: 'Black Out Account Numbers Before Rental Review',
        description: 'Destructively redact sensitive account identifiers and scrub XMP metadata before sending proof-of-funds to landlords.',
        toolPath: '/redact-pdf',
        toolLabel: 'Open Privacy & Redact PDF',
      },
    ],
    viewerUnlockTip:
      'If a downloaded Chase PDF shows an owner-permission restriction (such as assembly or printing limits) when loading in Merge or Delete Pages, decrypt your authorized copy locally with PDFQuick Unlock PDF (/unlock-pdf) using your valid password—or leave the password blank when only owner restrictions are present—before assembling your packet.',
    faqs: [
      {
        question: 'Does PDFQuick connect to my Chase online banking login?',
        answer: 'No. PDFQuick never asks for Chase usernames, passwords, account numbers, or Plaid/Open Banking credentials. You only work locally in your browser with PDF files you already downloaded onto your device.',
      },
      {
        question: 'How do I combine 3 months of Chase checking and savings statements into one PDF?',
        answer: 'Download each monthly statement PDF from your Chase account, open PDFQuick Merge PDF, arrange the files in chronological order using the sequence arrows, and click Merge PDFs Now inside browser memory.',
      },
      {
        question: 'Can I remove trailing general terms pages from a Chase statement packet?',
        answer: 'Note that mortgage underwriters typically require all numbered pages of an official statement. When preparing internal tax binders or landlord summaries where trimming is permitted, use Delete PDF Pages to omit trailing notice pages.',
      },
      {
        question: 'Why did Merge PDF reject a permission-locked Chase PDF?',
        answer: 'Standard PDF editing tools skip encrypted or permission-locked trailers to prevent file corruption. Run your authorized file through PDFQuick Unlock PDF first (locally via qpdf WebAssembly) to remove permission flags before merging.',
      },
      {
        question: 'How do I hide my full Chase account number before sending proof of income to a landlord?',
        answer: 'Use Financial Document Privacy Redaction to draw blackout boxes over the account number and scrub metadata. Unlike drawing a cosmetic rectangle, PDFQuick flattens and rebuilds redacted pages so underlying characters cannot be copied.',
      },
    ],
  },
  {
    slug: 'bank-of-america',
    path: '/banking/us-banks#bank-of-america',
    bankName: 'Bank of America',
    legalEntityNote:
      'Independent user workflow guide for PDFs downloaded by Bank of America, N.A. customers. PDFQuick is not affiliated with, endorsed by, or integrated with Bank of America.',
    headline: 'Preparing Bank of America Statement & eStatement PDFs Privately',
    metaTitle: 'Bank of America PDF Statement Guide – Organize | PDFQuick',
    metaDescription:
      'Organize Bank of America Advantage checking, business, and check-image eStatements in your browser: compress oversized scans, split check pages, and paginate.',
    overview:
      'Bank of America eStatements for Advantage Checking, Business Fundamentals, and Preferred Rewards accounts frequently bundle crisp vector transaction tables together with multi-page front-and-back cancelled check images and reconciliation worksheets. Shrinking heavy check-scan payloads and indexing multi-month audit packets locally keeps deposit histories off cloud SaaS tools.',
    commonStatementTasks: [
      'Compressing Bank of America eStatements bloated by embedded front-and-back cancelled check scan images',
      'Extracting individual deposit or cancelled check proof pages out of long 15–30 page business statements',
      'Applying sequential "Page 1 of N" numbering across combined quarterly or annual CPA audit packets',
      'Removing blank reconciliation back-sheets before archiving business banking records',
    ],
    recommendedWorkflows: [
      {
        title: 'Compress Check-Image Heavy eStatements',
        description: 'Run Balanced raster optimization to shrink multi-megabyte check-image pages while keeping check endorsements and amounts sharp.',
        toolPath: '/compress-pdf',
        toolLabel: 'Open Compress PDF',
      },
      {
        title: 'Extract Single Check or Deposit Proof Pages',
        description: 'Pull just the specific transaction or cancelled-check sheet from a long monthly statement instead of forwarding the full history.',
        toolPath: '/split-pdf',
        toolLabel: 'Open Split PDF',
      },
      {
        title: 'Paginate Combined Business Audit Binders',
        description: 'Stamp CropBox-aligned "Page 1 of N" footers across merged US Letter statements while optionally skipping cover sheets.',
        toolPath: '/add-page-numbers',
        toolLabel: 'Open Add Page Numbers',
      },
    ],
    viewerUnlockTip:
      'Because Bank of America check-image pages embed raster scans while transaction ledgers use vector text, run Compress PDF using Balanced mode rather than Aggressive mode first so check payee lines and routing numbers remain crisp for auditors.',
    faqs: [
      {
        question: 'Is PDFQuick partnered with Bank of America or Merrill?',
        answer: 'No. PDFQuick is an independent client-side PDF toolkit and has no partnership, endorsement, or technical connection with Bank of America or Merrill.',
      },
      {
        question: 'Why are Bank of America PDFs with cancelled check images so much larger than plain statements?',
        answer: 'Front-and-back check images are stored as embedded raster scans rather than lightweight text. PDFQuick Compress PDF downsamples bulky embedded images locally inside your browser while preserving legible dollar figures and signatures.',
      },
      {
        question: 'Can I isolate just one cancelled check page from a 16-page business statement?',
        answer: 'Yes. Open Split PDF, pick Custom Page Range, enter the exact page number showing that check image, and download a clean single-page PDF.',
      },
      {
        question: 'Does PDFQuick store my Bank of America routing or account details in localStorage?',
        answer: 'No. PDF bytes remain exclusively in volatile browser tab memory during processing and are cleared when you reset the tool or close the tab.',
      },
      {
        question: 'How do I add continuous page numbers after combining 12 Bank of America monthly PDFs?',
        answer: 'First combine your monthly files in Merge PDF, then load the merged output into Add Page Numbers to stamp "Page 1 of N" footers consistently across every US Letter page.',
      },
    ],
  },
  {
    slug: 'wells-fargo',
    path: '/banking/us-banks#wells-fargo',
    bankName: 'Wells Fargo',
    legalEntityNote:
      'Independent user workflow guide for PDFs downloaded by Wells Fargo Bank, N.A. customers. PDFQuick is not affiliated with, endorsed by, or integrated with Wells Fargo.',
    headline: 'Organizing Wells Fargo Statement & Loan Document PDFs in Browser',
    metaTitle: 'Wells Fargo Statement PDF Guide – Merge, Rotate | PDFQuick',
    metaDescription:
      'Organize Wells Fargo checking, escrow, and wide landscape statement PDFs privately in browser RAM: rotate 90° schedules, convert receipts, and watermark copies.',
    overview:
      'Wells Fargo checking, mortgage escrow, and brokerage clients regularly assemble hybrid packets combining downloaded digital PDFs with wide landscape year-end interest summaries and smartphone photos of branch deposit slips or cashier checks. Handling orientation fixes, image-to-PDF conversion, and recipient watermarking locally protects household records.',
    commonStatementTasks: [
      'Permanently rotating 90° sideways Wells Fargo landscape year-end interest or escrow tables upright',
      'Framing photos of paper branch deposit receipts and cashier checks onto standard 8.5 × 11 in US Letter PDF sheets',
      'Stamping transparent "FOR LENDER VERIFICATION ONLY" diagonal watermarks onto shared statement copies',
      'Decrypting authorized password-protected loan disclosures locally before assembling a refinancing packet',
    ],
    recommendedWorkflows: [
      {
        title: 'Rotate Sideways Landscape Schedules',
        description: 'Target only the sideways 90° or upside-down 180° pages inside a mixed packet so upright portrait pages stay unchanged.',
        toolPath: '/rotate-pdf',
        toolLabel: 'Open Rotate PDF',
      },
      {
        title: 'Convert Branch Receipts to US Letter PDF',
        description: 'Turn JPG or PNG photos of cashier checks and deposit slips into clean US Letter pages ready to merge with digital statements.',
        toolPath: '/images-to-pdf',
        toolLabel: 'Open Images to PDF',
      },
      {
        title: 'Apply Recipient Watermarks Safely',
        description: 'Add semi-transparent diagonal labels at 20%–35% opacity so transaction numbers stay easy to verify.',
        toolPath: '/watermark-pdf',
        toolLabel: 'Open Watermark PDF',
      },
    ],
    viewerUnlockTip:
      'Never upload password-locked Wells Fargo closing disclosures or statements to cloud password-removal sites. Use PDFQuick Unlock PDF (/unlock-pdf) locally in WebAssembly with your valid document password—or clear owner-only print restrictions on your own machine—before rotating or merging.',
    faqs: [
      {
        question: 'Can PDFQuick open a password-protected Wells Fargo PDF without my password?',
        answer: 'No. PDFQuick never cracks unknown user-open passwords. When you know your valid password—or when a file only carries owner permission restrictions—you can decrypt your authorized file locally in Unlock PDF using qpdf WebAssembly.',
      },
      {
        question: 'How do I fix one sideways landscape page inside a multi-page Wells Fargo packet?',
        answer: 'Open Rotate PDF, pick 90° Clockwise or Counter-Clockwise, switch to Specific Page Range, type just that page number, and export the permanently corrected PDF.',
      },
      {
        question: 'Will a diagonal watermark hide or blur my Wells Fargo transaction balances?',
        answer: 'No. You control text opacity (15%–65%) and ink tone so recipient notices sit transparently without obscuring ledger amounts or dates.',
      },
      {
        question: 'Can I turn paper Wells Fargo cashier check photos into a standard US Letter PDF?',
        answer: 'Yes. Open Images to PDF, select US Letter (8.5 × 11 in) page sizing with clean margins, and export locally in seconds.',
      },
      {
        question: 'Is PDFQuick affiliated with or approved by Wells Fargo?',
        answer: 'No. PDFQuick is an independent browser PDF utility with zero affiliation, integration, or endorsement from Wells Fargo Bank, N.A.',
      },
    ],
  },
  {
    slug: 'citi',
    path: '/banking/us-banks#citi',
    bankName: 'Citi',
    legalEntityNote:
      'Independent user workflow guide for PDFs downloaded by Citibank, N.A. customers. PDFQuick is not affiliated with, endorsed by, or integrated with Citi.',
    headline: 'Managing Citi Statement & Credit Card Billing PDFs Privately',
    metaTitle: 'Citi Bank & Credit Card Statement PDF Guide | PDFQuick',
    metaDescription:
      'Split Citi Year-End Summaries, isolate travel expense pages, scrub hidden PDF author metadata, and export statement pages as PNG/JPG locally in browser RAM.',
    overview:
      'Citibank checking customers and Citi corporate or travel credit cardholders often work with multi-section billing cycles and dense Citi Year-End Summary PDFs. Isolating only business-reimbursable pages, rendering snapshots for HR expense portals that only accept images, and scrubbing file metadata before submission keeps personal charges private.',
    commonStatementTasks: [
      'Splitting multi-page Citi card cycles or Year-End Summary PDFs to isolate specific tax or travel-reimbursement pages',
      'Exporting individual Citi statement pages as crisp PNG or JPG images for corporate expense systems that disallow PDFs',
      'Merging monthly Citi card billing pages together with hotel, rail, and airline PDF invoices',
      'Scrubbing Author, Creator, and embedded XMP metadata tags before uploading expense packets externally',
    ],
    recommendedWorkflows: [
      {
        title: 'Isolate Business Travel & Tax Pages',
        description: 'Slice out only the specific transaction or Year-End Summary pages needed for reimbursement without exposing personal purchases.',
        toolPath: '/split-pdf',
        toolLabel: 'Open Split PDF',
      },
      {
        title: 'Export Statement Pages as PNG or JPG',
        description: 'Render crisp 2.0x page images inside your browser when an accounting portal requires image uploads instead of PDF.',
        toolPath: '/pdf-to-images',
        toolLabel: 'Open PDF to Images',
      },
      {
        title: 'Clean Document Metadata & XMP Streams',
        description: 'Inspect and clear embedded Producer, Creator, Author, and timestamp tags locally before sharing corporate expense binders.',
        toolPath: '/edit-pdf-metadata',
        toolLabel: 'Open Edit PDF Metadata',
      },
    ],
    viewerUnlockTip:
      'Annual Citi Year-End Summary PDFs often contain dozens of category breakdown pages. Split out only the deductible category pages first, then mask full account numbers or home addresses using Secure Redaction (pages are flattened to images) while preserving official statement figures intact.',
    faqs: [
      {
        question: 'Can I extract just Page 2 of my Citi credit card statement for employer reimbursement?',
        answer: 'Yes. Open Split PDF, select Custom Page Range, enter "2", and export a standalone 1-page PDF containing only that billing section.',
      },
      {
        question: 'Does PDFQuick ever read my Citi card merchant names or balances on a server?',
        answer: 'No. Every PDF tool executes inside your local browser JavaScript and WebAssembly sandbox—no file bytes or transaction text ever touch a remote server.',
      },
      {
        question: 'How do I attach a Citi PDF statement to an expense system that only accepts PNG or JPG images?',
        answer: 'Open PDF to Images, select PNG or JPG at 2.0x Crisp Resolution, and download individual page images or a single ZIP archive offline.',
      },
      {
        question: 'Can I remove hidden Author or XMP software properties from a merged Citi expense PDF?',
        answer: 'Yes. Open Edit PDF Metadata to clear Title, Author, Creator, and embedded XMP streams cleanly without altering visible page layout.',
      },
      {
        question: 'Are you affiliated with Citibank or Citigroup?',
        answer: 'No. PDFQuick is an independent software utility with zero partnership, integration, or endorsement from Citi or Citigroup Inc.',
      },
    ],
  },
  {
    slug: 'us-bank',
    path: '/banking/us-banks#us-bank',
    bankName: 'U.S. Bank',
    legalEntityNote:
      'Independent user workflow guide for PDFs downloaded by U.S. Bank National Association customers. PDFQuick is not affiliated with, endorsed by, or integrated with U.S. Bank.',
    headline: 'Organizing U.S. Bank Checking, Business & SBA Loan PDFs Locally',
    metaTitle: 'U.S. Bank Statement PDF Guide – Merge, Convert | PDFQuick',
    metaDescription:
      'Prepare U.S. Bank Smartly checking and business statement PDFs locally: reverse backward scanner stacks, run local OCR on paper receipts, and build clean packets.',
    overview:
      'U.S. Bank personal and small-business account holders regularly assemble quarterly bookkeeping folders, vendor receipt bundles, and SBA financing packets combining digital eStatements with scanned paper records. Fixing backward duplex scans, converting paper invoices into searchable text, and assembling clean US Letter binders offline protects business confidentiality.',
    commonStatementTasks: [
      'Reversing upside-down or back-to-front office scanner batches of U.S. Bank paper statements and deposit slips',
      'Running offline OCR on photographed vendor receipts or scanned bank letters to make archives searchable',
      'Consolidating U.S. Bank Business Checking cycles with converted US Letter invoices into one quarterly binder',
      'Preparing clean personal or business USD financial worksheets offline via Financial PDF Form Filler',
    ],
    recommendedWorkflows: [
      {
        title: 'Reverse Backward Duplex Scanner Stacks',
        description: 'Flip bottom-to-top paper scanner batches into exact chronological order in one click and drop stray blank divider pages.',
        toolPath: '/reorder-pdf-pages',
        toolLabel: 'Open Reorder PDF Pages',
      },
      {
        title: 'Make Scanned Bank Letters Searchable Offline',
        description: 'Run local Tesseract WebAssembly OCR on scanned paper notices or invoices to embed selectable text without uploading.',
        toolPath: '/ocr-pdf',
        toolLabel: 'Open OCR PDF',
      },
      {
        title: 'Consolidate Quarterly Business Packets',
        description: 'Merge monthly U.S. Bank checking statements alongside US Letter vendor invoice PDFs strictly inside browser RAM.',
        toolPath: '/merge-pdf',
        toolLabel: 'Open Merge PDF',
      },
    ],
    viewerUnlockTip:
      'When preparing SBA or commercial lender packets from U.S. Bank Business Checking records, pair your merged statements with Financial PDF Form Filler (/banking/financial-pdf-form-filler) to generate clean US Letter Business Financial or Income & Expense helper sheets in local RAM.',
    faqs: [
      {
        question: 'Can I combine U.S. Bank checking PDFs with scanned paper vendor invoices?',
        answer: 'Yes. Convert receipt photos with Images to PDF using US Letter sizing (or run OCR PDF on scanned invoices to make them searchable), then combine everything in Merge PDF.',
      },
      {
        question: 'My office document feeder scanned 8 pages of U.S. Bank records backward. How do I fix it?',
        answer: 'Load the scanned PDF into Reorder PDF Pages and click Reverse Order once to restore chronological reading order without re-scanning.',
      },
      {
        question: 'Is there a subscription or file limit on U.S. Bank PDF workflows?',
        answer: 'PDFQuick is completely free with no accounts or paywalls. Files are validated against our unified 4× browser memory guard: up to 150–250 MB on desktop (600–1000 MB RAM @ 4×) and 40–80 MB on mobile (160–320 MB RAM @ 4×).',
      },
      {
        question: 'Does PDFQuick alter numbers, dates, or balances inside my U.S. Bank PDF?',
        answer: 'Never. Tools like Merge, Split, Reorder, Delete Pages, and Rotate preserve original ledger content losslessly—PDFQuick never supports altering financial figures.',
      },
      {
        question: 'Is PDFQuick endorsed by U.S. Bank?',
        answer: 'No. PDFQuick is an independent software utility with zero affiliation, integration, or endorsement from U.S. Bank National Association.',
      },
    ],
  },
];

export function getUsBankGuideBySlug(slug: string): UsBankGuide | undefined {
  return US_BANK_GUIDES.find((b) => b.slug === slug);
}

export function searchBankingServices(query: string): BankingServiceMeta[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return BANKING_SERVICES;

  return BANKING_SERVICES.filter((service) => {
    const haystack = [
      service.name,
      service.shortDescription,
      service.status,
      ...service.usUseCases,
      ...service.keywords,
    ]
      .join(' ')
      .toLowerCase();

    return normalized.split(/\s+/).every((term) => haystack.includes(term));
  });
}
