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
    question: "Why didn't Lossless mode shrink my PDF?",
    answer: 'Docs from Word or Google Docs already compress vector text and fonts with Flate. Lossless mode avoids image re-encoding, so optimal files show little change.',
  },
  {
    question: 'Which mode suits scanned receipts and IDs?',
    answer: 'Use Balanced for image-heavy scans. It recompresses embedded raster images while keeping vector text selectable; check fine print before sharing.',
  },
  {
    question: 'Does text stay searchable after compression?',
    answer: 'Yes in Lossless, Balanced, and Extreme modes. Only the separate Flatten mode turns full pages into images, making text non-selectable.',
  },
  {
    question: 'Are there file size limits?',
    answer: 'Compression runs in browser RAM, so speed depends on your CPU and available memory under the 4× device cap.',
  },
  {
    question: 'Does compression reduce quality?',
    answer: 'Lossless leaves images untouched. Balanced and Extreme recompress embedded images and may soften fine detail; preview the download first.',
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
      description: 'Add one or more unencrypted PDFs. Current sizes appear immediately.',
    },
    {
      step: '2',
      title: 'Pick a Mode',
      description: 'Choose Lossless for vector files, Balanced for scans, Extreme for tighter images, or Flatten only for non-selectable page images.',
    },
    {
      step: '3',
      title: 'Check & Download',
      description: 'Review exact byte savings in your browser and save the compressed PDF.',
    },
  ];

  const technicalDetails = [
    {
      title: 'Source Structure Matters',
      content: 'Pure vector text compresses little; oversized embedded scans offer the biggest reduction.',
    },
    {
      title: 'Embedded Images vs Flatten',
      content: 'Balanced and Extreme recompress image objects only; Flatten rasterizes whole pages.',
    },
    {
      title: 'Honest Byte Savings',
      content: 'No inflated guarantees—if a PDF is already compact, PDFQuick reports that plainly.',
    },
    {
      title: 'Object Stream Deflate',
      content: 'Non-image tables use cross-reference streams and standard zlib DEFLATE compression.',
    },
  ];

  const useCases: ToolUseCase[] = [
    {
      region: 'US',
      title: 'USCIS & Lender Portals',
      description: 'Shrink scanned evidence to fit myUSCIS 12 MB caps and lender upload limits locally.',
    },
    {
      region: 'UK',
      title: 'HMRC & Land Registry',
      description: 'Reduce large A4 scanner exports for UK legal and tax filings without uploading.',
    },
    {
      region: 'Canada',
      title: 'IRCC Submissions',
      description: 'IRCC caps range from 2–5 MB depending on account and form. Verify your portal limit first.',
    },
    {
      region: 'Australia',
      title: 'myGov & Email Limits',
      description: 'Trim heavy scans and statements to clear Australian portal and attachment caps.',
    },
  ];

  const specsSummary: ToolSpecsSummary = {
    supportedInputs: 'Single or batch unencrypted .pdf files.',
    sizeAndMemoryLimit: '4× RAM guard (desktop 150–250 MB; mobile 40–80 MB) with ZIP batch export.',
    privacyGuarantee: 'Compression executes in local RAM with no file upload to a PDF server.',
  };

  const capabilities = {
    canDo: [
      'Balanced and Extreme image recompression for scanned PDFs',
      'Lossless object-stream optimization for vector files',
      'Single or batch compression with exact before/after sizes',
    ],
    limitations: [
      'Already-compressed vector PDFs shrink little in Lossless mode',
      'Balanced/Extreme may reduce image clarity; Flatten removes selectable text',
      'Unlock encrypted PDFs locally before compressing',
    ],
  };

  const troubleshooting: ToolTroubleshootingItem[] = [
    {
      mistake: 'Lossless shows ~0% reduction',
      fix: 'Try Balanced only if the file contains oversized raster scans.',
    },
    {
      mistake: 'Fine print looks softer in Extreme',
      fix: 'Step back to Balanced or Lossless and inspect the preview.',
    },
    {
      mistake: 'Password-locked PDF fails',
      fix: 'Decrypt your authorized copy in Unlock PDF first.',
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
      directAnswerHeading="How Do You Compress a PDF in Your Browser?"
      directAnswer="Add unencrypted PDFs, choose Lossless for vector text or Balanced for scanned images, and click Compress PDF Now. Savings depend on embedded images; preview the result locally before sharing."
      technicalIntro="PDFQuick pairs lossless object-stream cleanup with optional embedded-image recompression inside browser memory:"
    >
      <CompressPdfTool />
      <section
        aria-label={isAr ? 'المصادر الرسمية لحدود رفع الملفات' : 'Official document upload-limit sources'}
        className="mt-5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-start dark:border-slate-700 dark:bg-slate-900/40"
      >
        <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          {isAr ? 'تحقق من حدود الرفع لدى الجهة المستقبلة' : 'Receiving portal limits'}
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {isAr
            ? 'هذه الحدود تخص بوابة الاستقبال وليست حدوداً يفرضها PDFQuick. قد تتغير بحسب نوع الحساب والطلب؛ راجع التعليمات الرسمية قبل الإرسال.'
            : 'Portal limits may change—verify current rules before submitting:'}
        </p>
        <ul className="mt-2 flex flex-col gap-1.5 text-sm">
          <li>
            <a
              href="https://www.uscis.gov/online-filing-options"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300"
            >
              {isAr ? 'USCIS: خيارات التقديم الإلكتروني وحدود ملفات الأدلة (12 MB)' : 'USCIS online filing limits (12 MB)'}
            </a>
          </li>
          <li>
            <a
              href="https://ircc.canada.ca/english/helpcentre/answer.asp?amp=&qnum=1123&top="
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300"
            >
              {isAr ? 'IRCC: حدود حجم الملفات حسب نوع الحساب' : 'IRCC file size limits'}
            </a>
          </li>
          <li>
            <a
              href="https://www.ircc.canada.ca/english/helpcentre/answer.asp?qnum=1213&top=23"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-blue-700 underline underline-offset-2 hover:text-blue-900 dark:text-blue-300"
            >
              {isAr ? 'IRCC: إرشادات تقليل حجم المستندات الكبيرة' : 'IRCC guide to smaller PDFs'}
            </a>
          </li>
        </ul>
        <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
          {isAr ? 'آخر مراجعة للمصادر: 19 ديسمبر 2026.' : 'Reviewed: 19 Dec 2026.'}
        </p>
      </section>
    </ToolLayout>
  );
};
