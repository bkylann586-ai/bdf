import { SITE_COUNTS } from './siteCounts';
import type { FaqSchemaItem } from './faqSchema';

export type CompetitorComparisonId =
  | 'pdfquick-vs-ilovepdf'
  | 'pdfquick-vs-smallpdf'
  | 'pdfquick-vs-pdf24';

export interface ComparisonDimensionRow {
  id: 'upload' | 'limits' | 'tools' | 'offline';
  labelEn: string;
  labelAr: string;
  pdfQuickEn: string;
  pdfQuickAr: string;
  competitorEn: string;
  competitorAr: string;
}

export interface CompetitorComparisonSpec {
  id: CompetitorComparisonId;
  path: `/compare/${CompetitorComparisonId}`;
  competitorName: string;
  officialDomainLabel: string;
  lastReviewedDate: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  h1En: string;
  h1Ar: string;
  introEn: string;
  introAr: string;
  rows: ComparisonDimensionRow[];
  whenToCheckEn: string[];
  whenToCheckAr: string[];
  faqsEn: FaqSchemaItem[];
  faqsAr: FaqSchemaItem[];
}

export const LAST_COMPETITOR_REVIEW_DATE = '2026-12-12';

export const COMPETITOR_COMPARISONS: Record<CompetitorComparisonId, CompetitorComparisonSpec> = {
  'pdfquick-vs-ilovepdf': {
    id: 'pdfquick-vs-ilovepdf',
    path: '/compare/pdfquick-vs-ilovepdf',
    competitorName: 'iLovePDF',
    officialDomainLabel: 'ilovepdf.com',
    lastReviewedDate: LAST_COMPETITOR_REVIEW_DATE,
    titleEn: 'PDFQuick vs iLovePDF: Neutral Privacy & Workflow Comparison | PDFQuick',
    titleAr: 'PDFQuick مقابل iLovePDF: مقارنة محايدة للخصوصية والعمل المحلي | PDFQuick',
    descriptionEn:
      'Neutral comparison between PDFQuick and iLovePDF covering local browser processing vs server uploads, free limits (marked TODO until verified), tool availability, and offline PWA mode.',
    descriptionAr:
      'مقارنة محايدة بين PDFQuick وiLovePDF تغطي المعالجة المحلية مقابل الرفع للسيرفر، الحدود المجانية، الأدوات، والعمل أوفلاين مع وسم TODO لكل بند يتطلب تحققاً من الموقع الرسمي.',
    h1En: 'PDFQuick vs iLovePDF: Neutral Comparison',
    h1Ar: 'مقارنة محايدة: PDFQuick مقابل iLovePDF',
    introEn:
      'This comparison is designed for evaluating whether a browser-local workflow (PDFQuick) or iLovePDF fits your document policy best. Every unverified metric or external policy detail for iLovePDF is explicitly flagged as TODO rather than estimated—always verify current specifications on the competitor’s official website.',
    introAr:
      'تساعدك هذه المقارنة المحايدة على اختيار الأنسب لسياسة الخصوصية وسير عملك بين PDFQuick (المعالجة المحلية داخل المتصفح) وiLovePDF. جميع الأرقام أو القيود غير المؤكدة من الطرف الآخر مُعلَّمة بوسم TODO صراحةً دون تخمين—تحقق من الموقع الرسمي للمنافس قبل الاعتماد على أي حدود.',
    rows: [
      {
        id: 'upload',
        labelEn: 'Server Upload Model',
        labelAr: 'الرفع للسيرفر',
        pdfQuickEn:
          'Processes PDFs locally in browser RAM & Web Workers via pdf-lib, PDF.js, qpdf-wasm, and Tesseract.js; no PDF upload server.',
        pdfQuickAr:
          'يعالج الملفات محلياً داخل ذاكرة المتصفح وWeb Workers عبر pdf-lib وPDF.js وqpdf-wasm وTesseract.js دون خادم لرفع الملفات.',
        competitorEn:
          'TODO: Verify current cloud upload behavior, data retention windows, and any local-mode exceptions on ilovepdf.com.',
        competitorAr:
          'TODO: تحقّق من آلية الرفع للسيرفر ومدة الاحتفاظ بالملفات وأي استثناءات محلية على الموقع الرسمي لـ iLovePDF.',
      },
      {
        id: 'limits',
        labelEn: 'Free Limits',
        labelAr: 'الحدود المجانية',
        pdfQuickEn:
          'No login or daily task cap; governed locally by device browser RAM (4× memory guard) and available browser resources.',
        pdfQuickAr:
          'بدون حساب أو حد يومي لعدد المهام؛ يقتصر الحد على سعة ذاكرة المتصفح والجهاز (حارس الذاكرة 4×).',
        competitorEn:
          'TODO: Verify current free-tier file size caps, batch file limits, and daily task quotas directly on ilovepdf.com.',
        competitorAr:
          'TODO: تحقّق من الحد الأقصى لحجم الملف وعدد الملفات والمهام اليومية المجانية على الموقع الرسمي لـ iLovePDF.',
      },
      {
        id: 'tools',
        labelEn: 'Tools',
        labelAr: 'الأدوات',
        pdfQuickEn: `${SITE_COUNTS.totalTools} browser workflows (${SITE_COUNTS.coreTools} core PDF tools + ${SITE_COUNTS.financialWorkflows} financial workflows) including OCR, QPDF repair, forms, editing layers, and targeted rasterized redaction.`,
        pdfQuickAr: `${SITE_COUNTS.totalTools} مسارات متصفح (${SITE_COUNTS.coreTools} أداة PDF أساسية + ${SITE_COUNTS.financialWorkflows} مسارات مالية) تشمل OCR وإصلاح PDF والنماذج والطبقات والطمس الآمن.`,
        competitorEn:
          'TODO: Verify the current web and desktop tool catalog and Pro-only features on ilovepdf.com.',
        competitorAr:
          'TODO: تحقّق من قائمة الأدوات المتاحة مجاناً والمزايا المدفوعة على الموقع الرسمي لـ iLovePDF.',
      },
      {
        id: 'offline',
        labelEn: 'Offline Support',
        labelAr: 'العمل أوفلاين',
        pdfQuickEn:
          'Supported via Progressive Web App (PWA + Workbox precaching) once core scripts and assets are cached.',
        pdfQuickAr:
          'مدعوم عبر تطبيق الويب التقدمي (PWA + Workbox) للعمل دون اتصال بعد التخزين المؤقت الأولي.',
        competitorEn:
          'TODO: Verify offline availability across iLovePDF Desktop applications and web mode on ilovepdf.com.',
        competitorAr:
          'TODO: تحقّق من إتاحة العمل أوفلاين في تطبيقات سطح المكتب أو الويب على الموقع الرسمي لـ iLovePDF.',
      },
    ],
    whenToCheckEn: [
      'Use PDFQuick when internal compliance, banking privacy preferences, or offline travel require files to remain inside browser RAM.',
      'Check iLovePDF directly if you need cloud integrations, team billing, or features not currently offered inside pure WebAssembly browser runtimes (verify current pricing and terms on ilovepdf.com).',
    ],
    whenToCheckAr: [
      'استخدم PDFQuick عندما تتطلب سياسة عملك أو خصوصيتك المصرفية بقاء الملفات داخل ذاكرة المتصفح فقط أو عند الحاجة للعمل بدون اتصال.',
      'راجع iLovePDF مباشرةً إذا كنت تبحث عن تكامل سحابي أو حسابات فرق أو صيغ لا تتوفر في متصفح الويب (تحقق من الخطط والشروط على الموقع الرسمي).',
    ],
    faqsEn: [
      {
        question: 'Why are competitor cells labeled TODO on this comparison?',
        answer:
          'Third-party services update file limits, pricing tiers, and upload architectures frequently. Rather than publishing unverified numbers or assumptions, PDFQuick marks external specifications as TODO and recommends checking the competitor’s official website.',
      },
      {
        question: 'Can I verify PDFQuick’s zero-upload behavior myself?',
        answer:
          'Yes. Visit /verify while online or offline, inspect browser DevTools Network logs (including Web Workers), or turn on Airplane Mode after loading the PWA.',
      },
      {
        question: 'When was this comparison last reviewed?',
        answer: `Last reviewed on ${LAST_COMPETITOR_REVIEW_DATE}. Check the competitor’s official site for real-time quota or privacy updates.`,
      },
      {
        question: 'Does PDFQuick require registration to process files?',
        answer:
          'No. PDFQuick has no user accounts, login walls, or subscription tiers.',
      },
    ],
    faqsAr: [
      {
        question: 'لماذا تظهر علامة TODO في خانات المنافس داخل الجدول؟',
        answer:
          'تحدّث الخدمات الخارجية حدود الحجم والباقات المجانية وسياسات الخادم بشكل دوري. وبالتزامنا بعدم نشر أي أرقام غير مؤكدة أو تخمينات، نضع TODO صراحةً ونوصي بالتحقق من الموقع الرسمي للمنافس.',
      },
      {
        question: 'هل يمكنني التأكد بنفسي من عمل PDFQuick دون رفع الملفات؟',
        answer:
          'نعم، يمكنك فتح صفحة /verify ومراقبة سجل الشبكة حيّاً للتبويب والـ Web Workers، أو استخدام أدوات المطورين (DevTools) أو تفعيل وضع الطيران بعد تحميل التطبيق.',
      },
      {
        question: 'متى جرت آخر مراجعة لهذه المقارنة؟',
        answer: `آخر مراجعة بتاريخ ${LAST_COMPETITOR_REVIEW_DATE}. يُرجى دائماً مراجعة الموقع الرسمي للمنافس للاطلاع على أحدث التغييرات.`,
      },
      {
        question: 'هل يتطلب PDFQuick إنشاء حساب أو اشتراكاً؟',
        answer:
          'لا، لا يحتوي PDFQuick على نظام حسابات أو اشتراكات، وتعمل جميع الأدوات مباشرةً في المتصفح.',
      },
    ],
  },
  'pdfquick-vs-smallpdf': {
    id: 'pdfquick-vs-smallpdf',
    path: '/compare/pdfquick-vs-smallpdf',
    competitorName: 'Smallpdf',
    officialDomainLabel: 'smallpdf.com',
    lastReviewedDate: LAST_COMPETITOR_REVIEW_DATE,
    titleEn: 'PDFQuick vs Smallpdf: Neutral Privacy & Workflow Comparison | PDFQuick',
    titleAr: 'PDFQuick مقابل Smallpdf: مقارنة محايدة للخصوصية والعمل المحلي | PDFQuick',
    descriptionEn:
      'Neutral comparison between PDFQuick and Smallpdf covering server uploads vs browser-local execution, free limits (marked TODO until verified), tool scope, and offline support.',
    descriptionAr:
      'مقارنة محايدة بين PDFQuick وSmallpdf تغطي الرفع للسيرفر مقابل المعالجة المحلية، الحدود المجانية، الأدوات، والعمل أوفلاين مع وسم TODO للخانات غير المؤكدة.',
    h1En: 'PDFQuick vs Smallpdf: Neutral Comparison',
    h1Ar: 'مقارنة محايدة: PDFQuick مقابل Smallpdf',
    introEn:
      'Compare PDFQuick’s browser-local PDF architecture against Smallpdf objectively. Competitor quotas, retention policies, and feature tiers change over time, so unverified Smallpdf attributes are marked TODO—always verify on the competitor’s official website.',
    introAr:
      'قارن بموضوعية بين بنية PDFQuick المحلية داخل المتصفح وخدمة Smallpdf. نظراً لتغير سياسات الباقات وحدود الاستخدام من وقت لآخر، نضع وسم TODO في كل خانة خارجية غير مؤكدة—تحقق من الموقع الرسمي للمنافس للحصول على أحدث التفاصيل.',
    rows: [
      {
        id: 'upload',
        labelEn: 'Server Upload Model',
        labelAr: 'الرفع للسيرفر',
        pdfQuickEn:
          'Local in-browser execution inside RAM and Web Workers; zero PDF document uploads to our servers.',
        pdfQuickAr:
          'معالجة محلية في ذاكرة المتصفح وWeb Workers؛ صفر رفع لملفات PDF إلى خوادمنا.',
        competitorEn:
          'TODO: Verify Smallpdf’s current cloud encryption, deletion timelines, and any browser-local workflows on smallpdf.com.',
        competitorAr:
          'TODO: تحقّق من سياسة الرفع السحابي ومدة حذف الملفات وأي معالجة محلية على الموقع الرسمي لـ Smallpdf.',
      },
      {
        id: 'limits',
        labelEn: 'Free Limits',
        labelAr: 'الحدود المجانية',
        pdfQuickEn:
          'No daily document counter or account gate; practical capacity follows local browser RAM (4× memory guard).',
        pdfQuickAr:
          'بلا عدّاد مهام يومي أو تسجيل دخول؛ ترتبط السعة العملية بذاكرة جهازك فقط (حارس الذاكرة 4×).',
        competitorEn:
          'TODO: Verify current free daily task allowances, trial terms, and size caps on smallpdf.com/pricing.',
        competitorAr:
          'TODO: تحقّق من الحد اليومي المجاني وشروط التجربة والحد الأقصى لحجم الملف على الموقع الرسمي لـ Smallpdf.',
      },
      {
        id: 'tools',
        labelEn: 'Tools',
        labelAr: 'الأدوات',
        pdfQuickEn: `${SITE_COUNTS.totalTools} browser workflows (${SITE_COUNTS.coreTools} core PDF utilities + ${SITE_COUNTS.financialWorkflows} financial tools) running via pdf-lib, PDF.js, qpdf-wasm, and Tesseract.js.`,
        pdfQuickAr: `${SITE_COUNTS.totalTools} مسارات متصفح (${SITE_COUNTS.coreTools} أداة أساسية + ${SITE_COUNTS.financialWorkflows} مسارات مالية) تعتمد على pdf-lib وPDF.js وqpdf-wasm وTesseract.js.`,
        competitorEn:
          'TODO: Verify Smallpdf’s current web, mobile, and Pro tool suite on smallpdf.com.',
        competitorAr:
          'TODO: تحقّق من قائمة الأدوات المجانية والمدفوعة عبر الويب والجوال على الموقع الرسمي لـ Smallpdf.',
      },
      {
        id: 'offline',
        labelEn: 'Offline Support',
        labelAr: 'العمل أوفلاين',
        pdfQuickEn:
          'Works offline via PWA service worker caching after assets are downloaded once.',
        pdfQuickAr:
          'يعمل دون اتصال عبر تطبيق PWA بعد تخزين ملفات الأداة محلياً عند الزيارة الأولى.',
        competitorEn:
          'TODO: Verify offline desktop app capabilities and subscription requirements on smallpdf.com.',
        competitorAr:
          'TODO: تحقّق من توفر العمل أوفلاين عبر تطبيق سطح المكتب ومتطلباته على الموقع الرسمي لـ Smallpdf.',
      },
    ],
    whenToCheckEn: [
      'Choose PDFQuick when you want deterministic local processing without creating an account or managing daily free-use timers.',
      'Evaluate Smallpdf directly on smallpdf.com if your organization uses Smallpdf Pro workspaces, cloud storage connectors, or centralized team management.',
    ],
    whenToCheckAr: [
      'اختر PDFQuick عندما تريد معالجة محلية بدون إنشاء حساب أو القلق من عدّادات الاستخدام اليومي.',
      'راجع Smallpdf عبر موقعه الرسمي إذا كانت مؤسستك تحتاج مساحات عمل سحابية أو إدارة فرق مدفوعة أو تكاملات تخزين سحابي.',
    ],
    faqsEn: [
      {
        question: 'Does PDFQuick guess Smallpdf’s free daily limits?',
        answer:
          'No. Unverified competitor limits are intentionally marked TODO so you are not misled by outdated third-party pricing or quota numbers. Always confirm directly on smallpdf.com.',
      },
      {
        question: 'Are ads shown inside PDFQuick’s PDF tools?',
        answer:
          'No. Advertising is disabled by default (ADS_ENABLED=false), and even when enabled on a deployment, ad scripts stay blocked across all PDF tool workspaces and /verify.',
      },
      {
        question: 'When was this comparison page reviewed?',
        answer: `Last reviewed on ${LAST_COMPETITOR_REVIEW_DATE}.`,
      },
      {
        question: 'Can PDFQuick process financial statements without sending them online?',
        answer:
          'Yes. Merging, splitting, redacting (with affected pages flattened to images), and filling forms run locally in your browser memory, and you can inspect network calls on /verify.',
      },
    ],
    faqsAr: [
      {
        question: 'هل يخمّن PDFQuick حدود الاستخدام المجاني لـ Smallpdf؟',
        answer:
          'لا. جميع الخانات غير المؤكدة تُعلَّم بـ TODO لتجنّب نشر أرقام غير محدثة أو غير دقيقة؛ يرجى التحقق مباشرةً من الموقع الرسمي لـ Smallpdf.',
      },
      {
        question: 'هل تظهر إعلانات داخل أدوات PDFQuick أثناء معالجة الملفات؟',
        answer:
          'لا. الإعلانات معطّلة افتراضياً (ADS_ENABLED=false)، وحتى عند تفعيلها على صفحات المحتوى تظل محجوبة كلياً داخل كل مساحات عمل الأدوات وصفحة /verify.',
      },
      {
        question: 'ما تاريخ آخر مراجعة لهذه الصفحة؟',
        answer: `آخر مراجعة بتاريخ ${LAST_COMPETITOR_REVIEW_DATE}.`,
      },
      {
        question: 'هل يعالج PDFQuick الملفات المالية دون إرسالها عبر الشبكة؟',
        answer:
          'نعم، تعمل أدوات الدمج والتقسيم وتعبئة النماذج والطمس الآمن (مع تسطيح الصفحات المحجوبة إلى صور) داخل ذاكرة المتصفح، ويمكنك التحقق عبر /verify.',
      },
    ],
  },
  'pdfquick-vs-pdf24': {
    id: 'pdfquick-vs-pdf24',
    path: '/compare/pdfquick-vs-pdf24',
    competitorName: 'PDF24',
    officialDomainLabel: 'tools.pdf24.org',
    lastReviewedDate: LAST_COMPETITOR_REVIEW_DATE,
    titleEn: 'PDFQuick vs PDF24: Neutral Privacy & Workflow Comparison | PDFQuick',
    titleAr: 'PDFQuick مقابل PDF24: مقارنة محايدة للخصوصية والعمل المحلي | PDFQuick',
    descriptionEn:
      'Neutral comparison between PDFQuick and PDF24 covering browser-local execution vs cloud tools, limits (TODO where unverified), tool sets, and offline support.',
    descriptionAr:
      'مقارنة محايدة بين PDFQuick وPDF24 حول المعالجة المحلية مقابل السيرفر، الحدود المجانية، الأدوات، والعمل أوفلاين مع وسم TODO لكل معلومة تحتاج تحققاً رسمياً.',
    h1En: 'PDFQuick vs PDF24: Neutral Comparison',
    h1Ar: 'مقارنة محايدة: PDFQuick مقابل PDF24',
    introEn:
      'Both PDFQuick and PDF24 focus on accessible PDF utilities, with different runtime architectures (WebAssembly/browser PWA vs PDF24 Web & Windows Creator). Any unverified metric for PDF24 is marked TODO—please verify current specifications on the competitor’s official website.',
    introAr:
      'يركّز كل من PDFQuick وPDF24 على إتاحة أدوات PDF العملية باختلاف بنية التشغيل (تطبيق متصفح PWA وWebAssembly محلي بالكامل مقابل أدوات الويب وسطح المكتب من PDF24). أي تفصيل غير مؤكد حول PDF24 مُعلَّم بـ TODO—تحقق من الموقع الرسمي للمنافس دائماً.',
    rows: [
      {
        id: 'upload',
        labelEn: 'Server Upload Model',
        labelAr: 'الرفع للسيرفر',
        pdfQuickEn:
          'Zero server-side document processing; all reading, rendering, OCR, QPDF repair, and saving execute inside browser RAM and Web Workers.',
        pdfQuickAr:
          'صفر معالجة على الخادم؛ جميع القراءة والعرض وOCR وإصلاح QPDF والحفظ تتم داخل ذاكرة المتصفح وWeb Workers.',
        competitorEn:
          'TODO: Verify whether PDF24’s web tools upload files to PDF24 servers vs PDF24 Creator desktop running locally on Windows on tools.pdf24.org.',
        competitorAr:
          'TODO: تحقّق من سياسة الرفع إلى السيرفر في أدوات الويب مقارنة بتطبيق PDF24 Creator المكتبي على الموقع الرسمي لـ PDF24.',
      },
      {
        id: 'limits',
        labelEn: 'Free Limits',
        labelAr: 'الحدود المجانية',
        pdfQuickEn:
          'No paywall, login, or daily counter; bounded strictly by your browser RAM and the 4× processing guard.',
        pdfQuickAr:
          'بلا بوابة دفع أو تسجيل دخول أو عدّاد يومي؛ يحدّه فقط حجم ذاكرة متصفحك وحارس الذاكرة 4×.',
        competitorEn:
          'TODO: Verify current web file-size limits, queue policies, and usage terms on tools.pdf24.org.',
        competitorAr:
          'TODO: تحقّق من قيود حجم الملفات أو قوائم الانتظار وشروط الاستخدام الحالية على الموقع الرسمي لـ PDF24.',
      },
      {
        id: 'tools',
        labelEn: 'Tools',
        labelAr: 'الأدوات',
        pdfQuickEn: `${SITE_COUNTS.totalTools} cross-platform browser workflows (macOS, Windows, Linux, iOS, Android) including EN/AR RTL interface.`,
        pdfQuickAr: `${SITE_COUNTS.totalTools} مساراً عبر المتصفح على كل الأنظمة (Windows وmacOS وLinux وiOS وAndroid) بواجهة عربية RTL وإنجليزية كاملة.`,
        competitorEn:
          'TODO: Verify the current web tool catalog and Windows desktop installer compatibility on pdf24.org.',
        competitorAr:
          'TODO: تحقّق من قائمة أدوات الويب وتوافق برنامج سطح المكتب لنظام Windows على الموقع الرسمي لـ PDF24.',
      },
      {
        id: 'offline',
        labelEn: 'Offline Support',
        labelAr: 'العمل أوفلاين',
        pdfQuickEn:
          'Cross-platform offline PWA (no native installer required) via cached static bundles and local WASM/font assets.',
        pdfQuickAr:
          'يعمل أوفلاين عبر المتصفح كتطبيق PWA على جميع الأنظمة دون تثبيت برنامج منفصل.',
        competitorEn:
          'TODO: Verify Windows PDF24 Creator offline installer details and non-Windows support on pdf24.org.',
        competitorAr:
          'TODO: تحقّق من تفاصيل العمل أوفلاين عبر برنامج PDF24 Creator على Windows ومدى دعم الأنظمة الأخرى على الموقع الرسمي.',
      },
    ],
    whenToCheckEn: [
      'Choose PDFQuick if you want zero-install browser execution across macOS, Linux, Windows, and mobile with Arabic RTL support and live network verification (/verify).',
      'Check PDF24 directly on pdf24.org if you specifically want a native Windows virtual printer / desktop suite (verify current OS support and terms officially).',
    ],
    whenToCheckAr: [
      'اختر PDFQuick إذا كنت تفضل التشغيل المباشر من المتصفح دون تثبيت برامج على Windows وmacOS وLinux والجوال مع دعم العربية RTL وفحص الشبكة عبر /verify.',
      'راجع PDF24 عبر موقعه الرسمي إذا كنت تحتاج إلى طابعة افتراضية أصلية أو حزمة تثبيت مخصصة لنظام Windows (تحقق من المتطلبات والشروط رسمياً).',
    ],
    faqsEn: [
      {
        question: 'Why does PDFQuick highlight TODO instead of quoting PDF24 specs?',
        answer:
          'External product limits and architectural details may change between releases. Marking unverified external items as TODO prevents stale or inaccurate statements.',
      },
      {
        question: 'Does PDFQuick work on macOS, Linux, and mobile browsers without installing an .exe?',
        answer:
          'Yes. Because PDFQuick runs purely inside standard WebAssembly and browser APIs (and caches offline as a PWA), no OS-specific desktop installer is needed.',
      },
      {
        question: 'When was this comparison last reviewed?',
        answer: `Last reviewed on ${LAST_COMPETITOR_REVIEW_DATE}. Always verify on the competitor’s official website.`,
      },
      {
        question: 'How does PDFQuick verify zero-AGPL dependency compliance?',
        answer:
          'You can inspect our automated open-source license audit and full package inventory at /licenses.',
      },
    ],
    faqsAr: [
      {
        question: 'لماذا نضع TODO في خانات PDF24 بدلاً من نقل تفاصيل قديمة؟',
        answer:
          'تتغير سياسات الويب وحدود الملفات وإصدارات سطح المكتب بمرور الوقت، لذا يوضح TODO أن المعلومة تتطلب تحققاً مباشراً من الموقع الرسمي للمنافس بدلاً من التخمين.',
      },
      {
        question: 'هل يعمل PDFQuick على macOS وLinux والجوال دون تنزيل برنامج exe؟',
        answer:
          'نعم، يعتمد بالكامل على واجهات المتصفح القياسية وWebAssembly ويعمل كتطبيق PWA دون مثبت خاص بنظام تشغيل محدد.',
      },
      {
        question: 'متى تمت آخر مراجعة لهذه المقارنة؟',
        answer: `آخر مراجعة بتاريخ ${LAST_COMPETITOR_REVIEW_DATE}. تحقق دائماً من الموقع الرسمي للمنافس.`,
      },
      {
        question: 'كيف يوثق PDFQuick تراخيص المكتبات المستخدمة؟',
        answer:
          'يمكنك استعراض جدول التراخيص المولّد آلياً وإشعارات المصادر المفتوحة على صفحة /licenses.',
      },
    ],
  },
};

export const COMPETITOR_COMPARISON_LIST: CompetitorComparisonSpec[] = [
  COMPETITOR_COMPARISONS['pdfquick-vs-ilovepdf'],
  COMPETITOR_COMPARISONS['pdfquick-vs-smallpdf'],
  COMPETITOR_COMPARISONS['pdfquick-vs-pdf24'],
];
