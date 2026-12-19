import React from 'react';
import {
  ToolLayout,
  ToolUseCase,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ExtraRelatedToolLink,
} from '../components/ToolLayout';
import { CompressPdfTool } from '../components/tools/CompressPdfTool';
import { getToolById } from '../lib/toolsCatalog';
import { FaqSchemaItem } from '../lib/faqSchema';
import { useTranslation } from '../lib/i18n';

const COMPRESS_PDF_FAQS: FaqSchemaItem[] = [
  {
    question: "Why didn't my PDF file size shrink in Lossless mode?",
    answer: 'Modern PDF generators (like Google Docs or Microsoft Word) already compress vector text and embedded fonts using Flate compression. When a PDF has no uncompressed streams or bloated images, lossless re-encoding cannot safely remove additional bytes without degrading content.',
  },
  {
    question: 'Which mode is best for scanned receipts, IDs, and paper documents?',
    answer: 'Choose "Balanced (Recommended)" for image-heavy PDFs. It recompresses eligible embedded raster images and may downsample oversized images; vector text remains selectable. Preview scanned fine print before sharing.',
  },
  {
    question: 'Will text in my PDF remain searchable?',
    answer: 'In Lossless mode, vector text and embedded fonts are preserved. Recommended (Balanced) and Extreme modes recompress embedded raster images while retaining vector text, links, and fonts; image quality may decrease. Only the separate Flatten mode rasterizes whole pages and makes their text non-selectable.',
  },
  {
    question: 'Are there file size limits for compression?',
    answer: 'Because processing happens in browser memory, speed depends on your device CPU and available RAM. Standard documents process within seconds, while very large or multi-hundred-page documents require sufficient available RAM.',
  },
  {
    question: 'Does PDFQuick compress PDFs without losing quality?',
    answer: 'Not in every mode. Lossless mode avoids image re-encoding. Recommended (Balanced) and Extreme modes recompress embedded images and may reduce image quality while keeping vector text selectable. Flatten rasterizes full pages, so text is no longer selectable. Results depend on the source PDF; preview the output before sharing.',
  },
];

export const CompressPdfPage: React.FC = () => {
  const { language } = useTranslation();
  const isAr = language === 'ar';
  const tool = getToolById('compress-pdf')!;

  const howToSteps = [
    {
      step: '1',
      title: 'Select PDF',
      description: 'Upload the PDF document you want to optimize. The initial file size is verified in your browser.',
    },
    {
      step: '2',
      title: 'Choose Compression Mode',
      description: 'Select "Balanced (Recommended)" for everyday scanned documents, "Extreme" for stronger embedded-image compression, or "Lossless" for vector documents. Use the separate "Flatten" mode only when you accept non-selectable page images.',
    },
    {
      step: '3',
      title: 'View Honest Results & Download',
      description: 'PDFQuick calculates exact byte savings. Download your optimized PDF immediately.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Why Compression Results Vary',
      content: 'A PDF already composed purely of vector text with compact font subsets has almost no redundant data to compress. Scanned documents containing large, high-resolution bitmaps may offer more room for image recompression, but the actual size reduction depends on the source images and chosen mode.',
    },
    {
      title: 'Lossless vs. Embedded Image Re-encoding',
      content: 'Lossless mode optimizes PDF structure without re-encoding images. Recommended (Balanced) and Extreme modes recompress eligible embedded raster image objects while preserving vector text, links, and fonts. Full-page rasterization is a separate Flatten mode and makes page text non-selectable.',
    },
    {
      title: 'No False Claims or Guarantees',
      content: 'We never claim "Guaranteed 90% size reduction" because genuine compression depends on the underlying content structure. If a document is already optimal, PDFQuick tells you honestly.',
    },
    {
      title: 'Object Stream & Deflate Optimization',
      content: 'PDFQuick reorganizes uncompressed indirect object numbers into cross-reference streams and applies standard zlib DEFLATE compression to non-image object tables, reducing PDF structural overhead.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'USCIS myUSCIS (12 MB Cap), Court & Lender Uploads',
      description: 'Shrink scanned tax, mortgage, or USCIS online evidence PDFs locally to fit myUSCIS 12 MB per-file limits and strict lender portal caps.',
    },
    {
      region: 'UK',
      title: 'UK Land Registry, HMRC & Legal E-Filing PDFs',
      description: 'Compress oversized A4 scanner exports into crisp, compact PDFs for UK planning, legal, and recruitment portals without server uploads.',
    },
    {
      region: 'Canada',
      title: 'IRCC Upload Limits Vary by Account and Application',
      description: 'IRCC limits depend on the account and application: the secure account limit is 4 MB and the IRCC Portal limit is 5 MB, while some application types have limits as low as 2 MB. Check the current official instructions for your exact submission before compressing, and keep the output readable.',
    },
    {
      region: 'Australia',
      title: 'myGov, ImmiAccount & Email Attachment Limits',
      description: 'Optimize bloated scanner PDFs and check-image packs locally so Australian financial records fit portal and email limits privately.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single or batch unencrypted .pdf files (device-aware queue limit).',
    sizeAndMemoryLimit: 'Unified 4× RAM cap (up to 150–250 MB desktop; 40–80 MB mobile / 160–320 MB RAM) with sequential ZIP export.',
    privacyGuarantee: 'The selected PDF is processed in browser memory; the compression workflow does not upload the document bytes to a PDF-processing server.',
  };

  const capabilities = {
    canDo: [
      'Reduce image-heavy scanned PDFs with Balanced or Extreme image recompression',
      'Run Lossless metadata and object-stream optimization on vector text documents',
      'Compress single files or sequential batches with transparent before-and-after byte metrics',
    ],
    limitations: [
      'Vector text PDFs already using Flate compression shrink minimally in Lossless mode',
      'Balanced and Extreme recompress eligible embedded images and may downsample them; vector text remains selectable. Only Flatten rasterizes whole pages.',
      'Encrypted PDFs must be decrypted locally via Unlock PDF before compressing',
    ],
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Mistake: Selecting Lossless mode on a Word/Google Docs PDF and seeing ~0% change',
      fix: 'Fix: Vector text PDFs are already zlib-compressed. Switch to Balanced only if the file contains oversized scanned pages or photos.',
    },
    {
      mistake: 'Mistake: Choosing Extreme compression on tiny-font legal contracts',
      fix: 'Fix: Preview the output before sharing; if fine print in scanned images becomes harder to read after stronger image compression, try Balanced or Lossless instead of Extreme.',
    },
    {
      mistake: 'Mistake: Trying to compress a password-locked bank PDF',
      fix: 'Fix: Decrypt your authorized PDF locally in Unlock PDF first, then compress the unlocked copy.',
    },
  ];

  const extraRelatedTools: ExtraRelatedToolLink[] = [
    {
      id: 'financial-document-privacy',
      name: 'Redact Sensitive PDF Info',
      shortDescription: 'Remove sensitive details & strip XMP metadata before sending.',
      path: '/redact-pdf',
      iconName: 'PrivacyRedact',
    },
  ];

  return (
    <ToolLayout
      tool={tool}
      howToSteps={howToSteps}
      technicalDetails={technicalDetails}
      faqs={COMPRESS_PDF_FAQS}
      useCases={useCases}
      specsSummary={specsSummary}
      capabilities={capabilities}
      troubleshooting={troubleshooting}
      extraRelatedTools={extraRelatedTools}
      directAnswerHeading="How Can I Compress a PDF Without Losing Quality in My Browser?"
      directAnswer="Load one or more PDFs into PDFQuick Compress PDF, choose Lossless for vector documents or Balanced for image-heavy scans, then click Compress PDF Now. The tool recompresses eligible embedded images while preserving vector text; preview the output because image quality and savings depend on the source."
      technicalIntro="PDFQuick optimizes PDF size using dual compression pipelines: lossless indirect object stream deduplication for vector documents and adaptive raster re-quantization for scanned pages:"
    >
      <CompressPdfTool />
      <section
        aria-label={isAr ? 'المصادر الرسمية لحدود رفع الملفات' : 'Official document upload-limit sources'}
        className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-start dark:border-slate-700 dark:bg-slate-900/40"
      >
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {isAr ? 'تحقق من حدود الرفع لدى الجهة المستقبلة' : 'Check the receiving portal’s current upload limits'}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {isAr
            ? 'هذه الحدود تخص بوابة الاستقبال وليست حدوداً يفرضها PDFQuick. قد تتغير بحسب نوع الحساب والطلب؛ راجع التعليمات الرسمية قبل الإرسال.'
            : 'These limits belong to the receiving portal, not PDFQuick. They can vary by account and application, so confirm the current instructions before submitting.'}
        </p>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          <li>
            <a
              href="https://www.uscis.gov/online-filing-options"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300"
            >
              {isAr ? 'USCIS: خيارات التقديم الإلكتروني وحدود ملفات الأدلة (12 MB)' : 'USCIS: Online filing options and evidence file limits (12 MB)'}
            </a>
          </li>
          <li>
            <a
              href="https://ircc.canada.ca/english/helpcentre/answer.asp?amp=&qnum=1123&top="
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300"
            >
              {isAr ? 'IRCC: حدود حجم الملفات حسب نوع الحساب' : 'IRCC: File size limits by account type'}
            </a>
          </li>
          <li>
            <a
              href="https://www.ircc.canada.ca/english/helpcentre/answer.asp?qnum=1213&top=23"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300"
            >
              {isAr ? 'IRCC: إرشادات تقليل حجم المستندات الكبيرة' : 'IRCC: How to reduce the size of large documents'}
            </a>
          </li>
        </ul>
        <p className="mt-3 text-[11px] text-slate-500 dark:text-slate-400">
          {isAr ? 'آخر مراجعة للمصادر: 19 ديسمبر 2026.' : 'Sources last reviewed: 19 December 2026.'}
        </p>
      </section>
    </ToolLayout>
  );
};
