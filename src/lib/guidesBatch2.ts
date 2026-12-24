import type { GuideSpec } from './guidesTypes.ts';

export const GUIDES_BATCH_2: GuideSpec[] = [
  {
    id: 7,
    slug: 'financial-documents-privacy',
    batch: 2,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/redact-pdf', labelEn: 'Redact Financial PDF', labelAr: 'طمس المستندات المالية' },
      { path: '/edit-pdf-metadata', labelEn: 'Clean PDF Metadata', labelAr: 'مسح البيانات الوصفية' },
      { path: '/banking/financial-pdf-form-filler', labelEn: 'Financial Form Filler', labelAr: 'تعبئة النماذج المالية' },
      { path: '/banking/us-banks', labelEn: 'US Bank Format Guide', labelAr: 'دليل كشوف البنوك' },
    ],
    en: {
      title: 'Financial Document Privacy Checklist Before Sharing PDFs',
      description:
        'Remove full account digits, hidden XMP history, and annotation leftovers locally in browser RAM before sending bank statements to third parties.',
      h1: 'Financial Document Privacy Checklist Before Sharing PDFs',
      categoryLabel: 'Financial Privacy',
      directAnswer: "Before sharing a financial PDF, review visible account numbers, redact only information the recipient does not need, remove metadata where appropriate, and verify the exported file. Redaction and metadata cleanup are separate tasks; neither should be assumed to remove every possible hidden data source.",
      openingOutcome: [
        'Underwriters, landlords, and tax preparers routinely ask for bank statements or income packets to confirm cash flow, yet rarely need your full routing identifier, unmasked card suffix, or hidden software author history. Preparing a clean financial PDF inside browser RAM strips those extra exposure points before the file crosses an email inbox.',
        'Following this checklist leaves recipients with clear transaction lines on untouched pages while removing concealed metadata and sensitive strings.',
      ],
      sections: [
        {
          heading: '1. Audit Visible Account Numbers and Hidden Structures First',
          paragraphs: [
            'Most financial statements expose risk in two places: printed digits in headers and invisible catalog structures underneath. When you load a statement into Redact PDF, PDFQuick inspects the file inside browser RAM and displays whether Info dictionary keys, XMP XML packets, page annotations, AcroForm fields, or OCProperties layers are present.',
            'Because the tool has no upload server, your initial inspection runs directly inside your tab without transferring routing or tax numbers across the network.',
          ],
          toolLink: {
            label: 'Inspect & Redact Financial PDF',
            to: '/redact-pdf',
          },
        },
        {
          heading: '2. Redact Selected Fields and Scrub Metadata Cleanly',
          paragraphs: [
            'Drag blackout rectangles over account identifiers or use Find & auto-mark on text-layer pages to locate exact account numbers or client strings on the active page. Under default Targeted Mode, pages carrying redaction boxes flatten into clean images painted with masks while untouched transaction pages stay sharp vector text.',
            'Keep metadata scrubbing enabled so Info trailer keys (Title, Author, Creator, Producer, Dates), XMP streams, annotations, and AcroForm data vanish on export. If you only need to adjust visible properties on a non-redacted packet, Edit PDF Metadata clears XMP packets as well. And if you need to draft clean local proof forms, open the Financial PDF Form Filler.',
          ],
          bullets: [
            'Choose Balanced (144 DPI) for standard email portals or Compact (108 DPI) to stay under strict portal caps.',
            'Switch to Deep-Flatten All Pages only if you suspect invisible comments or OCR layers across unmarked sheets.',
            'Check our independent US Bank Guide for non-affiliated reference notes on US bank statement formats.',
          ],
          toolLink: {
            label: 'Fill Financial PDF Forms Locally',
            to: '/banking/financial-pdf-form-filler',
          },
        },
        {
          heading: '3. Confirm Cleanup Yourself Before Clicking Send',
          paragraphs: [
            'After downloading the sanitized statement, run a quick manual audit on your device: open the file, press Ctrl+F for any redacted account digits, try dragging your cursor across each blackout region, and check the Post-Export Security Verification panel for remaining text runs on redacted pages. Test network isolation on `/verify` whenever your team needs an observable local check.',
          ],
          toolLink: {
            label: 'Clean Standalone PDF Metadata',
            to: '/edit-pdf-metadata',
          },
        },
      ],
      cannotDoHeading: 'What This Workflow Cannot Do',
      cannotDoItems: [
        'Cannot inspect bank portals or control what an underwriter or landlord saves once you upload your sanitized copy.',
        'Cannot locate account digits automatically inside flat scanned image PDFs without manual redaction boxes drawn over them.',
        'Cannot preserve selectable text on redacted pages because flattening those pages into images removes their underlying text streams.',
        'Cannot claim affiliation with any bank; US Bank Guide notes are strictly independent formatting references.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E suites in this project (`tests/e2e/redaction-proof.spec.ts`, `tests/e2e/tools-functional.spec.ts`, and `tests/e2e/phase-v-features.spec.ts`) verified synthetic fixtures:',
      testedSteps: [
        'In `tests/e2e/redaction-proof.spec.ts`, synthetic SSN (`123-45-6789`), account digits (`9876-5432-1098`), and drawn regions on page 1 of a synthetic fixture were removed cleanly across `pdftotext`, `pdf-lib`, `qpdf --json`, and raw byte scans.',
        'In `tests/e2e/tools-functional.spec.ts`, `/edit-pdf-metadata` updated Info fields and deleted the catalog `/Metadata` XMP packet on a synthetic PDF.',
        'In `tests/e2e/tools-functional.spec.ts`, `/banking/financial-pdf-form-filler` generated US Letter (612 × 792 pt) and Arabic A4 (595 × 842 pt) synthetic output PDFs.',
        'In `tests/e2e/phase-v-features.spec.ts`, `/banking/us-banks` rendered the independent non-affiliation notice clearly in EN and AR.',
      ],
      faqs: [
        {
          question: 'Should I use Protect PDF or Redact PDF before sending a bank statement?',
          answer:
            'Use Redact PDF when the recipient should read part of the document while specific account digits must be erased. Add an Open Password in Protect PDF afterward if you also want to lock email delivery.',
        },
        {
          question: 'Does clearing metadata remove my transaction history inside the pages?',
          answer:
            'No. Metadata scrubbing deletes trailer Info fields, XMP packets, annotations, and form dictionaries without altering visible statement rows outside redaction boxes.',
        },
        {
          question: 'Are PDFQuick banking guides affiliated with US banks?',
          answer:
            'No. Every banking guide on PDFQuick carries an explicit independent-guide notice and has no partnership or affiliation with any bank.',
        },
        {
          question: 'How can I verify that redacted digits are gone before emailing?',
          answer:
            'Open the downloaded PDF yourself, press Ctrl+F for the removed digits, and try selecting text over the black boxes.',
        },
      ],
    },
    ar: {
      title: 'حماية خصوصية الوثائق المالية قبل إرسالها للجهات',
      description:
        'تخلّص من أرقام الحسابات الزائدة وحقول المؤلف وبيانات XMP داخل متصفحك قبل إرسال كشوف الحساب أو العقود المالية للبنوك والمؤجرين.',
      h1: 'حماية خصوصية الوثائق المالية قبل إرسالها للجهات',
      categoryLabel: 'الخصوصية المالية',
      directAnswer: "قبل مشاركة مستند مالي بصيغة PDF، راجع أرقام الحسابات الظاهرة، وأخفِ فقط المعلومات التي لا يحتاجها المستلم، ونظّف البيانات الوصفية عند الحاجة، ثم افحص الملف الناتج. إخفاء المحتوى وتنظيف البيانات الوصفية عمليتان منفصلتان، ولا ينبغي افتراض أن أياً منهما يزيل كل مصدر بيانات مخفي.",
      openingOutcome: [
        'يطلب المؤجرون وشركات التمويل ومكاتب المحاسبة كشف حساب أو مستند دخل للتحقق من الملاءة، لكنهم نادراً ما يحتاجون إلى رقم التوجيه المصرفي كاملاً أو بيانات المؤلف والبرنامج المخزنة داخل الملف. تجهيز نسختك المالية محلياً في المتصفح يزيل هذه الزوائد الحساسة قبل خروج المرفق من جهازك.',
        'باتباع هذه الخطوات تسلم الجهة الطالبة الأرقام المطلوبة بوضوح، مع محو السطور المحجوبة والبيانات الوصفية الخفية من الملف المرسل.',
      ],
      sections: [
        {
          heading: '1. فحص الأرقام الظاهرة والبيانات الوصفية الخفية أولاً',
          paragraphs: [
            'تأتي ثغرات الخصوصية في الكشوف المالية غالباً من مصدرين: بيانات تعريف ظاهرة على الورقة مثل رقم التوجيه المصرفي أو أرقام البطاقات، وبنية وصفية داخلية مثل حقول Info (المؤلف والعنوان والتواريخ واسم البرنامج المنشئ) وحزم XMP والتعليقات وحقول النماذج وطبقات المحتوى (OCProperties). عند إدراج الملف في أداة الطمس الآمن، يفحص المتصفح هذه العناصر محلياً ويعرض حالة كل منها بوضوح دون إرسال الملف إلى أي خادم.',
            'يساعدك هذا الفحص المبدئي على معرفة ما يحمله الملف فعلياً قبل بدء الحجب ومراجعته بنداً ببند.',
          ],
          toolLink: {
            label: 'فحص وطمس الوثائق المالية',
            to: '/redact-pdf',
          },
        },
        {
          heading: '2. حجب البنود الحساسة وتنظيف XMP قبل الحفظ',
          paragraphs: [
            'ارسم مربعات طمس يدوياً فوق أرقام الحساب أو الهوية، أو ابحث عن رقم محدد في الصفحة الحالية لتحديده تلقائياً عبر خيار التحديد التلقائي للنص. في الوضع المستهدف الافتراضي، تتحول الصفحات التي رسمت عليها فقط إلى صور نقطية مع مسح مجرى النص الأصلي فيها، بينما تبقى بقية الصفحات بنصوصها المتجهة القابلة للقراءة والبحث.',
            'أبقِ خيار مسح البيانات الوصفية مفعّلاً لحذف مفاتيح Info وXMP والتعليقات وحقول AcroForm. وإذا أردت فقط تعديل العنوان أو المؤلف دون طمس صفحات، فاستخدم أداة تحرير البيانات الوصفية. كما يمكنك إعداد نماذج مالية نظيفة محلياً بمقاس Letter أو A4 عبر أداة تعبئة النماذج المالية.',
          ],
          bullets: [
            'اختر دقة 144 DPI لتوازن الوضوح والحجم، أو 108 DPI لتصغير المرفق عند وجود حد ضيق للبريد.',
            'فعّل خيار التسطيح الشامل فقط إذا اشتبهت في وجود تعليقات أو طبقات OCR خفية في بقية الصفحات.',
            'يضم دليل البنوك الأمريكية ملاحظات مستقلة للتنسيقات دون أي تبعية أو شراكة مع أي بنك.',
          ],
          toolLink: {
            label: 'فتح أداة النماذج المالية المحلية',
            to: '/banking/financial-pdf-form-filler',
          },
        },
        {
          heading: '3. التحقق الذاتي قبل الإرسال',
          paragraphs: [
            'افتح الملف المحفوظ على جهازك قبل إرساله لأي جهة، وجرّب البحث عبر Ctrl+F عن الأرقام المحجوبة، وحاول تظليل المربعات السوداء بالمؤشر للتأكد من تعذر النسخ، وراجع ملخص التحقق بعد التصدير الذي يقارن المظهر قبل الطمس وبعده ويفحص المقاطع النصية المتبقية. كما يمكنك اختبار عزل الشبكة عبر `/verify` إذا أردت التحقق بنفسك من عدم إرسال أي طلبات خارجية.',
          ],
          toolLink: {
            label: 'مسح أو تعديل البيانات الوصفية وحدها',
            to: '/edit-pdf-metadata',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الخطوات فعله',
      cannotDoItems: [
        'لا تتحكم في ما تحتفظ به البوابات الخارجية أو الجهات المستلمة بعد رفع الملف إليها.',
        'لا تتعرف تلقائياً على الأرقام داخل الصفحات الممسوحة ضوئياً كصور دون رسم مربعات الحجب يدوياً.',
        'لا تبقي النص قابلاً للتحديد في الصفحة المطموسة لأن تحويل تلك الصفحة إلى صورة هو آلية التخلص من النص.',
        'لا تمثل شراكة مع أي بنك؛ أدلة البنوك الموجودة في الموقع إرشادات مستقلة فقط.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحققت الاختبارات الآلية في مشروعنا (`tests/e2e/redaction-proof.spec.ts` و`tests/e2e/tools-functional.spec.ts` و`tests/e2e/phase-v-features.spec.ts`) على عينات اختبار اصطناعية:',
      testedSteps: [
        'في `tests/e2e/redaction-proof.spec.ts`، حُجبت أرقام افتراضية ومنطقة مرسومة في الصفحة الأولى من عينة اختبار مع إبقاء الثانية سليمة، وأكدت `pdftotext` و`pdf-lib` و`qpdf --json` اختفاء النصوص المحجوبة وحقول Info وXMP.',
        'في `tests/e2e/tools-functional.spec.ts`، جرى تعديل البيانات الوصفية لعينة في `/edit-pdf-metadata` مع حذف حزمة `/Metadata` (XMP).',
        'في الاختبار الآلي نفسه، أنتجت أداة `/banking/financial-pdf-form-filler` نماذج اختبار بمقاس US Letter للإنجليزية وA4 للعربية.',
        'في `tests/e2e/phase-v-features.spec.ts`، تحقق الفحص من ظهور تنبيه الاستقلالية وعدم التبعية لأي بنك بوضوح في `/banking/us-banks` و`/ar/banking/us-banks`.',
      ],
      faqs: [
        {
          question: 'هل أستخدم كلمة المرور أم الطمس قبل إرسال كشف الحساب؟',
          answer:
            'استخدم الطمس الآمن متى أردت أن يقرأ المستلم بقية الكشف مع إخفاء أرقام محددة؛ ويمكنك بعدها قفل الملف بكلمة مرور إذا أردت حماية الإرسال.',
        },
        {
          question: 'هل يؤثر مسح البيانات الوصفية على جدول المعاملات داخل الصفحات؟',
          answer:
            'لا؛ يزيل مسح البيانات الوصفية حقول الملف الخفية (مثل المؤلف وXMP والتعليقات) دون تغيير الجداول الظاهرة خارج مربعات الطمس.',
        },
        {
          question: 'هل أدلة البنوك في PDFQuick تابعة للبنوك المذكورة؟',
          answer:
            'لا؛ كل دليل مالي يتضمن تنبيهاً صريحاً بأن الموقع مستقل ولا يرتبط بأي مؤسسة مصرفية.',
        },
        {
          question: 'كيف أتأكد بنفسي من اختفاء الرقم بعد الطمس؟',
          answer:
            'افتح الملف المحفوظ واضغط Ctrl+F للبحث عن الرقم المحذوف وحاول تحديد منطقة المربع الأسود بالمؤشر للتحقق.',
        },
      ],
    },
  },
  {
    id: 8,
    slug: 'split-large-pdf',
    batch: 2,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/split-pdf', labelEn: 'Split PDF Tool', labelAr: 'أداة تقسيم PDF' },
      { path: '/extract-pdf-pages', labelEn: 'Extract Specific Pages', labelAr: 'استخراج صفحات محددة' },
      { path: '/compress-pdf', labelEn: 'Compress PDF Tool', labelAr: 'أداة ضغط PDF' },
      { path: '/verify', labelEn: 'Verify Network Activity', labelAr: 'فحص حركة الشبكة' },
    ],
    en: {
      title: 'How to Split a Large PDF by Ranges or Fixed Chunks',
      description:
        'Divide bulky manuals, tender bids, or financial binders into page ranges, equal N-page chunks, or single-page ZIP archives locally inside your browser.',
      h1: 'How to Split a Large PDF by Ranges or Fixed Chunks',
      categoryLabel: 'Document Splitting',
      directAnswer: "To split a large PDF, open the Split PDF tool, choose page ranges or a fixed number of pages per file, review the output groups, and download the resulting PDFs or ZIP archive. Check the page ranges carefully before sharing separate sections.",
      openingOutcome: [
        'Suppose a government tender portal limits uploads to smaller PDF attachments, while your engineering team exported one 32-page project dossier containing appendices, drawings, and signatures together. Splitting that binder locally into exact ranges or balanced multi-page parts gives you clean, unflattened PDFs ready to submit individually without uploading sensitive bids online.',
        'At the end of this workflow, every split part keeps original vector typography intact inside the page slices you selected.',
      ],
      sections: [
        {
          heading: 'Three Built-In Splitting Modes Inside Split PDF',
          paragraphs: [
            'Drop your source document onto Split PDF. Before launching a Web Worker (`pdfProcessing.worker`), PDFQuick validates file size against your device 4× RAM cap—stopping cleanly upfront on mobile if a file exceeds safe browser memory instead of crashing mid-parse.',
            'Once loaded, pick the splitting strategy matching your submission rule. Custom Page Range creates one new PDF from intervals such as `1-3, 5`; Separate Every Page turns each sheet into a standalone PDF bundled in a JSZip archive; and Split in Groups breaks the file into equal N-page PDFs zipped neatly together.',
          ],
          bullets: [
            'Live range summary updates immediately so you see output page totals before splitting.',
            'Tap Odd Pages or Even Pages quick buttons to auto-populate ranges such as `1, 3, 5` or `2, 4`.',
            'Out-of-range page numbers turn the live summary indicator red immediately so typos are caught upfront.',
          ],
          toolLink: {
            label: 'Open Split PDF Workspace',
            to: '/split-pdf',
          },
        },
        {
          heading: 'When to Use Visual Extraction or Image Compression Instead',
          paragraphs: [
            'If you prefer clicking visual page thumbnails to hand-pick scattered exhibits rather than typing page intervals, switch to Extract PDF Pages. On the other hand, if splitting alone still leaves an individual 5-page scanned chapter over a tight portal cap, pass just that separated chapter into Compress PDF afterward.',
          ],
          toolLink: {
            label: 'Pick Visually with Extract Pages',
            to: '/extract-pdf-pages',
          },
        },
        {
          heading: 'Check Output Parts and Network Isolation Yourself',
          paragraphs: [
            'Open each exported PDF or unzip the downloaded archive on your computer to verify page count, margins, and Ctrl+F text searchability on every part. You can also watch browser DevTools Network requests or run `/verify` to confirm no pages leave your browser during splitting.',
          ],
          toolLink: {
            label: 'Compress Individual Split Parts',
            to: '/compress-pdf',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot split encrypted password-locked PDFs before you decrypt them locally via Unlock PDF.',
        'Cannot override hardware browser memory ceilings when processing massive scanned files on low-RAM phones.',
        'Cannot automatically detect chapter boundaries or invoice headings—you supply page ranges or chunk counts manually.',
        'Cannot compress oversized high-DPI images inside a single heavy page; pair with Compress PDF if individual pages stay large.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E suites in this project (`tests/e2e/tools-functional.spec.ts`, `tests/e2e/phase-e1-landing-pages.spec.ts`, `tests/e2e/phase2-workers.spec.ts`, and `tests/e2e/phase2-memory-guard.spec.ts`) verified synthetic fixtures:',
      testedSteps: [
        'In `tests/e2e/tools-functional.spec.ts`, a synthetic 4-page PDF was split with range `2, 4` on `/split-pdf`, and `PDFDocument.load` + `pdftotext` verified only pages 2 and 4 existed.',
        'In `tests/e2e/phase-e1-landing-pages.spec.ts`, live range summary updates, Odd (`1, 3, 5`), Even (`2, 4`), and out-of-range (`99`) red error alerts rendered accurately on a 5-page fixture.',
        'In `tests/e2e/phase2-workers.spec.ts` and `tests/e2e/phase2-memory-guard.spec.ts`, execution ran in `pdfProcessing.worker`, and a simulated low-RAM mobile context on `/ar/split-pdf` stopped a 45 MB fixture before launching workers.',
      ],
      faqs: [
        {
          question: 'Does splitting a PDF reduce text sharpness or flatten fonts?',
          answer:
            'No. Split PDF copies requested pages directly using pdf-lib inside a Web Worker, keeping vector text and embedded fonts intact.',
        },
        {
          question: 'How does PDFQuick deliver multiple split PDF parts?',
          answer:
            'When choosing Separate Every Page or chunk splits, the browser compresses all resulting PDF files into one downloadable ZIP archive via JSZip so browsers do not block multi-file prompts.',
        },
        {
          question: 'What happens if my file exceeds mobile browser RAM?',
          answer:
            'The pre-flight 4× RAM guard stops oversized files with an explicit memory alert prior to launching processing workers.',
        },
        {
          question: 'Are pages uploaded when splitting sensitive contracts?',
          answer:
            'No upload endpoint exists; you can verify zero outbound network transfers in DevTools Network tab or on /verify.',
        },
      ],
    },
    ar: {
      title: 'تقسيم ملف PDF كبير إلى أجزاء أو نطاقات صفحات محلياً',
      description:
        'قسّم العقود والكتيبات الضخمة في متصفحك حسب نطاق صفحات أو كل N صفحات أو كل صفحة مستقلة داخل أرشيف ZIP دون رفع الملف.',
      h1: 'تقسيم ملف PDF كبير إلى أجزاء أو نطاقات صفحات محلياً',
      categoryLabel: 'تقسيم المستندات',
      directAnswer: "لتقسيم ملف PDF كبير، افتح أداة تقسيم PDF، واختر نطاقات الصفحات أو عدداً ثابتاً من الصفحات لكل ملف، ثم راجع المجموعات الناتجة ونزّل ملفات PDF أو أرشيف ZIP. تأكد من نطاقات الصفحات قبل مشاركة كل جزء.",
      openingOutcome: [
        'عند التقديم على منصة مناقصات أو بوابة إدارية تحدد حجماً ضيقاً للمرفق، بينما يضم ملفك اثنتين وثلاثين صفحة من الملاحق والرسومات والتواقيع، تحتاج لفصل الوثيقة إلى أجزاء واضحة دون رفعها لموقع خارجي. تنفيذ التقسيم في ذاكرة متصفحك يمنحك ملفات مستقلة بنفس دقة النصوص الأصلية.',
        'توضح الخطوات التالية اختيار نمط التقسيم المناسب والتحقق من النتيجة قبل رفعها للجهة المطلوبة.',
      ],
      sections: [
        {
          heading: 'أنماط التقسيم الثلاثة داخل الأداة',
          paragraphs: [
            'أضف ملف PDF الكبير إلى أداة تقسيم PDF من جهازك أو عبر السحب والإفلات. يتحقق المتصفح أولاً من ملاءمة الحجم لسقف الذاكرة (بمعامل 4× من حجم الملف) قبل تشغيل `pdfProcessing.worker`، حتى تتوقف الملفات الفائقة لقدرة ذاكرة الهاتف برسالة واضحة ومبكرة بدلاً من إغلاق التبويب فجأة أثناء القراءة.',
            'بعد التحميل اختر الوضع الملائم لمهمتك: استخراج نطاق صفحات مخصص مثل `1-3, 5` في ملف PDF واحد مختصر، أو فصل كل صفحة إلى ملف PDF مستقل مضغوط داخل أرشيف ZIP عبر مكتبة JSZip حتى لا يحجب المتصفح تعدد النوافذ، أو تقسيم الوثيقة إلى مجموعات متساوية كل منها بعدد N صفحات لتسهيل الإرسال على دفعات.',
          ],
          bullets: [
            'ملخص فوري أسفل الإدخال يوضح عدد الصفحات الناتجة قبل بدء التنفيذ.',
            'أزرار تعبئة سريعة لاختيار الصفحات الفردية (`1, 3, 5`) أو الزوجية (`2, 4`) بضغطة واحدة.',
            'تنبيه لوني أحمر فوري عند كتابة رقم صفحة خارج حدود المستند لتدارك الأخطاء الإملائية مبكراً.',
            'دعم إلغاء العملية في أي لحظة لإيقاف الـ Worker فوراً واستعادة ذاكرة المتصفح.',
          ],
          toolLink: {
            label: 'فتح أداة تقسيم PDF',
            to: '/split-pdf',
          },
        },
        {
          heading: 'الاختيار البصري أو ضغط الأجزاء بعد التقسيم',
          paragraphs: [
            'إذا كنت تفضل رؤية مصغرات الصفحات والنقر على أوراق متفرقة بدلاً من كتابة أرقام الصفحات يدوياً، انتقل إلى أداة استخراج الصفحات التي تعرض كل صفحة كبطاقة مرئية. وإذا بقي جزء ممسوح ضوئياً أكبر من حد البوابة بعد فصله، مرّر ذلك الجزء وحده على أداة ضغط PDF لتقليص وزن الصور بداخله.',
          ],
          toolLink: {
            label: 'اختيار الصفحات بالمعاينة البصرية',
            to: '/extract-pdf-pages',
          },
        },
        {
          heading: 'فحص الملفات الناتجة والتأكد من عدم الإرسال',
          paragraphs: [
            'افتح كل ملف مقسّم على جهازك (أو فك ضغط ملف ZIP في مجلد محلي) وتحقق بنفسك من تسلسل الصفحات وعددها الإجمالي وتطابق الأجزاء المختارة ووضوح الجداول وحواف الهوامش وإمكانية تحديد النصوص والبحث عبر Ctrl+F. وللتأكد عملياً من بقاء المستند محلياً دون رفع، راقب تبويب Network في أدوات المطورين بمتصفحك أثناء التشغيل أو اختبر صفحة `/verify` لمراقبة النشاط.',
          ],
          toolLink: {
            label: 'ضغط الأجزاء المنفصلة عند الحاجة',
            to: '/compress-pdf',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تقسّم ملفات PDF المحمية بكلمة مرور قبل فك قفلها محلياً في أداة فتح القفل.',
        'لا تتجاوز الحد الفيزيائي لذاكرة الهاتف عند إدراج ملفات ضخمة جداً تتعدى سقف 4× RAM.',
        'لا تتعرف تلقائياً على عناوين الفصول لتقسيمها؛ يتطلب الأمر تحديد النطاق أو عدد الصفحات لكل جزء.',
        'لا تقلص وحدها وزن الصور الثقيلة داخل صفحة منفردة دون تمرير الجزء على أداة الضغط.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'فحصت الاختبارات الآلية في مشروعنا (`tests/e2e/tools-functional.spec.ts` و`tests/e2e/phase-e1-landing-pages.spec.ts` و`tests/e2e/phase2-workers.spec.ts` و`tests/e2e/phase2-memory-guard.spec.ts`) عينات اختبار اصطناعية:',
      testedSteps: [
        'في `tests/e2e/tools-functional.spec.ts`، فُصلت عينة من 4 صفحات بالنطاق `2, 4` في `/split-pdf`، وأثبت `PDFDocument.load` و`pdftotext` وجود الصفحتين 2 و4 فقط.',
        'في `tests/e2e/phase-e1-landing-pages.spec.ts`، فُحص الملخص الفوري وأزرار الفردي والزوجي وظهور تحذير الخطأ الأحمر عند إدخال `99` لعينة من 5 صفحات.',
        'في `tests/e2e/phase2-workers.spec.ts` و`phase2-memory-guard.spec.ts`، نُفذ التقسيم داخل `pdfProcessing.worker`، ورفض حارس الذاكرة في `/ar/split-pdf` عينة 45 ميجابايت قبل تشغيل أي Worker.',
      ],
      faqs: [
        {
          question: 'هل يقلل التقسيم من دقة الخطوط أو الجداول؟',
          answer:
            'لا؛ تنسخ الأداة الصفحات المختارة عبر مكتبة pdf-lib داخل Web Worker مع بقاء النصوص المتجهة والخطوط المضمنة كما هي دون تحويلها إلى صور.',
        },
        {
          question: 'كيف أحصل على الملفات عند تقسيم كل صفحة وحدها؟',
          answer:
            'تجمع الأداة كافة الملفات المنفصلة داخل ملف ZIP واحد عبر JSZip حتى تحصل عليها دفعة واحدة دون أن يحظر المتصفح نوافذ التنزيل المتعددة.',
        },
        {
          question: 'ماذا يحدث إذا تجاوز الملف قدرة ذاكرة هاتفي؟',
          answer:
            'يوقف فحص الذاكرة المسبق الملفات التي تتجاوز السقف الآمن ويعرض تنبيهاً واضحاً قبل بدء المعالجة لتجنب تعطل التبويب.',
        },
        {
          question: 'هل تُرسل صفحات العقد إلى خادم أثناء التقسيم؟',
          answer:
            'لا؛ تجري القراءة والتقسيم في ذاكرة المتصفح، ويمكنك فحص طلبات الشبكة بنفسك عبر DevTools أو صفحة /verify.',
        },
      ],
    },
  },
  {
    id: 9,
    slug: 'repair-damaged-pdf',
    batch: 2,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/repair-pdf', labelEn: 'Repair PDF Tool', labelAr: 'أداة إصلاح PDF' },
      { path: '/unlock-pdf', labelEn: 'Unlock PDF First', labelAr: 'فتح قفل PDF أولاً' },
      { path: '/verify', labelEn: 'Verify Network Activity', labelAr: 'فحص حركة الشبكة' },
    ],
    en: {
      title: 'How to Repair a Damaged PDF Locally Without False Promises',
      description:
        'Rebuild broken PDF cross-reference tables and stream headers via client-side qpdf-wasm or Clean Page Rebuild inside your browser without uploading files.',
      h1: 'How to Repair a Damaged PDF Locally Without False Promises',
      categoryLabel: 'File Recovery',
      directAnswer: "To try repairing a damaged PDF, open the Repair PDF tool and run the available local repair method. Recovery depends on how the file is damaged; some missing or corrupted data cannot be reconstructed. Keep the original file and inspect the repaired copy before relying on it.",
      openingOutcome: [
        'Nothing stalls a deadline faster than downloading a tax notice or architectural export that shows a corrupted XRef table error when double-clicked. Running a browser-local structural pass via WebAssembly `qpdf-wasm` rebuilds broken object offset tables when intact object streams survive, without sending unreadable corporate PDFs to external servers.',
        'Just as important: if raw binary headers or compressed content streams are missing beyond recovery, the tool surfaces exit diagnostics honestly instead of pretending broken files succeeded.',
      ],
      sections: [
        {
          heading: 'Why Some Broken PDFs Recover While Others Do Not',
          paragraphs: [
            'PDF files rely on an internal cross-reference (`xref`) table at the tail of the file telling viewers the exact byte offset of every page and font object. When an abrupt download cut or buggy PDF generator corrupts `startxref` pointers while page objects remain readable, `qpdf-wasm` can scan objects and write a clean cross-reference table.',
            'Conversely, if an unrecoverable network interruption truncated critical image streams inside the middle of the file, or the input is plain non-PDF garbage missing a `%PDF-` signature within the first kilobyte, no parser can invent missing pages.',
          ],
          toolLink: {
            label: 'Open Repair PDF Workspace',
            to: '/repair-pdf',
          },
        },
        {
          heading: 'Choosing Between QPDF Recovery and Clean Page Rebuild',
          paragraphs: [
            'Repair PDF provides local recovery options along with visible diagnostic feedback (`qpdf` exit codes and stderr warning lines). Standard `qpdf-wasm` recovery repairs object streams and trailers cleanly, while `Clean Page Rebuild` copies salvageable pages through `pdf-lib` inside a Web Worker.',
            'If a broken document is password-encrypted, recovery fails intentionally with guidance pointing you to Unlock PDF first so you can decrypt authorized copies locally before re-indexing.',
          ],
          bullets: [
            'Verifies `%PDF-` binary signature upfront and rejects truncated non-PDF payloads cleanly.',
            'Displays diagnostic warning count and raw stderr excerpts returned by local `qpdf-wasm`.',
            'Enforces the unified 4× browser RAM cap and cancels active processing cleanly when stopped.',
          ],
          toolLink: {
            label: 'Unlock Encrypted Files First',
            to: '/unlock-pdf',
          },
        },
        {
          heading: 'Inspect Every Recovered Page Yourself After Saving',
          paragraphs: [
            'Recovery tools occasionally repair trailers while omitting damaged individual annotations or partial graphics. Open your repaired PDF yourself, flip through all pages, run Ctrl+F on key names or numbers, and compare total page count against the original invoice or report. You can test network isolation on `/verify` anytime.',
          ],
          toolLink: {
            label: 'Verify Zero File Uploads',
            to: '/verify',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot reconstruct text or scanned pages that were literally truncated or overwritten with zero bytes mid-download.',
        'Cannot repair files missing a `%PDF-` header signature or plain text files disguised with a `.pdf` extension.',
        'Cannot bypass open passwords; encrypted documents must be unlocked locally first before rebuilding.',
        'Cannot restore interactive features stripped by severe stream corruption—always verify page-by-page visually afterward.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/repair-pdf.spec.ts`) verified synthetic XRef repair and invalid header rejection. The fixture is synthetic; recovery on a particular damaged real-world file depends on how much of its original data remains:',
      testedSteps: [
        'In `tests/e2e/repair-pdf.spec.ts`, a synthetic PDF with corrupted `startxref` and object offsets ran through QPDF Recovery on `/repair-pdf` and displayed `repair-diagnostics`.',
        'The exported fixture loaded via `PDFDocument.load` with matching 2-page count and readable `REPAIR_OK` text verified via `pdftotext`.',
        'Truncated non-PDF garbage bytes masked as `.pdf` triggered an explicit `[role="alert"]` failure notice without crashing.',
        'Playwright checks on `/ar/repair-pdf` verified RTL layout, zero inline styles, and recovery of the built-in damaged Arabic sample (`تجربة ملف PDF تالف`).',
      ],
      faqs: [
        {
          question: 'When is QPDF Recovery likely to succeed?',
          answer:
            'Recovery has a solid chance of succeeding when a PDF fails to open due to a broken cross-reference table, damaged trailer, or corrupted byte offsets while the underlying page objects still exist inside the file.',
        },
        {
          question: 'What does an honest failure error mean when uploading a broken file?',
          answer:
            'If the %PDF- header is absent or raw streams inside the body are fatally truncated, the engine reports qpdf diagnostics instead of producing a blank or misleading export.',
        },
        {
          question: 'Should I check the repaired document before forwarding it?',
          answer:
            'Yes. Always open the repaired PDF locally and verify page count, figures, and visual layout page by page before sharing.',
        },
      ],
    },
    ar: {
      title: 'إصلاح ملف PDF تالف محلياً دون وعود غير واقعية',
      description:
        'أعِد بناء جدول الفهرسة التالف (XRef) وهياكل PDF داخل متصفحك عبر qpdf-wasm أو إعادة بناء الصفحات النظيفة دون رفع ملفك.',
      h1: 'إصلاح ملف PDF تالف محلياً دون وعود غير واقعية',
      categoryLabel: 'استرداد الملفات',
      directAnswer: "لمحاولة إصلاح ملف PDF تالف، افتح أداة إصلاح PDF وشغّل طريقة الإصلاح المحلية المتاحة. تعتمد إمكانية الاستعادة على نوع التلف؛ فقد يتعذر استرجاع بعض البيانات المفقودة أو المعطوبة. احتفظ بالنسخة الأصلية وافحص الملف المُصلح قبل الاعتماد عليه.",
      openingOutcome: [
        'يتعطل سير العمل فجأة عند تنزيل إقرار ضريبي أو رسم هندسي يرفض قارئ PDF فتحه بسبب تلف في جدول الفهرسة الداخلي (XRef). تشغيل إصلاح هيكلي محلي داخل المتصفح عبر وحدة WebAssembly لـ `qpdf-wasm` يعيد بناء مواضع الكائنات متى بقيت بيانات الصفحات صالحة داخل الملف، دون إرسال مستنداتك إلى خوادم بعيدة.',
        'والأهم أن الأداة تصارحك برفض الملف أو عرض رسائل التشخيص عندما تكون البيانات الخام نفسها مبتورة ولا تقبل الترميم.',
      ],
      sections: [
        {
          heading: 'لماذا ينجح إصلاح بعض ملفات PDF ويتعذر في أخرى؟',
          paragraphs: [
            'يعتمد أي ملف PDF على جدول فهرسة (`xref`) في نهايته يحدد للقارئ موضع كل صفحة وخط وصورة بالبايت. إذا انقطع الحفظ فأفسد مؤشر `startxref` أو أرقام المواضع مع بقاء جسم الصفحات سليماً في الملف، يستطيع محرك `qpdf-wasm` مسح الكائنات وبناء فهرس جديد صالح تقبله القارئات الحديثة.',
            'أما إذا انقطع التحميل في منتصف الملف فضاع محتوى الصور والنصوص، أو استُبدلت بايتات البيانات بأصفار، أو كان الملف مجرد نص عادي يفتقد ترويسة `%PDF-` في أول ألف بايت، فلا يمكن لأي محرك اختلاق الصفحات المفقودة أو ترميم بيانات غير موجودة.',
          ],
          toolLink: {
            label: 'فتح أداة إصلاح PDF',
            to: '/repair-pdf',
          },
        },
        {
          heading: 'خيارات الإصلاح وقراءة رسائل التشخيص',
          paragraphs: [
            'تتيح الأداة مسارين محليين واضحين: استرداد البنية وإعادة كتابتها عبر `qpdf-wasm`، أو خيار «إعادة بناء الصفحات النظيفة» لنسخ الصفحات السليمة عبر `pdf-lib` داخل Web Worker. وبعد انتهاء الفحص، تعرض الصفحة لوحة تشخيصية (`repair-diagnostics`) تضم رمز الخروج وعدد التنبيهات ومقتطفات `stderr` الصادرة عن المحرك نفسه لتعرف بدقة ما جرى داخل ملفك.',
            'وإذا ظهر أن سبب فشل القراءة هو تشفير الملف بكلمة مرور، تتوقف الأداة عن المحاولة وتوجهك صراحةً إلى أداة فتح القفل أولاً لفك التشفير محلياً قبل أي إعادة فهرسة.',
          ],
          bullets: [
            'فحص ترويسة `%PDF-` مسبقاً ورفض الملفات النصية أو المبتورة غير الصالحة برسالة تنبيه واضحة.',
            'إظهار عدد التنبيهات التشخيصية وتفاصيل حالة المحرك (`exit code` و`stderr`) بعد كل محاولة.',
            'تطبيق سقف الذاكرة الوقائي بمعامل 4× مع إمكانية إلغاء التشغيل فوراً إذا طال الفحص.',
            'توفير زر تجربة ملف تالف مدمج لاختبار آلية الاسترداد محلياً قبل تمرير ملفاتك الخاصة.',
          ],
          toolLink: {
            label: 'فك قفل الملفات المشفرة أولاً',
            to: '/unlock-pdf',
          },
        },
        {
          heading: 'فحص الملف الناتج صفحة بصفحة قبل الاعتماد عليه',
          paragraphs: [
            'حتى بعد نجاح إعادة بناء جدول XRef، راجع الملف المصلح بنفسك في قارئك المعتاد: تأكد من تطابق عدد الصفحات المتوقع، وافحص الجداول والرسومات والتواقيع للتثبت من عدم سقوط عنصر تالف أو صفحة ناقصة أو تشوّه في عرض الخطوط، واستعن بـ Ctrl+F للتحقق من بقاء النصوص قابلة للنسخ والبحث. كما يمكنك مراقبة حركة الشبكة محلياً عبر صفحة `/verify`.',
          ],
          toolLink: {
            label: 'التحقق من عدم رفع الملفات',
            to: '/verify',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تسترجع نصوصاً أو صوراً حُذفت بايتاتها فعلياً بسبب انقطاع تحميل غير مكتمل في وسط الملف.',
        'لا تصلح ملفات تفتقر لترويسة `%PDF-` أو ملفات أخرى غُير امتدادها يدوياً إلى `.pdf`.',
        'لا تكسر كلمات المرور؛ الملفات المشفرة تتطلب فك القفل محلياً قبل الإصلاح.',
        'لا تضمن بقاء كل عنصر تفاعلي معقد إذا كانت حزمته متضررة؛ افحص النتيجة يدوياً قبل الإرسال.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحقق الاختبار الآلي في مشروعنا (`tests/e2e/repair-pdf.spec.ts`) على عينات اختبار اصطناعية من إصلاح `xref` ورفض الملفات المبتورة. العينة اصطناعية، ويعتمد نجاح الإصلاح مع الملف الحقيقي التالف على مقدار البيانات الأصلية التي ما زالت موجودة:',
      testedSteps: [
        'في `tests/e2e/repair-pdf.spec.ts`، مُررت عينة أُفسد مؤشر `startxref` ومواضع `xref` فيها إلى `/repair-pdf` وعُرضت لوحة التشخيص `repair-diagnostics`.',
        'قرأت `PDFDocument.load` الناتج المكوّن من صفحتين وأثبتت `pdftotext` بقاء نص `REPAIR_OK` مقروءاً.',
        'أدرج الاختبار بايتات عشوائية غير صالحة بامتداد `.pdf` فظهرت رسالة خطأ صريحة (`role="alert"`) دون تعطل الصفحة.',
        'تحقق الفحص في `/ar/repair-pdf` من اتجاه RTL وإصلاح العينة المدمجة («تجربة ملف PDF تالف») حتى تنزيل الناتج.',
      ],
      faqs: [
        {
          question: 'متى يكون إصلاح PDF أكثر جدوى؟',
          answer:
            'عندما يرفض القارئ فتح ملف بسبب تلف جدول الفهرسة (xref) أو نهاية الملف بينما لا تزال كائنات الصفحات والمحتوى موجودة داخله.',
        },
        {
          question: 'لماذا قد ترفض الأداة إصلاح بعض الملفات المبتورة؟',
          answer:
            'إذا فُقدت ترويسة %PDF- أو تضررت بيانات الصفحات نفسها في وسط الملف، تصارحك الأداة بتعذر الاسترداد مع عرض تفاصيل التشخيص بدلاً من إنتاج ملف فارغ.',
        },
        {
          question: 'ماذا أفعل بعد تنزيل الملف المصلح؟',
          answer:
            'افتحه في قارئك وتصفح صفحاته كلها وتحقق من الجداول والأرقام بنفسك للتأكد من اكتمال المحتوى قبل اعتماده أو إرساله.',
        },
      ],
    },
  },
  {
    id: 10,
    slug: 'extract-pages-from-pdf',
    batch: 2,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/extract-pdf-pages', labelEn: 'Extract PDF Pages Tool', labelAr: 'أداة استخراج الصفحات' },
      { path: '/split-pdf', labelEn: 'Split PDF by Chunks', labelAr: 'تقسيم PDF' },
      { path: '/reorder-pdf-pages', labelEn: 'Reorder Extracted Pages', labelAr: 'ترتيب الصفحات' },
      { path: '/merge-pdf', labelEn: 'Merge With Other PDFs', labelAr: 'دمج مع ملفات أخرى' },
    ],
    en: {
      title: 'How to Extract Specific Pages From a PDF Visually',
      description:
        'Pick non-consecutive PDF pages via thumbnail clicks or synced page ranges and export them as one clean PDF or separate files in a ZIP locally.',
      h1: 'How to Extract Specific Pages From a PDF Visually',
      categoryLabel: 'Page Extraction',
      directAnswer: "To extract selected pages from a PDF, open the Extract Pages tool, enter the page numbers or ranges you need, preview the selection, and export a new PDF. Use comma-separated page numbers and ranges carefully to avoid including or omitting pages by mistake.",
      openingOutcome: [
        'Quarterly compliance packets often bury two required signature sheets and one balance summary inside a 28-page bundle you should not forward in full. Clicking those exact thumbnails visually—or entering `1, 4`—pulls only the chosen sheets into one clean PDF inside browser memory while keeping unrelated disclosures off the recipient side.',
        'At the end of this workflow, you hold either one combined excerpt PDF or individual per-page PDFs bundled cleanly in a ZIP archive.',
      ],
      sections: [
        {
          heading: '1. Sync Visual Thumbnails With Custom Page Ranges',
          paragraphs: [
            'Drop one unencrypted PDF onto Extract PDF Pages. Local PDF.js rendering populates a page card grid alongside the synchronized range box (`#extractRangeInput`) and live extracted count banner (`[data-extract-summary="true"]`).',
            'Clicking page cards toggles them in the range input right away, and typing ranges highlights the matching thumbnails—or tap Cover Page, Odd Pages, Even Pages, and All Pages presets to fill selections in one click.',
          ],
          toolLink: {
            label: 'Open Extract PDF Pages',
            to: '/extract-pdf-pages',
          },
        },
        {
          heading: '2. Export as One Combined PDF or Separate ZIP Archive',
          paragraphs: [
            'Choose Single PDF when your recipient expects one streamlined packet containing only non-adjacent pages (for example pages 1 and 4 joined back-to-back). Switch to Separate PDFs (ZIP) when archiving individual signed sheets per employee or case number inside one JSZip download rather than dealing with blocked multi-file browser prompts.',
            'Because the isolated Web Worker runs `pdf-lib copyPages()`, extracted pages retain original fonts, crisp vector lines, and selectable Unicode text without image flattening. If a typed interval exceeds the document page count, the live summary flags the typo before export.',
          ],
          bullets: [
            'Protected by the unified 4× device memory cap with immediate worker cancellation when stopped.',
            'Inspect rendered thumbnail previews directly so unrelated neighbor pages do not slip into your selection.',
            'Need to re-sequence extracted sheets afterward? Open Reorder PDF Pages or combine with another binder in Merge PDF.',
          ],
          toolLink: {
            label: 'Need Bulk Range Splitting? Open Split PDF',
            to: '/split-pdf',
          },
        },
        {
          heading: '3. Verify Output Pages Yourself Prior to Sharing',
          paragraphs: [
            'Always open your exported excerpt PDF (or unpack the exported ZIP) and inspect page numbers from start to finish so confidential neighbor pages did not slip into the selection. Test Ctrl+F to confirm selectable text survived and check DevTools Network tab or `/verify` to confirm local execution.',
          ],
          toolLink: {
            label: 'Reorder Extracted Pages',
            to: '/reorder-pdf-pages',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot extract pages from password-protected PDFs before unlocking authorized copies locally in Unlock PDF.',
        'Cannot process multiple source PDFs in one queue—extract per source file, then join outputs in Merge PDF.',
        'Cannot redact partial lines inside a kept page; if half of an extracted page holds private numbers, redact afterward via Redact PDF.',
        'Cannot exceed browser tab memory caps on low-RAM mobile devices when loading oversized documents.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/extract-pdf-pages.spec.ts`) verified extraction behavior using a synthetic 4-page fixture:',
      testedSteps: [
        'In `tests/e2e/extract-pdf-pages.spec.ts`, a synthetic 4-page fixture on `/extract-pdf-pages` verified bidirectional sync between `#extractRangeInput` (`1, 4`) and clicking page 3 thumbnail.',
        'Exporting Single PDF and inspecting via `PDFDocument.load` (2 pages) + `pdftotext` confirmed `P1` and `P4` remained while `P2` stayed excluded.',
        'Selecting `2-4` with Separate PDFs (ZIP) verified 3 individual `.pdf` entries existed inside the JSZip archive.',
        'Playwright checks on `/ar/extract-pdf-pages` verified RTL layout, Arabic heading, and zero inline `[style]` attributes.',
      ],
      faqs: [
        {
          question: 'When should I pick Extract PDF Pages over Split PDF?',
          answer:
            'Use Extract PDF Pages when clicking visual page thumbnails helps pick non-adjacent pages quickly; use Split PDF when dividing an entire manual into N-page intervals.',
        },
        {
          question: 'Can I extract non-consecutive pages like 1 and 4 into one PDF?',
          answer:
            'Yes. Select pages 1 and 4 by thumbnail click or type "1, 4" while keeping Single PDF selected.',
        },
        {
          question: 'Does extracting flatten text into images?',
          answer:
            'No. Pages copy cleanly with pdf-lib inside your Web Worker, keeping fonts and text selection intact.',
        },
        {
          question: 'How do I inspect network privacy before processing confidential files?',
          answer:
            'Run a sample document while watching browser DevTools Network tab (Fetch/XHR) or test on /verify to confirm zero uploads occur.',
        },
      ],
    },
    ar: {
      title: 'استخراج صفحات محددة من PDF بالمعاينة البصرية محلياً',
      description:
        'حدّد صفحات غير متتالية بالنقر على مصغراتها أو كتابة أرقامها داخل متصفحك، وصدّرها في ملف PDF واحد أو ملفات منفصلة داخل ZIP.',
      h1: 'استخراج صفحات محددة من PDF بالمعاينة البصرية محلياً',
      categoryLabel: 'استخراج الصفحات',
      directAnswer: "لاستخراج صفحات محددة من PDF، افتح أداة استخراج الصفحات، وأدخل أرقام الصفحات أو نطاقاتها، ثم راجع التحديد وصدّر ملفاً جديداً. أدخل الأرقام والنطاقات بعناية حتى لا تضيف صفحات غير مطلوبة أو تستبعد صفحات مهمة.",
      openingOutcome: [
        'كثيراً ما تحتاج من تقرير مراجعة من ثمانٍ وعشرين صفحة إلى صفحتي التوقيع والملخص المالي وحدهما لإرسالهما لجهة مختصة دون كشف بقية الفصول الداخلية. النقر المباشر على مصغرات الصفحات المطلوبة أو كتابة نطاق مثل `1, 4` يستخرج تلك الصفحات في ملف نظيف داخل ذاكرة المتصفح.',
        'تخرج من هذه العملية إما بملف PDF واحد يضم اختياراتك المتباعدة فقط، أو بحزمة ZIP تحوي كل صفحة منتقاة في ملف PDF مستقل جاهز للأرشفة.',
      ],
      sections: [
        {
          heading: '1. تزامن المصغرات البصرية مع خانة النطاقات',
          paragraphs: [
            'أضف ملف PDF غير مشفر إلى أداة استخراج الصفحات. يرسم المتصفح شبكة مصغرات بصرية محلياً عبر مكتبة `PDF.js` متزامنة لحظياً مع مربع النطاق (`#extractRangeInput`) وعدّاد الصفحات المنتقاة، ما يساعدك على التأكد من شكل كل صفحة قبل إدراجها.',
            'بمجرد النقر على بطاقة أي صفحة يتحدث النطاق المكتوب تلقائياً، وبالمثل تتظلل البطاقات عند تعديل الأرقام، مع توفر اختصارات سريعة لتحديد صفحة الغلاف أو الصفحات الفردية أو الزوجية أو كل المستند بضغطة واحدة.',
          ],
          toolLink: {
            label: 'فتح أداة استخراج صفحات PDF',
            to: '/extract-pdf-pages',
          },
        },
        {
          heading: '2. التصدير كملف واحد أو ملفات منفصلة داخل ZIP',
          paragraphs: [
            'اختر «ملف PDF واحد» إذا أردت دمج الصفحات المنتقاة غير المتجاورة (مثل الصفحة 1 مع الصفحة 4) في مستند مختصر واحد يسهل رفعه للبوابات، أو اختر «ملفات منفصلة (ZIP)» لتغليف كل صفحة في ملف PDF مستقل عبر JSZip وتنزيله دفعة واحدة دون أن يحجب المتصفح تعدد النوافذ.',
            'يعمل المحرك عبر `pdf-lib copyPages()` داخل Web Worker معزول، فيحفظ وضوح النصوص المتجهة والخطوط وقابلية البحث والنسخ كما في الملف الأصلي دون تحويل الصفحات إلى صور نقطية، وينبهك فوراً إذا أدخلت رقم صفحة خارج حدود المستند.',
          ],
          bullets: [
            'مدعوم بسقف الذاكرة الوقائي 4× مع إمكانية إيقاف التنفيذ فوراً عند الإلغاء.',
            'تساعدك المعاينة البصرية على استبعاد الصفحات الفارغة أو السرية المجاورة قبل التصدير.',
            'يمكنك لاحقاً إعادة ترتيب الصفحات المستخرجة عبر أداة ترتيب الصفحات أو دمجها مع ملفات أخرى عبر أداة الدمج.',
          ],
          toolLink: {
            label: 'للتقسيم الدوري بكل N صفحات: افتح تقسيم PDF',
            to: '/split-pdf',
          },
        },
        {
          heading: '3. فحص النتيجة قبل مشاركة المستخرج',
          paragraphs: [
            'افتح الملف المحفوظ بنفسك (أو فك ضغط الأرشيف عند اختيار ZIP) وراجع عدد صفحاته ومحتواه من الأول إلى الأخير للتأكد من سلامة الترقيم وعدم تسلل صفحة مجاورة عن طريق الخطأ، وجرّب تحديد النص وCtrl+F للتحقق من قابليته للبحث والنسخ قبل إرساله للجهة المستفيدة. وللتأكد من بقاء الملفات على جهازك، افحص تبويب Network في أدوات المطورين أو صفحة `/verify`.',
          ],
          toolLink: {
            label: 'ترتيب الصفحات المستخرجة',
            to: '/reorder-pdf-pages',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تستخرج صفحات من ملف مشفر بكلمة مرور قبل فك قفله أولاً في أداة فتح القفل.',
        'لا تعالج عدة ملفات مصدرية معاً في جلسة واحدة؛ استخرج من كل ملف ثم ادمج النواتج عبر أداة الدمج.',
        'لا تحجب أجزاءً من داخل صفحة مستخرجة وحدها؛ لإخفاء رقم معين مرّر الناتج على أداة الطمس الآمن.',
        'لا تتجاوز حد ذاكرة الهاتف الفيزيائي للمستندات الفائقة الحجم.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحقق الاختبار الآلي في مشروعنا (`tests/e2e/extract-pdf-pages.spec.ts`) على عينة اختبار اصطناعية من 4 صفحات من الآتي:',
      testedSteps: [
        'في `tests/e2e/extract-pdf-pages.spec.ts`، فُحص التزامن بين كتابة `1, 4` والنقر على مصغرة الصفحة 3 وإلغائها في `/extract-pdf-pages`.',
        'عند التصدير كملف واحد، أثبتت `PDFDocument.load` و`pdftotext` وجود صفحتي `P1` و`P4` واستبعاد `P2`.',
        'عند تحديد النطاق `2-4` بوضع ملفات منفصلة (ZIP)، احتوى الأرشيف على 3 ملفات `.pdf` مستقلة عبر JSZip.',
        'تحقق الفحص على `/ar/extract-pdf-pages` من اتجاه RTL والعنوان العربي وغياب الأنماط المضمنة.',
      ],
      faqs: [
        {
          question: 'ما الفرق بين استخراج الصفحات وتقسيم PDF؟',
          answer:
            'تركز أداة استخراج الصفحات على اختيار صفحات متفرقة بالنقر على مصغراتها أو كتابة أرقامها، بينما تناسب أداة التقسيم تجزئة الملفات الكبيرة إلى نطاقات أو مجموعات دورية بعدد N صفحات.',
        },
        {
          question: 'هل أستطيع استخراج صفحتين متباعدتين مثل 1 و4 في ملف واحد؟',
          answer:
            'نعم؛ انقر على مصغرات الصفحتين أو اكتب "1, 4" مع اختيار التصدير كملف PDF واحد.',
        },
        {
          question: 'هل تفقد الصفحات المستخرجة قابلية تحديد النص؟',
          answer:
            'لا؛ تُنسخ الصفحات مباشرة عبر pdf-lib داخل Web Worker فتبقى النصوص والخطوط قابلة للبحث والنسخ.',
        },
        {
          question: 'كيف أتأكد أن الملف لم يُرفع إلى أي خادم؟',
          answer:
            'افتح تبويب Network في أدوات المطورين بالمتصفح أو استخدم صفحة /verify لمراقبة عدم خروج أي بيانات.',
        },
      ],
    },
  },
  {
    id: 11,
    slug: 'rotate-reorder-pdf-pages',
    batch: 2,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/rotate-pdf', labelEn: 'Rotate PDF Pages', labelAr: 'تدوير صفحات PDF' },
      { path: '/reorder-pdf-pages', labelEn: 'Reorder PDF Pages', labelAr: 'إعادة ترتيب الصفحات' },
      { path: '/merge-pdf', labelEn: 'Merge PDFs', labelAr: 'دمج ملفات PDF' },
      { path: '/ocr-pdf', labelEn: 'Run OCR After Rotating', labelAr: 'التعرف الضوئي بعد التدوير' },
    ],
    en: {
      title: 'How to Rotate and Reorder PDF Pages Permanently Offline',
      description:
        'Fix sideways PDF scans with permanent 90°/180°/270° rotation metadata and drag-and-drop page cards to re-sequence multi-page packets inside your browser.',
      h1: 'How to Rotate and Reorder PDF Pages Permanently Offline',
      categoryLabel: 'Page Organization',
      directAnswer: "To fix PDF page orientation or sequence, open the relevant Rotate or Reorder tool, select the affected pages, apply the changes, and download the updated PDF. Preview the result because rotation and reordering change the saved document, not just its on-screen view.",
      openingOutcome: [
        'Rotating a sideways receipt inside an ordinary PDF viewer only turns your screen temporarily—close the window, email the file to a client, and page two opens sideways again. Pairing permanent PDF rotation flags with visual drag-and-drop reordering fixes scanned orientations and reversed packet sequences cleanly inside local browser memory before sending.',
        'At the end of this workflow, your saved file retains exact page rotation angles across standard PDF readers without re-compressing text or images.',
      ],
      sections: [
        {
          heading: '1. Save Permanent Rotation Flags Across Selected Pages',
          paragraphs: [
            'Drop your sideways document into Rotate PDF and pick `90°`, `180°`, or `270°` clockwise—applying the turn either to all pages or just a range such as `2, 4-5` when only specific exhibits scanned vertically. Unlike viewers that reset display angle on close, `pdf-lib` updates each chosen page rotation attribute directly and exports a freshly saved PDF.',
            'Rotating crooked scans upright before running OCR PDF is equally practical because optical text recognition accuracy drops sharply when horizontal lines run sideways down the page.',
          ],
          toolLink: {
            label: 'Open Rotate PDF Workspace',
            to: '/rotate-pdf',
          },
        },
        {
          heading: '2. Reorder Pages Visually by Dragging Cards or Reversing Order',
          paragraphs: [
            'If pages fed backward through an office scanner—putting page 3 ahead of page 1—drop the file into Reorder PDF Pages. Visual preview cards generated locally in your browser let you drag pages directly into sequence or click Reverse Order (`عكس الترتيب` in Arabic) in a single click before rebuilding the document.',
            'Because `reorderPdfPages` calls `copyPages()` in your chosen array index order inside browser memory, typography, embedded tables, and vector lines stay unflattened cleanly without re-compressing scans.',
          ],
          bullets: [
            'Rotate selected sideways exhibits upright without re-encoding image streams or lowering resolution.',
            'Reorder cards visually with drag-and-drop or reverse a back-to-front scan stack in one action.',
            'Encrypted inputs must be unlocked locally first via Unlock PDF before pages can rotate or re-sequence.',
          ],
          toolLink: {
            label: 'Open Reorder PDF Pages',
            to: '/reorder-pdf-pages',
          },
        },
        {
          heading: '3. Verify Saved Orientation and Sequence Yourself',
          paragraphs: [
            'After downloading, close the editor tab and reopen the newly saved PDF in a fresh viewer tab to verify upright reading direction, header continuity, and proper page flow from page 1 onward. Check DevTools Network tab or `/verify` anytime if you wish to confirm zero outbound file payloads.',
          ],
          toolLink: {
            label: 'Run OCR on Upright Scans',
            to: '/ocr-pdf',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot fix arbitrary 3°–5° skewed photos; Rotate PDF applies standard orthogonal 90°, 180°, and 270° turns.',
        'Cannot edit password-protected PDFs until unlocked locally first with the known password.',
        'Cannot detect upside-down pages automatically—you review thumbnails and select target pages.',
        'Cannot combine multiple separate PDF files simultaneously inside Reorder Pages; merge them first in Merge PDF.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/tools-functional.spec.ts`, Tests 7 & 9) verified synthetic page rotation and reordering via `pdf-lib` and `pdftotext`:',
      testedSteps: [
        'In `tests/e2e/tools-functional.spec.ts`, a synthetic 2-page fixture on `/rotate-pdf` rotated 90° Clockwise recorded `getRotation().angle === 90` in `PDFDocument.load`.',
        'A synthetic 3-page fixture on `/reorder-pdf-pages` moved card 3 (`[data-preview-seq="2"]`) before card 1 (`[data-preview-seq="0"]`) and produced `[3, 1, 2]` text sequence in `pdftotext`.',
        'On `/ar/reorder-pdf-pages`, triggering `عكس الترتيب` (Reverse Order) produced `[3, 2, 1]` text order via `pdftotext`.',
      ],
      faqs: [
        {
          question: 'Why does viewer rotation disappear when I email a PDF?',
          answer:
            'Many PDF readers only rotate the viewport display temporarily without writing the updated rotation property back into the PDF page dictionary.',
        },
        {
          question: 'Does rotating or reordering degrade image or text quality?',
          answer:
            'No. Updating rotation metadata and copying page references via pdf-lib leaves embedded fonts and images untouched.',
        },
        {
          question: 'Can I rotate only a couple of sideways pages inside a 20-page file?',
          answer:
            'Yes. Switch page selection in Rotate PDF to a custom range instead of rotating every page.',
        },
        {
          question: 'Should I rotate sideways scans before running OCR PDF?',
          answer:
            'Yes. Turning rotated pages upright first helps Tesseract read lines cleanly instead of failing on vertical letters.',
        },
      ],
    },
    ar: {
      title: 'تدوير وترتيب صفحات PDF بشكل دائم دون إنترنت',
      description:
        'ثبّت زاوية التدوير 90° أو 180° أو 270° في ملفات PDF وأعد ترتيب الصفحات المبعثرة بالسحب أو العكس الفوري داخل متصفحك.',
      h1: 'تدوير وترتيب صفحات PDF بشكل دائم دون إنترنت',
      categoryLabel: 'تنظيم الصفحات',
      directAnswer: "لتصحيح اتجاه صفحات PDF أو ترتيبها، افتح أداة التدوير أو إعادة الترتيب، وحدد الصفحات المطلوبة، وطبّق التغييرات، ثم نزّل الملف المحدّث. راجع النتيجة لأن التدوير وإعادة الترتيب يغيّران المستند المحفوظ، لا طريقة عرضه فقط.",
      openingOutcome: [
        'تدوير صفحة مائلة داخل قارئ PDF العادي يغيّر العرض على شاشتك مؤقتاً فحسب، وحين ترسل الملف لعميل أو مراجع يظهر المستند مائلاً من جديد عند فتحه. تثبيت زاوية الدوران داخل خصائص الصفحات، مع إعادة ترتيب الأوراق المسحوبة مقلوبة عبر السحب البصري، يحل المشكلة في ذاكرة المتصفح قبل الإرسال.',
        'يُحفظ المستند الناتج بالزوايا والترتيب الجديدين في ملف PDF جديد يقرأه كل متصفح وبرنامج عرض بنفس الشكل دون تحويل النصوص إلى صور.',
      ],
      sections: [
        {
          heading: '1. تثبيت زاوية التدوير الدائمة للصفحات المحددة',
          paragraphs: [
            'أضف الملف إلى أداة تدوير PDF واختر زاوية التدوير `90°` أو `180°` أو `270°` مع عقارب الساعة لكل الصفحات أو لنطاق محدد مثل `2, 4-5` إذا كانت صفحتان فقط قد سُحبتا بالعرض أثناء المسح الضوئي. تعدّل مكتبة `pdf-lib` خاصية دوران كل صفحة منتقاة داخل القاموس الداخلي وتُصدر نسخة محفوظة بالاتجاه الصحيح.',
            'يُنصح أيضاً بتدوير المسوحات المائلة لتصبح عمودية معتدلة قبل تشغيل أداة OCR، لأن دقة التعرف الضوئي تنخفض بشدة عندما تكون السطور عمودية أو مقلوبة.',
          ],
          toolLink: {
            label: 'فتح أداة تدوير PDF',
            to: '/rotate-pdf',
          },
        },
        {
          heading: '2. إعادة ترتيب الصفحات بالسحب أو العكس الفوري',
          paragraphs: [
            'عندما تسحب الطابعة رزمة أوراق من الخلف إلى الأمام فتظهر الصفحة الثالثة قبل الأولى، افتح أداة ترتيب صفحات PDF. تعرض الأداة بطاقات معاينة مصغرة في الشبكة لتسحب كل صفحة بالمؤشر إلى موضعها الصحيح، أو تضغط زر «عكس الترتيب» بضغطة واحدة لقلب حزمة كاملة مسحوبة بالعكس ثم تحفظ التسلسل الجديد.',
            'وبما أن إعادة الترتيب تنسخ مراجع الصفحات عبر `copyPages()` وفق الترتيب المختار دون تسطيح، تبقى الخطوط والجداول واضحة وقابلة للنسخ والبحث كما كانت قبل التعديل.',
          ],
          bullets: [
            'تدوير الصفحات المائلة وحدها عبر النطاق المخصص دون المساس ببقية صفحات التقرير.',
            'سحب البطاقات في الشبكة أو عكس التسلسل بضغطة واحدة في الواجهتين العربية والإنجليزية.',
            'تُفك حماية الملفات المشفرة أولاً في أداة فتح القفل قبل السماح بالتدوير أو الترتيب.',
            'العمل في ذاكرة المتصفح يغنيك عن رفع عقودك أو أوراقك الشخصية لأي خادم خارجي.',
          ],
          toolLink: {
            label: 'فتح أداة ترتيب الصفحات',
            to: '/reorder-pdf-pages',
          },
        },
        {
          heading: '3. التحقق من الاتجاه والتسلسل في الملف المحفوظ',
          paragraphs: [
            'افتح النسخة المحفوظة في تبويب متصفح مستقل أو في قارئ النظام وتأكد بنفسك من وقوف كل الصفحات عمودياً وبداية الترقيم بالترتيب الصحيح من الصفحة الأولى حتى الأخيرة دون سقوط أي ملحق أو صفحة توقيع، وجرّب تحديد النص والبحث عبر Ctrl+F للتأكد من بقاء الكلمات حية وقابلة للنسخ قبل الإرسال. ويمكنك التأكد من خلو الشبكة من أي إرسال خارجي عبر تبويب Network في DevTools أو صفحة `/verify`.',
          ],
          toolLink: {
            label: 'تشغيل OCR بعد تعديل الاتجاه',
            to: '/ocr-pdf',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تصحح الانحراف المائل بدرجة صغيرة مثل 3° أو 5°؛ التدوير يطبق زوايا قائمة 90° و180° و270°.',
        'لا تعدّل ملفات محمية بكلمة سر قبل فك تشفيرها محلياً عبر أداة فتح القفل.',
        'لا تميّز تلقائياً أي صفحة مقلوبة دون مراجعتك للبطاقات واختيار النطاق.',
        'لا تدمج ملفين منفصلين داخل أداة إعادة الترتيب وحدها؛ ادمجهما أولاً عبر أداة الدمج.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحققت الاختبارات الآلية في مشروعنا (`tests/e2e/tools-functional.spec.ts` الاختباران 7 و9) على عينات اصطناعية عبر `pdf-lib` و`pdftotext`:',
      testedSteps: [
        'في Test 7 من `tests/e2e/tools-functional.spec.ts`، مُررت عينة من صفحتين إلى `/rotate-pdf` بتدوير 90° مع عقارب الساعة وسجلت `PDFDocument.load` قيمة `getRotation().angle === 90` للصفحتين.',
        'في Test 9، مُررت عينة من 3 صفحات إلى `/reorder-pdf-pages` وسُحبت البطاقة الثالثة أمام الأولى فأظهر `pdftotext` ترتيب `[3, 1, 2]`.',
        'على `/ar/reorder-pdf-pages`، أظهر تفعيل زر «عكس الترتيب» تسلسل `[3, 2, 1]` في `pdftotext`.',
      ],
      faqs: [
        {
          question: 'لماذا يعود الملف مائلاً بعد تدويره في قارئ المتصفح؟',
          answer:
            'تكتفي كثير من القارئات بتدوير العرض مؤقتاً على شاشتك دون كتابة قيمة التدوير داخل خصائص صفحات الملف وحفظها، فتعود الميول عند فتح النسخة لدى المستلم.',
        },
        {
          question: 'هل يقلل التدوير أو إعادة الترتيب من جودة النصوص والصور؟',
          answer:
            'لا؛ تعدل الأداة بيانات الاتجاه وتعيد نسخ الصفحات عبر pdf-lib دون تحويل الصفحات إلى صور أو إعادة ضغطها.',
        },
        {
          question: 'هل يمكن تدوير صفحة واحدة مائلة وسط عشرين صفحة؟',
          answer:
            'نعم؛ حدد رقم تلك الصفحة في خيار النطاق داخل أداة التدوير بدلاً من تطبيق التدوير على كل الملف.',
        },
        {
          question: 'هل ينفع التدوير قبل استخراج النص بـ OCR؟',
          answer:
            'نعم؛ تتحسن قراءة OCR عندما تكون السطور معتدلة أفقياً قبل بدء التعرف الضوئي على الكلمات.',
        },
      ],
    },
  },
  {
    id: 12,
    slug: 'arabic-ocr-pdf-limits',
    batch: 2,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/ocr-pdf', labelEn: 'OCR PDF (Arabic & Bilingual)', labelAr: 'أداة OCR للبحث في PDF' },
      { path: '/rotate-pdf', labelEn: 'Rotate Crooked Scans First', labelAr: 'تدوير الصفحات المائلة أولاً' },
      { path: '/redact-pdf', labelEn: 'Redact Before Sharing', labelAr: 'طمس البيانات الحساسة' },
      { path: '/verify', labelEn: 'Verify Document Privacy', labelAr: 'فحص الخصوصية' },
    ],
    en: {
      title: 'Arabic OCR on Scanned PDFs: Capabilities and Real Limits',
      description:
        'Extract Arabic or bilingual Arabic-English text and invisible searchable PDF layers locally via Tesseract.js WASM, and know what degrades accuracy.',
      h1: 'Arabic OCR on Scanned PDFs: Capabilities and Real Limits',
      categoryLabel: 'OCR & Arabic Text',
      directAnswer: "To make a scanned Arabic PDF searchable, run OCR with Arabic selected, review the recognized text, and export the searchable PDF. Recognition quality varies with scan resolution, skew, font clarity, and mixed Arabic-English layouts; always proofread names, numbers, and right-to-left reading order.",
      openingOutcome: [
        'Receiving an image-only scan of an Arabic municipal permit or bilingual supplier contract prevents highlighting clauses, translating names, or searching figures with Ctrl+F. Running local `Tesseract.js` WebAssembly OCR with Arabic (`ara`) or bilingual (`eng+ara`) packs turns clean scanned sheets into searchable PDFs and plain `.txt` transcripts inside browser memory.',
        'At the same time, Arabic connected script poses real optical challenges on tilted or handwritten scans that users should anticipate before trusting raw output.',
      ],
      sections: [
        {
          heading: '1. How Browser-Local Arabic OCR Executes (Smart Hybrid vs Force OCR)',
          paragraphs: [
            'When you pick Arabic or English + Arabic inside OCR PDF, the browser launches a lazy-loaded `Tesseract.js` LSTM worker capped at roughly 10 MP per rendered canvas, freeing page memory immediately between sheets. To keep initial app bundles light, only the public language dictionary (`traineddata`) downloads once on first run and caches inside browser IndexedDB—your PDF pages themselves remain in local RAM.',
            'Smart Hybrid mode inspects each page with PDF.js first so digital pages carrying vector text skip slow optical decoding, whereas Force OCR runs recognition across every selected page even when hidden text overlays exist.',
          ],
          toolLink: {
            label: 'Open Arabic & Bilingual OCR Tool',
            to: '/ocr-pdf',
          },
        },
        {
          heading: '2. Exporting Searchable PDFs With Embedded Arabic Fonts',
          paragraphs: [
            'After recognition completes, you can inspect or copy plain extracted text, save a `.TXT` file, or download a Searchable PDF. Behind the scenes, PDFQuick embeds Noto Sans and Noto Sans Arabic fonts at zero opacity aligned to word bounding boxes within each page CropBox—preserving your visual scan appearance while enabling text selection and Ctrl+F search.',
          ],
          bullets: [
            'Supports standalone Arabic (`ara`), English (`eng`), and bilingual (`eng+ara`) packs.',
            'Use Page Range on thick 50+ page scans to test clarity on a few key sheets first.',
            'Rotate sideways camera scans upright via Rotate PDF before running OCR.',
          ],
          toolLink: {
            label: 'Fix Sideways Scans Before OCR',
            to: '/rotate-pdf',
          },
        },
        {
          heading: '3. Proofread Numbers and Names Yourself Before Relying on Output',
          paragraphs: [
            'Connected ligatures, noisy stamp ink, tiny footnotes, and skewed scans frequently cause OCR character substitutions in Arabic—such as misreading digits or similar dot glyphs. Always inspect the `.TXT` preview side-by-side against the original scan before copying figures into accounting ledgers or contracts.',
          ],
          toolLink: {
            label: 'Inspect Zero Document Uploads',
            to: '/verify',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot export directly to formatted Microsoft Word (`.docx`) or Excel (`.xlsx`) tables; outputs Searchable PDF and plain `.TXT` only.',
        'Cannot work on initial first-ever Arabic run if offline before caching `traineddata` once into browser IndexedDB.',
        'Cannot recognize messy handwriting, heavy stamp overlaps, or strongly skewed camera angles reliably.',
        'Cannot preserve perfect layout fidelity across complex multi-column newspaper scans without manual proofreading.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/tools-functional.spec.ts`, Test 12) verified Tesseract WASM execution on clean synthetic English and Arabic image-PDF fixtures. This is a functional test, not an accuracy benchmark for handwriting, skewed phone photos, dense tables, or every Arabic font:',
      testedSteps: [
        'In `tests/e2e/tools-functional.spec.ts`, a crisp synthetic English image-PDF (`INVOICE RECEIPT TOTAL`, `AMOUNT DUE 450 DOLLARS`) ran Force OCR (`eng`) on `/ocr-pdf`, matching preview text, Searchable PDF (`pdftotext`), and `.TXT` output.',
        'A crisp synthetic Arabic image-PDF (`كشف حساب بنكي رسمي`, `إجمالي الرصيد المتاح`) ran Force OCR (`ara`) on `/ar/ocr-pdf`, extracting matching Arabic Unicode words (`[\\u0600-\\u06FF]{3,}`).',
        'Playwright listeners verified OCR tool routes rendered zero ads and zero inline styles while processing PDF bytes locally.',
      ],
      faqs: [
        {
          question: 'Why does the first Arabic OCR run need internet access while PDFs stay local?',
          answer:
            'The large public traineddata language model downloads once from static assets into browser IndexedDB cache so ordinary tools load quickly, while your scanned PDF never leaves browser memory.',
        },
        {
          question: 'What is the difference between Smart Hybrid and Force OCR?',
          answer:
            'Smart Hybrid reads existing digital vector text on pages that already have it and only runs Tesseract on image pages; Force OCR scans every selected page optically.',
        },
        {
          question: 'Can I extract Arabic PDFs straight into a Word document?',
          answer:
            'No. PDFQuick OCR outputs a Searchable PDF with an invisible Noto Sans Arabic layer or a clean .TXT transcript you can copy into your editor.',
        },
        {
          question: 'Why do skewed scans or stamped lines misread Arabic letters?',
          answer:
            'Arabic words connect along shared baselines; tilt, low contrast, stamps over dots, or handwriting disrupt character segmentation. Rotate scans upright first and proofread key digits manually.',
        },
      ],
    },
    ar: {
      title: 'استخراج النص العربي (OCR) من PDF: القدرات والحدود الفعلية',
      description:
        'حوّل مستندات PDF العربية أو ثنائية اللغة الممسوحة ضوئياً إلى ملفات قابلة للبحث أو نص TXT محلياً عبر Tesseract.js، واعرف متى تنخفض الدقة.',
      h1: 'استخراج النص العربي (OCR) من PDF: القدرات والحدود الفعلية',
      categoryLabel: 'التعرف الضوئي والعربية',
      directAnswer: "لجعل ملف PDF العربي الممسوح ضوئياً قابلاً للبحث، شغّل OCR مع اختيار اللغة العربية، ثم راجع النص المستخرج وصدّر الملف القابل للبحث. تختلف الدقة بحسب وضوح المسح واستقامته والخطوط ووجود العربية والإنجليزية معاً؛ ينبغي مراجعة الأسماء والأرقام واتجاه القراءة قبل الاعتماد على النص المستخرج.",
      openingOutcome: [
        'استلام تصريح بلدي أو عقد ممسوح ضوئياً كصورة يمنعك من تحديد البنود أو البحث عن رقم مرجعي عبر Ctrl+F. تشغيل التعرف الضوئي المحلي (`Tesseract.js` عبر WebAssembly) مع حزمة العربية أو الحزمة الثنائية (عربي + إنجليزي) يحوّل الصفحات الواضحة إلى ملف PDF قابل للبحث وملف `.txt` داخل ذاكرة متصفحك.',
        'في المقابل، تتطلب الحروف العربية المتصلة وعلامات الترقيم فهماً واقعياً لحدود الدقة عند التعامل مع الأختام المتداخلة أو التصوير المائل.',
      ],
      sections: [
        {
          heading: '1. كيف يعمل OCR العربي محلياً؟ (الذكي الهجين مقابل الإلزامي)',
          paragraphs: [
            'عند اختيار اللغة العربية (`ara`) أو الإنجليزية + العربية (`eng+ara`)، يُشغّل المتصفح عامل `Tesseract.js` محلياً بسقف رسم لا يتعدى 10 ميجابكسل لكل صفحة، مع تحرير ذاكرة الرسم بين كل صفحة وأخرى لتجنب امتلاء ذاكرة الجهاز. ولتظل صفحات الموقع خفيفة عند التصفح العادي، تُحمَّل حزمة بيانات اللغة العامة (`traineddata`) مرة واحدة عند التشغيل الأول وتُخزَّن محلياً في IndexedDB، بينما تبقى ملفاتك نفسها داخل ذاكرة متصفحك دون رفع.',
            'يفحص الوضع الذكي الهجين كل صفحة عبر `PDF.js` أولاً؛ فإذا وجد نصاً رقمياً متجهاً جاهزاً استخرجه فوراً دون إبطاء، بينما يعيد وضع الإلزام (Force OCR) مسح الصفحات المحددة بصرياً حتى لو حوت طبقة نصية قديمة معطوبة أو غير دقيقة.',
          ],
          toolLink: {
            label: 'فتح أداة استخراج النص (OCR PDF)',
            to: '/ocr-pdf',
          },
        },
        {
          heading: '2. تصدير PDF قابل للبحث بخطوط Noto Sans Arabic',
          paragraphs: [
            'بعد انتهاء التحليل يمكنك مراجعة النص في صندوق المعاينة ونسخه، أو تنزيله بصيغة `.TXT` نظيفة، أو تصدير «PDF قابل للبحث». يدمج PDFQuick خطوط `Noto Sans` و`Noto Sans Arabic` بشفافية مخفية فوق إحداثيات الكلمات داخل حدود `CropBox` لكل صفحة، فتحافظ الصفحة على مظهرها المصوّر الأصلي مع إتاحة التحديد والبحث بـ Ctrl+F.',
          ],
          bullets: [
            'يدعم العربية (`ara`) والإنجليزية (`eng`) والدمج الثنائي (`eng+ara`) ولغات أخرى.',
            'حدّد نطاق صفحات مثل `1-3` لتجربة الوضوح في الملاحق الطويلة قبل معالجة كامل الملف.',
            'استخدم أداة تدوير PDF لتعديل أي صفحة ممسوحة بالعرض قبل بدء OCR حتى لا تفشل قراءة الحروف.',
          ],
          toolLink: {
            label: 'تدوير الصفحات المائلة قبل OCR',
            to: '/rotate-pdf',
          },
        },
        {
          heading: '3. المراجعة اليدوية ضرورية للأرقام والأسماء العربية',
          paragraphs: [
            'تشابك الحروف العربية وتداخل الأختام وضعف التباين في صور الهواتف أمور شائعة تؤدي أحياناً إلى التباس في النقاط أو التواريخ أو علامات التشكيل أو الجداول متعددة الأعمدة. راجع النص المستخرج جنباً إلى جنب مع الصفحة الأصلية قبل نسخ الأرقام المالية أو البنود التعاقدية أو التواريخ الرسمية.',
          ],
          toolLink: {
            label: 'فحص خصوصية التشغيل المحلي',
            to: '/verify',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تصدّر جداول منسقة إلى Word (`.docx`) أو Excel (`.xlsx`)؛ المخرجات تقتصر على PDF قابل للبحث وملف نصي `.TXT`.',
        'لا تعمل في التشغيل الأول للعربية دون اتصال قبل تنزيل حزمة اللغة (`traineddata`) مرة واحدة وتخزينها في IndexedDB.',
        'لا تعطي نتائج دقيقة مع خط اليد أو التصوير المائل بشدة أو النصوص المغطاة بأختام كثيفة.',
        'لا تغني عن التدقيق البشري في الفواتير متعددة الأعمدة أو النصوص ذات التشكيل الكثيف.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحقق الاختبار الآلي في مشروعنا (`tests/e2e/tools-functional.spec.ts` الاختبار 12) من تشغيل Tesseract WASM على عينات مصورة واضحة مولّدة برمجياً. وهذا اختبار وظيفي لا يمثل قياساً لدقة المخطوطات أو صور الهواتف المائلة أو الجداول الكثيفة أو جميع الخطوط العربية:',
      testedSteps: [
        'في Test 12 من `tests/e2e/tools-functional.spec.ts`، عُولجت عينة مصورة إنجليزية واضحة في `/ocr-pdf` بوضع Force OCR (`eng`) مع تطابق النص المستخرج وSearchable PDF (`pdftotext`) وملف `.TXT`.',
        'عُولجت عينة مصورة عربية واضحة («كشف حساب بنكي رسمي»، «إجمالي الرصيد المتاح») في `/ar/ocr-pdf` بوضع Force OCR (`ara`) وتأكد استخراج أحرف عربية (`[\\u0600-\\u06FF]{3,}`).',
        'تحققت اختبارات Playwright من خلو مساري OCR من الإعلانات والأنماط المضمنة.',
      ],
      faqs: [
        {
          question: 'لماذا يتطلب أول تشغيل للغة العربية اتصالاً مع أن المعالجة محلية؟',
          answer:
            'لتخفيف حجم الموقع الأساسي، يُنزل ملف بيانات اللغة العام (traineddata) مرة واحدة ويُحفظ في ذاكرة IndexedDB بمتصفحك، بينما لا تُرفع مستنداتك للخادم.',
        },
        {
          question: 'ما الفرق بين الوضع الذكي الهجين ووضع Force OCR؟',
          answer:
            'يقرأ الوضع الذكي الهجين النص الرقمي الجاهز إن وُجد دون مسح بصري، بينما يفرض Force OCR المسح الضوئي على جميع الصفحات المختارة.',
        },
        {
          question: 'هل تحول الأداة الملف الممسوح إلى Word (.docx) مباشرة؟',
          answer:
            'لا؛ المخرجات هي ملف PDF قابل للبحث مع طبقة نصية مخفية وملف نصي `.TXT` قابل للنسخ.',
        },
        {
          question: 'لماذا تضعف الدقة في الصور المصوّرة بالهاتف؟',
          answer:
            'اتصال الحروف العربية يتأثر بميل الصفحة والظلال والأختام؛ عدّل الاتجاه أولاً بأداة التدوير وراجع الأسماء والأرقام يدوياً بعد الاستخراج.',
        },
      ],
    },
  },
];
