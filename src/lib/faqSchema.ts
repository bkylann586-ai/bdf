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
      'PDFQuick’s supported PDF-processing tools are designed to process selected document bytes locally in your browser; those bytes are not sent to a PDF-processing server during the documented local workflow. The website may still load page resources or optional analytics/advertising services. Review the Privacy and Verify pages for the current scope and how to inspect network activity.',
  },
  memoryRetention: {
    question: 'Does PDFQuick keep a copy of my PDF files or data after I download or close the tab?',
    answer:
      'PDFQuick does not provide a cloud document-storage account. During a local workflow, document data may be held temporarily in browser memory and browser-managed resources. Clear the workspace and close the tab when finished; browser storage used for optional app resources, such as OCR language data, is separate from your PDF documents.',
  },
  originalFileIntegrity: {
    question: 'Can PDFQuick damage or overwrite my original PDF file?',
    answer:
      'PDFQuick creates a processed output for download rather than intentionally replacing the source file you selected. Keep your original document until you have opened and checked the exported PDF; the browser or operating system controls where downloaded copies are saved.',
  },
  sensitiveDocuments: {
    question: 'Is PDFQuick safe for bank statements, tax filings, and encrypted PDFs?',
    answer:
      'PDFQuick includes browser-local workflows for selected document tasks, but no online service should be described as risk-free. Before sharing a financial or legal PDF, verify the exported file, confirm that redaction removes underlying content rather than merely covering it, and check metadata separately. Only unlock files when you are authorized and know the password.',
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
      'صُممت أدوات معالجة PDF المدعومة في PDFQuick لمعالجة محتوى المستند المحدد محلياً داخل المتصفح؛ ولا تُرسل بايتات المستند إلى خادم لمعالجة ملفات PDF أثناء سير العمل المحلي الموثق. قد يحمّل الموقع موارد الصفحة أو خدمات اختيارية للتحليلات والإعلانات. راجع صفحتي الخصوصية والتحقق لمعرفة النطاق الحالي وكيفية فحص حركة الشبكة.',
  },
  memoryRetention: {
    question: 'هل يحتفظ الموقع بنسخة من ملفاتي بعد التنزيل أو إغلاق علامة التبويب؟',
    answer:
      'لا يوفر PDFQuick حساباً لتخزين المستندات سحابياً. أثناء المعالجة المحلية قد تُحفظ بيانات المستند مؤقتاً في ذاكرة المتصفح والموارد التي يديرها المتصفح. امسح مساحة العمل وأغلق علامة التبويب بعد الانتهاء؛ وتخزين بيانات موارد التطبيق الاختيارية، مثل بيانات لغات OCR، يختلف عن تخزين مستنداتك.',
  },
  originalFileIntegrity: {
    question: 'هل يمكن أن يتلف PDFQuick ملفي الأصلي أو يستبدله؟',
    answer:
      'ينشئ PDFQuick نسخة معالجة للتنزيل بدلاً من استبدال الملف المصدر الذي اخترته عمداً. احتفظ بالملف الأصلي حتى تفتح ملف PDF المُصدّر وتتحقق منه؛ فالمتصفح ونظام التشغيل يتحكمان في مكان حفظ التنزيلات.',
  },
  sensitiveDocuments: {
    question: 'هل PDFQuick آمن لكشوف الحسابات البنكية والإقرارات الضريبية؟',
    answer:
      'تتضمن PDFQuick مسارات لمعالجة المستندات محلياً في المتصفح، لكن لا ينبغي وصف أي خدمة عبر الإنترنت بأنها خالية من المخاطر. قبل مشاركة ملف مالي أو قانوني، تحقق من النسخة المُصدّرة، وتأكد من أن الطمس يزيل المحتوى الأصلي لا يكتفي بتغطيته، وافحص البيانات الوصفية بشكل منفصل. لا تفتح الملفات المحمية إلا إذا كنت مخولاً وتعرف كلمة المرور.',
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
