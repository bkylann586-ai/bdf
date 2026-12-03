import { getProductionBaseUrl } from '../components/SeoMeta';

export interface FaqSchemaItem {
  question: string;
  answer: string;
}

export interface FaqSchemaOptions {
  toolId?: string;
  pageUrl?: string;
  scriptId?: string;
}

export const DEFAULT_FAQ_SCHEMA_SCRIPT_ID = 'pdfquick-faq-jsonld';

/**
 * Generate a valid Schema.org FAQPage JSON-LD object from a list of question/answer pairs.
 */
export function generateFaqSchema(
  questions: { question: string; answer: string }[],
  pageUrl?: string
): Record<string, any> {
  const validQuestions = questions
    .map((faq) => ({
      question: faq.question.trim(),
      answer: faq.answer.trim(),
    }))
    .filter((faq) => faq.question.length > 0 && faq.answer.length > 0);

  const schema: Record<string, any> = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: validQuestions.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  if (pageUrl) {
    schema['@id'] = `${pageUrl}#faq`;
    schema.url = pageUrl;
  }

  return schema;
}

/**
 * Build a Schema.org FAQPage JSON-LD object, returning null when no valid items are present.
 */
export function buildFaqSchemaJsonLd(
  faqs: FaqSchemaItem[],
  pageUrl?: string
): Record<string, any> | null {
  const schema = generateFaqSchema(faqs, pageUrl);
  return schema.mainEntity.length > 0 ? schema : null;
}

/**
 * Inject (or update) a dedicated FAQPage JSON-LD <script> in document.head
 * and return a cleanup function that removes it when leaving the tool page.
 */
export function injectFaqSchema(
  faqs: FaqSchemaItem[],
  options: FaqSchemaOptions = {}
): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  const scriptId = options.scriptId || DEFAULT_FAQ_SCHEMA_SCRIPT_ID;
  const toolId = options.toolId || 'tool';
  const pageUrl =
    options.pageUrl ||
    (options.toolId ? `${getProductionBaseUrl()}/${options.toolId}` : undefined);

  const schema = buildFaqSchemaJsonLd(faqs, pageUrl);
  const existing = document.getElementById(scriptId) as HTMLScriptElement | null;

  if (!schema) {
    if (existing) {
      existing.remove();
    }
    return () => {};
  }

  const scriptElem = existing ?? document.createElement('script');
  scriptElem.id = scriptId;
  scriptElem.type = 'application/ld+json';
  scriptElem.setAttribute('data-tool', toolId);
  scriptElem.textContent = JSON.stringify(schema);

  if (!existing) {
    document.head.appendChild(scriptElem);
  }

  return () => {
    const current = document.getElementById(scriptId);
    if (current && current.getAttribute('data-tool') === toolId) {
      current.remove();
    }
  };
}

export interface MergePrivacyFaqsOptions {
  subject?: string;
  scope?: 'home' | 'tool' | 'financial';
  language?: string;
}

export const PRIVACY_SAFETY_FAQS: {
  noUpload: FaqSchemaItem;
  memoryRetention: FaqSchemaItem;
  originalFileIntegrity: FaqSchemaItem;
  sensitiveDocuments: FaqSchemaItem;
} = {
  noUpload: {
    question: 'Are my PDF files uploaded or stored on any remote server?',
    answer:
      'No. PDFQuick runs 100% locally inside your web browser memory using client-side JavaScript, pdf-lib, PDF.js, and WebAssembly workers. Your PDFs, scanned images, and entered form details stay strictly on your device and never touch external servers.',
  },
  memoryRetention: {
    question: 'Does PDFQuick keep a copy of my PDF files or data after I download or close the tab?',
    answer:
      'No. Files are held exclusively in volatile browser tab RAM during processing—never written to server disks, user accounts, or persistent browser localStorage. Clearing the workspace or closing your tab discards temporary file buffers immediately.',
  },
  originalFileIntegrity: {
    question: 'Can PDFQuick damage or overwrite my original PDF file?',
    answer:
      'No. Your original file is read strictly in read-only browser memory and is never overwritten on your hard drive or phone storage. PDFQuick generates a separate processed copy when you download, keeping your source file intact.',
  },
  sensitiveDocuments: {
    question: 'Is PDFQuick safe for bank statements, tax filings, and encrypted PDFs?',
    answer:
      'Yes. Because documents never leave your device, PDFQuick is suitable for sensitive financial, legal, and personal files. Password-protected PDFs remain unreadable until you unlock your authorized copy locally, and sensitive fields can be destructively flattened with Financial Document Privacy.',
  },
};

export const PRIVACY_SAFETY_FAQS_AR: {
  noUpload: FaqSchemaItem;
  memoryRetention: FaqSchemaItem;
  originalFileIntegrity: FaqSchemaItem;
  sensitiveDocuments: FaqSchemaItem;
} = {
  noUpload: {
    question: 'هل يتم رفع ملفات PDF أو تخزينها على أي خادم خارجي؟',
    answer:
      'لا. يعمل PDFQuick محلياً بالكامل داخل ذاكرة متصفحك باستخدام JavaScript وpdf-lib وPDF.js وWebAssembly. تبقى ملفات PDF والصور وبياناتك على جهازك ولا تصل إلى أي خادم.',
  },
  memoryRetention: {
    question: 'هل يحتفظ الموقع بنسخة من ملفاتي بعد التنزيل أو إغلاق علامة التبويب؟',
    answer:
      'لا. تبقى الملفات حصراً في ذاكرة التبويب المؤقتة أثناء المعالجة فقط ولا تُخزن على خادم أو في localStorage، وتُمسح تلقائياً عند إعادة الضبط أو إغلاق التبويب.',
  },
  originalFileIntegrity: {
    question: 'هل يمكن أن يتلف PDFQuick ملفي الأصلي أو يستبدله؟',
    answer:
      'لا. تتم قراءة ملفك الأصلي بوضع القراءة فقط دون تعديل النسخة المخزنة على جهازك، ويُنشأ عند الحفظ ملف جديد مستقل لتنزيله.',
  },
  sensitiveDocuments: {
    question: 'هل PDFQuick آمن لكشوف الحسابات البنكية والإقرارات الضريبية؟',
    answer:
      'نعم. لأن المستندات لا تغادر متصفحك مطلقاً، يناسب الموقع الملفات المالية والقانونية الحساسة، كما يمكن طمس البيانات الحساسة نهائياً في أداة حجب بيانات PDF.',
  },
};

/**
 * Append core Privacy & PDF File Safety FAQs to a page's FAQ list without duplicating
 * topics that are already explicitly answered by the page's tool-specific questions.
 */
export function mergePrivacySafetyFaqs(
  baseFaqs: FaqSchemaItem[],
  options: MergePrivacyFaqsOptions = {}
): FaqSchemaItem[] {
  const existing = (baseFaqs || []).filter(
    (item) => item && item.question.trim().length > 0 && item.answer.trim().length > 0
  );

  const combinedQuestions = existing.map((f) => f.question).join(' \n ');
  const combinedAll = existing.map((f) => `${f.question} ${f.answer}`).join(' \n ');
  const additions: FaqSchemaItem[] = [];
  const isArabic = options.language === 'ar';

  if (isArabic) {
    const hasUploadCoverage = /(رفع|خادم|تغادر|جهازك|سحاب)/i.test(combinedAll);
    if (!hasUploadCoverage) {
      additions.push({
        question: options.subject
          ? `هل يتم رفع ملفاتي إلى خادم عند استخدام ${options.subject}؟`
          : PRIVACY_SAFETY_FAQS_AR.noUpload.question,
        answer: PRIVACY_SAFETY_FAQS_AR.noUpload.answer,
      });
    }

    const hasRetentionCoverage = /(يحتفظ|تُمسح|إغلاق|مؤقتة|localstorage|تخزين)/i.test(combinedAll);
    if (!hasRetentionCoverage) {
      additions.push(PRIVACY_SAFETY_FAQS_AR.memoryRetention);
    }

    const hasOriginalSafetyCoverage = /(يتلف|ملفي الأصلي|يستبدل|سليماً|نسخة جديدة)/i.test(combinedAll);
    if (!hasOriginalSafetyCoverage) {
      additions.push(PRIVACY_SAFETY_FAQS_AR.originalFileIntegrity);
    }

    const hasSensitiveCoverage = /(بنك|كشوف|ضريب|حساس|سري|مشفرة)/i.test(combinedQuestions);
    if (!hasSensitiveCoverage && options.scope !== 'financial') {
      additions.push(PRIVACY_SAFETY_FAQS_AR.sensitiveDocuments);
    }

    return [...existing, ...additions];
  }

  const hasUploadCoverage =
    /(upload|remote server|cloud|leave your (device|browser)|leave my (device|browser)|sent to)/i.test(
      combinedQuestions
    );
  if (!hasUploadCoverage) {
    additions.push({
      question: options.subject
        ? `Are my PDF files uploaded to a server when using ${options.subject}?`
        : PRIVACY_SAFETY_FAQS.noUpload.question,
      answer: PRIVACY_SAFETY_FAQS.noUpload.answer,
    });
  }

  const hasRetentionCoverage =
    /(keep a copy|retain|close the tab|resetting|volatile|after i download|localstorage|store.*after)/i.test(
      combinedAll
    );
  if (!hasRetentionCoverage) {
    additions.push(PRIVACY_SAFETY_FAQS.memoryRetention);
  }

  const hasOriginalSafetyCoverage =
    /(overwrite|corrupt|damage.*original|original file|read-only)/i.test(combinedQuestions);
  if (!hasOriginalSafetyCoverage) {
    additions.push(PRIVACY_SAFETY_FAQS.originalFileIntegrity);
  }

  const hasSensitiveCoverage =
    /(bank statement|tax|confidential|encrypted|password-protected|ssn|sensitive|nda|legal)/i.test(
      combinedQuestions
    );
  if (!hasSensitiveCoverage && options.scope !== 'financial') {
    additions.push(PRIVACY_SAFETY_FAQS.sensitiveDocuments);
  }

  return [...existing, ...additions];
}
