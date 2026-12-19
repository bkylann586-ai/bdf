import type { GuideSpec } from './guidesTypes';

export const GUIDES_BATCH_1: GuideSpec[] = [
  {
    id: 1,
    slug: 'merge-pdf-without-uploading',
    batch: 1,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/merge-pdf', labelEn: 'Merge PDF Tool', labelAr: 'أداة دمج PDF' },
      { path: '/unlock-pdf', labelEn: 'Unlock PDF First', labelAr: 'فتح قفل PDF أولاً' },
      { path: '/reorder-pdf-pages', labelEn: 'Reorder Pages', labelAr: 'ترتيب الصفحات' },
      { path: '/verify', labelEn: 'Verify Network Activity', labelAr: 'فحص حركة الشبكة' },
    ],
    en: {
      title: 'How to Merge PDF Files Without Uploading Them',
      description:
        'Combine lease packets, invoices, or tax PDFs directly inside browser RAM with no upload endpoint, using Web Workers and live page thumbnails.',
      h1: 'How to Merge PDF Files Without Uploading Them',
      categoryLabel: 'Document Assembly',
      directAnswer: "To merge PDFs without uploading them, open PDFQuick’s Merge PDF tool, add your files, arrange their order, review the page thumbnails, and download the combined file. The merge runs in your browser; encrypted PDFs must be unlocked first with the correct password.",
      openingOutcome: [
        'Picture Monday at 8:40 a.m.: you need to assemble a three-part rental packet—a signed lease agreement, an employer verification letter, and two utility bills—before a property manager closes applications at nine. Rather than sending tax IDs and home addresses across a remote queue, merging locally inside browser RAM produces one combined PDF in seconds while keeping the file bytes inside your device.',
        'At the end of this workflow, you hold a multi-page PDF with searchable text intact and page sequence confirmed visually through rendered thumbnails before saving.',
      ],
      sections: [
        {
          heading: 'Step 1: Queue Source PDFs in Local Memory',
          paragraphs: [
            'Open the Merge PDF workspace and drop your documents onto the picker area. Rather than streaming files over HTTPS to a remote cluster, the browser reads each file into local memory and dispatches assembly to a Web Worker (`pdfProcessing.worker`) so the tab remains responsive.',
            'Before merging starts, inspect the estimated memory budget shown under the queue. PDFQuick applies a 4× RAM cap (typically allowing up to 150–250 MB on desktop browsers for 600–1000 MB RAM, or 40–80 MB on mobile browsers for 160–320 MB RAM) so oversized batches stop cleanly upfront instead of crashing your tab.',
          ],
          bullets: [
            'Accepts unencrypted PDFs across portrait and landscape page orientations.',
            'Drag file rows, click move buttons, or use Sort / Reverse Order while live output spans (such as pp. 1–2, 3–5) update before merging.',
            'Drop an unwanted draft from the queue with one click prior to assembly.',
          ],
          toolLink: {
            label: 'Open Merge PDF Workspace',
            to: '/merge-pdf',
          },
        },
        {
          heading: 'Step 2: Handle Page Size Mixes and Encrypted Inputs',
          paragraphs: [
            'Real packets rarely share identical dimensions. When joining a US Letter scan with an ISO A4 bank receipt, `pdf-lib` copies each page dictionary with its native dimensions intact rather than rasterizing pages or clipping borders.',
            'If one attachment triggers an encryption warning banner, stop and check whether that PDF carries an opening password or owner restriction. Locked documents are blocked cleanly with a link to Unlock PDF so you can decrypt authorized copies locally first.',
          ],
          toolLink: {
            label: 'Unlock Encrypted PDFs Locally',
            to: '/unlock-pdf',
          },
        },
        {
          heading: 'Step 3: Inspect Order, Download Output, and Verify Yourself',
          paragraphs: [
            'Check each rendered thumbnail and output page span before clicking Merge PDFs Now. The Web Worker joins the queued pages into one PDF blob for local download without creating a remote copy.',
            'You should verify local behavior independently on your own browser: open DevTools Network tab (filtered to Fetch/XHR) or watch our live Verify Zero Uploads monitor while testing to confirm zero document payloads cross the network.',
          ],
          toolLink: {
            label: 'Inspect Live Network Monitor',
            to: '/verify',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot merge a password-protected or encrypted PDF directly; decrypt authorized files first via Unlock PDF.',
        'Cannot merge dynamic Adobe XFA forms because browser pdf-lib operates on standard PDF page trees.',
        'Cannot bypass physical browser tab RAM limits when stacking massive uncompressed high-DPI scans on low-memory phones.',
        'Cannot rescale mixed A4 and US Letter page dimensions into one uniform paper size during assembly.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/tools-functional.spec.ts` and `tests/e2e/phase2-workers.spec.ts`) verified merge behavior using synthetic test PDFs:',
      testedSteps: [
        'In `tests/e2e/tools-functional.spec.ts`, two synthetic multi-page PDF fixtures were queued on `/merge-pdf` and `/ar/merge-pdf`, checking `PdfPageThumb` thumbnails, drag reordering, reverse order spans, and output text sequence via `pdftotext`.',
        'In `tests/e2e/tools-functional.spec.ts`, error paths rejected a 0-byte file, corrupted bytes, a spoofed `.txt` renamed `.pdf`, and an encrypted fixture showing a link to `/unlock-pdf`.',
        'In `tests/e2e/phase2-workers.spec.ts`, execution inside `pdfProcessing.worker` emitted progress events and mid-run Cancel invoked `worker.terminate()` cleanly back to ready state.',
        'Playwright network listeners recorded zero outbound document payload transfers during selection, merge, and export.',
      ],
      faqs: [
        {
          question: 'Does merging locally alter text sharpness or fonts inside my PDF?',
          answer:
            'No. Merge PDF copies underlying PDF page objects, vector graphics, and embedded fonts via pdf-lib without turning pages into raster images.',
        },
        {
          question: 'Why did Merge PDF reject one of my bank statements?',
          answer:
            'Downloaded bank statements often include encryption or owner permissions. If you have permission to unlock the file, remove the lock locally in Unlock PDF and add it back to the merge queue.',
        },
        {
          question: 'Can I verify that my files are not leaving my browser?',
          answer:
            'Yes. Open browser Developer Tools on the Network tab or run a local check alongside the /verify page monitor before opening confidential documents.',
        },
        {
          question: 'What happens to queued PDFs when I close or reload the browser tab?',
          answer:
            'Files reside strictly inside temporary browser tab memory and object URLs, so closing or refreshing the tab clears working buffers from page state.',
        },
      ],
    },
    ar: {
      title: 'كيف تدمج ملفات PDF دون رفعها إلى أي خادم',
      description:
        'ادمج العقود والفواتير وكشوف الحساب في ملف PDF واحد داخل ذاكرة المتصفح مع الحفاظ على النص القابل للنسخ ودون إرسال الملفات للخارج.',
      h1: 'كيف تدمج ملفات PDF دون رفعها إلى أي خادم',
      categoryLabel: 'تجميع المستندات',
      directAnswer: "لدمج ملفات PDF دون رفعها، افتح أداة الدمج في PDFQuick، وأضف الملفات ورتّبها، ثم راجع مصغرات الصفحات ونزّل الملف الموحد. تتم المعالجة داخل المتصفح، ويجب فك تشفير الملفات المحمية أولاً بكلمة المرور الصحيحة.",
      openingOutcome: [
        'لنفترض أن جهة عمل أو مكتباً هندسياً طلب منك خلال ربع ساعة إرسال ملف واحد يضم عرض السعر وجدول الكميات وصورة السجل التجاري، بينما تمنع سياسة شركتك رفع عقود العملاء إلى مواقع خارجية. بتنفيذ الدمج محلياً داخل متصفحك، تحصل فوراً على ملف PDF موحد ومرتب دون إرسال المستندات إلى خادم بعيد.',
        'بانتهاء هذه الخطوات يصبح بين يديك ملف واحد متعدد الصفحات، مع بقاء النصوص والجداول قابلة للتحديد والنسخ، وبعد مراجعة ترتيب الصفحات من خلال المصغرات المعروضة.',
      ],
      sections: [
        {
          heading: 'أولاً: إضافة الملفات ومراقبة حد الذاكرة المتاح',
          paragraphs: [
            'افتح أداة دمج PDF وأسقط الملفات المطلوبة في مربع الاختيار. بدلاً من رفع البيانات عبر الشبكة، يقرأ المتصفح الملفات من جهازك مباشرة ويُنفذ التجميع في الخلفية عبر Web Worker (`pdfProcessing.worker`) ليبقى التبويب مستجيباً.',
            'قبل الضغط على زر الدمج، ألقِ نظرة على حد السعة الموضح أسفل القائمة؛ يطبّق الموقع فحصاً وقائياً للذاكرة (بمعامل 4× من حجم الملف، ليستوعب عادةً حتى 150–250 ميجابايت في الحاسوب أو 40–80 ميجابايت في الهواتف تبعاً لذاكرة الجهاز) حتى تتوقف الدفعات الضخمة برسالة واضحة قبل تعطل المتصفح.',
          ],
          bullets: [
            'قبول ملفات PDF غير المشفرة بمختلف الاتجاهات الطولية والعرضية.',
            'ترتيب البطاقات بالسحب أو الأزرار أو عكس التسلسل مع متابعة نطاق الصفحات الناتج (مثل ص. 1–2 ثم 3–5) قبل البدء.',
            'إزالة أي مسودة أُدرجت بالخطأ من القائمة بنقرة واحدة قبل تجميع النسخة الموحدة.',
          ],
          toolLink: {
            label: 'فتح أداة دمج PDF',
            to: '/merge-pdf',
          },
        },
        {
          heading: 'ثانياً: اختلاف مقاسات الصفحات والملفات المحمية بكلمة مرور',
          paragraphs: [
            'كثيراً ما تجمع حزمة واحدة بين ورقة A4 وإيصال بمقاس Letter. تنسخ مكتبة `pdf-lib` أبعاد كل صفحة كما هي في ملفها الأصلي دون قص الحواف أو تحويل النصوص إلى صور.',
            'أما إذا ظهر تنبيه يفيد بأن أحد الملفات مشفر، فتوقف وتحقق من وجود كلمة سر عليه؛ ترفض أداة الدمج الملفات المقفلة وتعرض رابطاً مباشراً إلى أداة فك قفل PDF حتى تفك حمايته محلياً إذا كان مصرحاً لك بذلك، ثم تعيده للقائمة.',
          ],
          toolLink: {
            label: 'فك قفل الملفات المشفرة محلياً',
            to: '/unlock-pdf',
          },
        },
        {
          heading: 'ثالثاً: معاينة الترتيب والتحقق بنفسك من غياب الإرسال الشبكي',
          paragraphs: [
            'راجع مصغرات الصفحات وأرقام الترتيب النهائي ثم اضغط على زر الدمج لتنزيل الملف الناتج مباشرة على جهازك دون مرور بأي خادم وسيط.',
            'للاطمئنان قبل دمج مستندات مالية أو قانونية، يمكنك التحقق بنفسك بفتح تبويب Network في أدوات المطورين داخل المتصفح أو متابعة صفحة فحص الخصوصية (/verify) أثناء التنفيذ للتأكد من عدم خروج أي بيانات ملفات نحو الإنترنت.',
          ],
          toolLink: {
            label: 'فحص حركة الشبكة في صفحة التحقق',
            to: '/verify',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تدمج ملف PDF مشفراً قبل فك قفله أولاً عبر أداة فتح القفل بكلمة المرور الصحيحة.',
        'لا تعالج نماذج XFA التفاعلية الخاصة ببعض برمجيات Adobe القديمة لأنها تعتمد على صفحات PDF القياسية.',
        'لا تتخطى السعة الفعلية لذاكرة المتصفح عند تكديس مئات الصفحات الممسوحة بدقة عالية على هاتف محدود الذاكرة.',
        'لا توحّد مقاسات الصفحات المختلفة (مثل A4 مع Letter) إلى مقاس واحد أثناء الدمج.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'فحصت الاختبارات الآلية في مشروعنا (`tests/e2e/tools-functional.spec.ts` و`tests/e2e/phase2-workers.spec.ts`) سلوك الدمج على عينات اختبار اصطناعية:',
      testedSteps: [
        'في `tests/e2e/tools-functional.spec.ts`، مُرّرت عينتا PDF اصطناعيتان في `/merge-pdf` و`/ar/merge-pdf` مع التحقق من عرض المصغرات (`PdfPageThumb`)، وإعادة الترتيب بالسحب وعكس التسلسل، ومطابقة تسلسل النص عبر `pdftotext`.',
        'في الاختبار الآلي نفسه، رُفضت عينة فارغة (0 بايت) وملف معطوب وملف `.txt` أُعيدت تسميته إلى `.pdf` وعينة مشفرة مع عرض رابط `/unlock-pdf`.',
        'في `tests/e2e/phase2-workers.spec.ts`، جرى تشغيل الدمج داخل `pdfProcessing.worker` مع اختبار زر الإلغاء واستدعاء `worker.terminate()` للعودة لوضع الاستعداد.',
        'سجل مستمع الشبكة في Playwright عدم صدور أي إرسال خارجي لمحتوى المستندات أثناء الاختيار والدمج والتنزيل.',
      ],
      faqs: [
        {
          question: 'هل يؤثر الدمج المحلي على وضوح الخطوط أو دقة الجداول؟',
          answer:
            'لا؛ تنسخ الأداة صفحات PDF ومحتواها النصي والخطوط كما هي دون تحويل الصفحات إلى صور نقطية.',
        },
        {
          question: 'لماذا رُفض كشف الحساب البنكي عند إضافته للدمج؟',
          answer:
            'تأتي بعض الكشوف البنكية مقفلة بكلمة سر أو قيود صلاحيات؛ افتحها أولاً في أداة فك قفل PDF إذا كانت لديك الصلاحية، ثم أعد إدراج النسخة المفتوحة.',
        },
        {
          question: 'كيف أتأكد بنفسي أن الملفات لا تُرفع إلى أي موقع؟',
          answer:
            'افتح تبويب Network (مرشّح Fetch/XHR) في أدوات المطورين بمتصفحك أو استعن بصفحة /verify أثناء التجربة على ملف غير حساس أولاً.',
        },
        {
          question: 'هل تبقى الملفات محفوظة في الصفحة بعد إغلاقها؟',
          answer:
            'تُحمّل الملفات في ذاكرة التبويب المؤقتة فقط، وبإغلاق التبويب أو تحديثه تُزال مراجع البيانات المؤقتة من الصفحة.',
        },
      ],
    },
  },
  {
    id: 2,
    slug: 'compress-pdf-keep-text',
    batch: 1,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/compress-pdf', labelEn: 'Compress PDF Tool', labelAr: 'أداة ضغط PDF' },
      { path: '/split-pdf', labelEn: 'Split Oversized Packets', labelAr: 'تقسيم الملفات الكبيرة' },
      { path: '/compare-pdfs', labelEn: 'Compare Before & After', labelAr: 'مقارنة قبل وبعد' },
    ],
    en: {
      title: 'How to Compress a PDF While Keeping Text Sharp',
      description:
        'Shrink image-heavy PDF attachments locally while keeping vector text searchable by separating XObject image recompression from page flattening.',
      h1: 'How to Compress a PDF While Keeping Text Sharp',
      categoryLabel: 'File Optimization',
      directAnswer: "To reduce a PDF while keeping text selectable, use Lossless mode when possible or choose an image-recompression mode that preserves vector text. Avoid Flatten when you need searchable text: it rasterizes entire pages. Preview the result because image quality and file-size savings depend on the source PDF.",
      openingOutcome: [
        'Procurement portals frequently cap attachments below what a 14-page supplier proposal weighs when high-resolution site photos are embedded alongside contract clauses. Converting every page into a bitmap would shrink megabytes quickly, yet leave 8-point legal clauses blurry and unsearchable. Separating embedded image optimization from vector text layers reduces picture payload while preserving crisp fonts and links.',
        'Following the mode selection guidelines below prevents accidental rasterization when selectable text is needed.',
      ],
      sections: [
        {
          heading: 'Why Whole-Page Rasterization Damages Text Clarity',
          paragraphs: [
            'Many quick compressors flatten every page onto a pixel canvas and save a compressed JPEG stream back into PDF. Zooming to 200% reveals fuzzy characters, and browser search stops finding invoice numbers or vendor clauses.',
            'PDFQuick separates structural and image optimization inside the Compress PDF tool. Lossless mode rewrites PDF object streams without modifying images, whereas Balanced and Extreme recompress embedded image XObjects while leaving vector text streams, embedded fonts, and clickable URI links untouched.',
          ],
          toolLink: {
            label: 'Open Compress PDF Modes',
            to: '/compress-pdf',
          },
        },
        {
          heading: 'Selecting the Mode That Matches Your Document',
          paragraphs: [
            'Inspect what actually inflates your file size before picking a level. Word-processor exports loaded with product photos respond well to Balanced mode because embedded bitmap images get resampled while headings and tables stay vector.',
            'By contrast, if a clean vector PDF was already packed tightly with object streams, re-encoding can save little or nothing. PDFQuick checks the output size against the original byte buffer and returns your untouched source bytes whenever no reduction is achieved.',
          ],
          bullets: [
            'Lossless Re-encode: Structural object-stream compression for pure-text filings where images must not be touched.',
            'Balanced (Recommended): Recompresses embedded images inside mixed reports and catalogs while retaining searchable text and hyperlinks.',
            'Maximum Reduction: Stronger image compression for bulky multi-image attachments while preserving existing vector text layers.',
            'Flatten (Separate Mode): Converts pages explicitly into non-selectable images; avoid this when Ctrl+F or copy-paste matters.',
          ],
        },
        {
          heading: 'Checking the Saved Copy Before Submitting',
          paragraphs: [
            'Before emailing or uploading the output, open the downloaded PDF in a browser tab or our Compare PDFs tool, drag your cursor across fine-print text, and test Ctrl+F on a key figure. If a bulky image scan still sits over a portal limit even after Balanced compression, split the file cleanly into parts instead of crushing legibility.',
          ],
          toolLink: {
            label: 'Split Large PDFs Instead',
            to: '/split-pdf',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot shrink a PDF that is already compressed at minimal object-stream weight; when savings are zero or negative, it keeps the original file.',
        'Cannot keep text selectable or searchable if you explicitly run Flatten mode, because flattening converts pages to pixels.',
        'Cannot read or recompress password-protected PDFs until decrypted locally via Unlock PDF.',
        'Cannot simplify heavy CAD line art vectors into fewer paths or subset-rebuild proprietary fonts.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/compression-5types.spec.ts` and `tests/e2e/phase2-workers.spec.ts`) verified five synthetic PDF fixture types. These tests do not establish a fixed reduction percentage or a benchmark for every real-world device/document:',
      testedSteps: [
        'In `tests/e2e/compression-5types.spec.ts`, synthetic scanned fixtures were compressed across Balanced, Extreme, and Flatten modes while verifying byte reductions and unchanged page counts.',
        'Pure vector text fixtures passed through Lossless and Balanced modes and retained exact strings when checked with `pdftotext`.',
        'Mixed text-plus-image-plus-URI fixtures and multi-image RGBA SMask fixtures retained clickable links, fonts, and embedded objects cleanly after recompression.',
        'An already-compact PDF fixture returned exact original bytes alongside the explicit already-compressed notice, and `tests/e2e/phase2-workers.spec.ts` verified Cancel/Retry preserves clean buffers.',
      ],
      faqs: [
        {
          question: 'Which compression modes preserve selectable text and clickable links?',
          answer:
            'Lossless, Balanced, and Maximum (Extreme) keep vector text streams, fonts, and URI links intact; only the separate Flatten mode converts pages into non-selectable images.',
        },
        {
          question: 'Why did the tool return my original file unchanged?',
          answer:
            'If a file is already compact and re-encoding produces equal or larger bytes, the size guard discards the inflated buffer and hands back your exact original bytes.',
        },
        {
          question: 'When does Flatten mode make sense?',
          answer:
            'Use Flatten only when you intentionally want pages turned into plain images and do not need text search or text copying afterward.',
        },
      ],
    },
    ar: {
      title: 'كيف تضغط ملف PDF مع الحفاظ على وضوح النص',
      description:
        'قلّل حجم ملفات PDF الكبيرة محلياً دون تشويش الحروف أو تعطيل البحث عبر ضغط الصور المدمجة وحدها دون تحويل الصفحات إلى صور.',
      h1: 'كيف تضغط ملف PDF مع الحفاظ على وضوح النص',
      categoryLabel: 'تحسين حجم الملفات',
      directAnswer: "لتقليل حجم PDF مع إبقاء النص قابلاً للتحديد، استخدم وضع Lossless أو وضع إعادة ضغط الصور الذي يحافظ على النص المتجهي. تجنّب Flatten إذا كنت تحتاج إلى نص قابل للبحث، لأنه يحوّل الصفحات كاملة إلى صور. راجع النتيجة لأن مقدار الضغط والجودة يعتمدان على الملف الأصلي.",
      openingOutcome: [
        'تفرض منصات المناقصات وبوابات التوظيف حداً أقصى لحجم المرفقات يقل أحياناً عن حجم عرض سعر من أربع عشرة صفحة يضم صوراً توضيحية إلى جانب البنود التعاقدية. تحويل الصفحات إلى صور نقطية يخفض الحجم بسرعة، لكنه يشوّه الخطوط الصغيرة ويعطّل البحث داخل النص؛ بينما يفصل الضغط المتوازن بين تقليل حجم الصور المدمجة وإبقاء النصوص والروابط كما هي.',
        'اتّباع الفروق التالية بين أوضاع الضغط يمنحك ملفاً أصغر دون التضحية بوضوح القراءة عند التكبير أو الطباعة.',
      ],
      sections: [
        {
          heading: 'لماذا تفقد بعض أدوات الضغط ميزة تحديد النص؟',
          paragraphs: [
            'تلتقط كثير من الأدوات التقليدية صورة لكل صفحة ثم تعيد حفظها بصيغة JPEG داخل ملف PDF جديد، فيظهر النص ضبابياً عند تكبير الصفحة ويتوقف البحث عبر Ctrl+F عن الأرقام والأسماء.',
            'أما محرك الضغط في PDFQuick فيفصل بين بنية النص والصور المرفقة: يعيد وضع دون فقدان (Lossless) ترتيب مجاري الكائنات دون المساس بالصور، بينما يعيد الوضع المتوازن (Balanced) والأقصى (Extreme) ضغط كائنات الصور المدمجة وحدها مع بقاء النصوص المتجهة والخطوط والروابط القابلة للنقر سليمة.',
          ],
          toolLink: {
            label: 'تجربة أوضاع ضغط PDF',
            to: '/compress-pdf',
          },
        },
        {
          heading: 'اختيار الوضع المناسب لطبيعة ملفك',
          paragraphs: [
            'حدّد أولاً ما الذي يرفع حجم مستندك قبل اختيار درجة الضغط. الملفات الصادرة من برامج الكتابة وبها صور منتجات أو خرائط عالية الدقة تتقلص بوضوح مع الوضع المتوازن لأن الأداة تضغط تلك الصور مع إبقاء العناوين والجداول متجهة.',
            'وإذا كان المستند نصياً ومضغوطاً مسبقاً بكفاءة، فقد لا يقل حجمه أكثر؛ وعندها تقارن الأداة الناتج بالأصل، فإذا لم تجد توفيراً فعلياً تُعيد ملفك الأصلي دون تعديل مع تنبيه واضح.',
          ],
          bullets: [
            'دون فقدان (Lossless): مخصص للعقود والوثائق النصية التي يُمنع فيها أي تعديل على الصور.',
            'الوضع المتوازن (Balanced): خيار مناسب للتقارير المختلطة التي تجمع بين نص قابل للنسخ وصور مدمجة.',
            'أقصى تقليل (Extreme): يزيد ضغط الصور المدمجة في الملفات الثقيلة مع إبقاء طبقة النص القائمة قابلة للتحديد.',
            'تسطيح الصفحات (Flatten): خيار مستقل يحوّل الصفحات إلى صور غير قابلة لتحديد النص؛ لا تستخدمه متى احتجت للبحث أو النسخ.',
          ],
        },
        {
          heading: 'التحقق من النتيجة قبل إرسال المرفق',
          paragraphs: [
            'بعد تنزيل الملف المضغوط، افتحه في المتصفح أو عبر أداة مقارنة PDF، وجرّب تحديد فقرة نصية صغيرة والبحث عن رقم مرجعي عبر Ctrl+F للتأكد من سلامة الطبقة النصية. وإذا ظل ملف ممسوح ضوئياً أكبر من الحد المطلوب بعد الضغط المتوازن، فقسمه إلى ملفين عبر أداة تقسيم PDF بدلاً من إضعاف وضوح الأرقام.',
          ],
          toolLink: {
            label: 'تقسيم الملفات الكبيرة بدلاً من إتلاف وضوحها',
            to: '/split-pdf',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تصغّر ملفاً مضغوطاً أصلاً إذا لم ينتج عن إعادة الضغط توفير فعلي، فتعيد الملف الأصلي كما هو.',
        'لا تبقي النص قابلاً للتحديد إذا اخترت وضع التسطيح (Flatten) لأن الصفحات تتحول إلى صور.',
        'لا تعمل على الملفات المحمية بكلمة مرور قبل فك تشفيرها عبر أداة فتح القفل.',
        'لا تبسّط الرسومات الهندسية المعقدة (Vectors) ولا تعيد بناء مجموعات الخطوط المضمنة.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'فحصت الاختبارات الآلية في مشروعنا (`tests/e2e/compression-5types.spec.ts` و`tests/e2e/phase2-workers.spec.ts`) خمسة أنماط من عينات اختبار اصطناعية. ولا تحدد هذه الاختبارات نسبة ضغط ثابتة أو أداءً موحداً على كل جهاز وملف حقيقي:',
      testedSteps: [
        'في `tests/e2e/compression-5types.spec.ts`، مُررت عينة ممسوحة ضوئياً عبر أوضاع Balanced وExtreme وFlatten مع التحقق من انخفاض الحجم وبقاء عدد الصفحات مطابقاً.',
        'مُررت عينة نصية متجهة في وضعي Lossless وBalanced وتحققت `pdftotext` من بقاء النصوص مقروءة.',
        'في عينة مختلطة وعينة متعددة الصور مع شفافية SMask، تحققت الاختبارات من بقاء النصوص والروابط التشعبية سليمة بعد إعادة ضغط الصور.',
        'عند تمرير عينة مضغوطة مسبقاً، أعاد المحرك البايتات الأصلية مع عبارة «الملف مضغوط أصلاً»، وأثبت `tests/e2e/phase2-workers.spec.ts` سلامة الإلغاء وإعادة المحاولة.',
      ],
      faqs: [
        {
          question: 'أي أوضاع الضغط يحفظ النصوص والروابط القابلة للنقر؟',
          answer:
            'تحفظ أوضاع Lossless وBalanced وExtreme طبقة النص والروابط؛ أما وضع التسطيح المستقل (Flatten) فيحوّل الصفحات إلى صور غير قابلة للتحديد.',
        },
        {
          question: 'لماذا أعادت الأداة ملفاً بنفس الحجم الأصلي؟',
          answer:
            'عندما يكون الملف مضغوطاً مسبقاً ولا يحقق الضغط نتيجة أصغر، تتجنب الأداة إخراج ملف أكبر وتعيد لك النسخة الأصلية دون تغيير.',
        },
        {
          question: 'متى يكون وضع التسطيح (Flatten) مناسباً؟',
          answer:
            'عندما تريد صراحةً تحويل كل صفحة إلى صورة لإغلاق التعديلات المتجهة ولا تحتاج بعدها للبحث أو النسخ من النص.',
        },
        {
          question: 'كيف أتأكد من بقاء النص واضحاً بعد الضغط؟',
          answer:
            'افتح الملف الناتج في متصفحك وحدد بضعة أسطر بالمؤشر وكبّر العرض قبل الإرسال للتحقق من حدة الحروف بنفسك.',
        },
      ],
    },
  },
  {
    id: 3,
    slug: 'jpg-to-pdf-step-by-step',
    batch: 1,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/jpg-to-pdf', labelEn: 'JPG to PDF Tool', labelAr: 'أداة JPG إلى PDF' },
      { path: '/images-to-pdf', labelEn: 'Mixed Images to PDF', labelAr: 'صور متنوعة إلى PDF' },
      { path: '/rotate-pdf', labelEn: 'Rotate PDF Pages', labelAr: 'تدوير صفحات PDF' },
      { path: '/verify', labelEn: 'Verify Zero Uploads', labelAr: 'تحقق من الخصوصية' },
    ],
    en: {
      title: 'JPG to PDF Step by Step: Clean Margins and Page Order',
      description:
        'Turn phone photos of receipts, IDs, or signed forms into an organized A4 or US Letter PDF inside your browser without uploading camera images.',
      h1: 'JPG to PDF Step by Step: Clean Margins and Page Order',
      categoryLabel: 'Image Conversion',
      directAnswer: "To turn JPG photos into one PDF, open the Images to PDF tool, add your pictures, arrange their order, choose the page size and margins, then create and download the PDF. Check orientation and cropping before saving, especially for receipts and document photos.",
      openingOutcome: [
        'Expense reimbursement deadlines usually begin with five paper receipts sitting on a desk, snapped quickly on a phone camera as separate JPEG images while an accounting portal demands a single multi-page PDF. Converting those shots locally produces one neat ISO A4 or US Letter packet ready for printing or submission without routing personal photos through external servers.',
        'Following the ordering, margin, and rotation checks below keeps signatures unclipped and pages upright when viewed by recipients.',
      ],
      sections: [
        {
          heading: '1. Queue JPEG Photos and Verify Their Sequence',
          paragraphs: [
            'Open the JPG to PDF landing tool and select the JPEG receipts or scans you captured. The browser loads preview tiles straight from local memory so you can spot blurred test photos and delete or reorder frames before compiling the PDF.',
            'The dedicated JPG to PDF page validates format strictly and rejects mismatched extensions such as PNG with a clear error alert, preventing surprise broken batches.',
          ],
          toolLink: {
            label: 'Launch JPG to PDF Converter',
            to: '/jpg-to-pdf',
          },
        },
        {
          heading: '2. Match Page Size, Orientation, and Safe Margins',
          paragraphs: [
            'Phone cameras capture large pixel grids that appear inconsistent alongside normal office files unless placed on a standardized paper canvas. Inside the tool options, choose US Letter for North American portals or ISO A4 for international filings, alongside your preferred margin setting.',
            'Keeping a small margin around photographed documents helps prevent desktop laser printers from clipping handwritten signatures near paper borders.',
          ],
          bullets: [
            'Pick Auto orientation so landscape tables stay wide while portrait receipts stay vertical.',
            'Need PNG screenshots or WebP scans in the same document? Switch to Images to PDF, which accepts JPG, PNG, and WebP together.',
            'Keep large high-megapixel photo queues within the local 4× device memory cap displayed in the dropzone.',
          ],
          toolLink: {
            label: 'Mixed PNG or WebP? Open Images to PDF',
            to: '/images-to-pdf',
          },
        },
        {
          heading: '3. Fix Sideways Pages and Inspect Output Locally',
          paragraphs: [
            'Click Convert Images to PDF to assemble your document locally inside browser memory (or a Web Worker) and download the resulting PDF. Always open the saved file yourself to verify page alignment, legible print edges, and upright orientation; if one photo rotated sideways, run the exported PDF through Rotate PDF to lock a permanent 90° or 270° page rotation.',
          ],
          toolLink: {
            label: 'Fix Sideways Pages with Rotate PDF',
            to: '/rotate-pdf',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot turn photographed text into searchable words during image conversion; run OCR PDF afterward if text search is needed.',
        'Cannot crop desks or cluttered backgrounds around receipts automatically unless you crop images prior to importing.',
        'Cannot accept PNG or WebP inputs on the JPG-only route; use the multi-format Images to PDF tool for mixed image batches.',
        'Cannot sharpen out-of-focus camera shots or reconstruct unreadable digits from blurred pixels.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E checks in this project (`tests/e2e/phase-e1-landing-pages.spec.ts`, `tests/e2e/tools-functional.spec.ts`, and `tests/e2e/phase2-workers.spec.ts`) verified synthetic image fixtures:',
      testedSteps: [
        'In `tests/e2e/phase-e1-landing-pages.spec.ts`, passing a `.png` fixture to `/jpg-to-pdf` triggered an explicit validation error, whereas a generated `.jpg` fixture produced a valid `%PDF-` file.',
        'In `tests/e2e/tools-functional.spec.ts`, generated JPG, PNG, and WebP fixtures converted on `/images-to-pdf` with US Letter portrait selected produced 3 pages sized 612 × 792 pt via `PDFDocument.load`.',
        'In `tests/e2e/phase2-workers.spec.ts`, execution inside `pdfProcessing.worker` completed locally with zero outbound network transfers recorded by Playwright.',
      ],
      faqs: [
        {
          question: 'Will my JPG receipts stay intact inside the PDF?',
          answer:
            'Yes. Images scale cleanly inside the selected A4 or US Letter frame and margins without adding watermarks or overlays.',
        },
        {
          question: 'What if I have PNG screenshots alongside my JPG camera photos?',
          answer:
            'Open Images to PDF, which handles JPG, PNG, and WebP images together in one ordered queue.',
        },
        {
          question: 'Can I make the converted photo PDF searchable afterward?',
          answer:
            'Yes. Open OCR PDF after saving to generate a hidden selectable text layer inside the browser.',
        },
        {
          question: 'How can I confirm photos stay on my computer?',
          answer:
            'You can inspect the browser Network tab while running conversion or test with the /verify page monitor before opening private scans.',
        },
      ],
    },
    ar: {
      title: 'تحويل JPG إلى PDF خطوة بخطوة مع ضبط المقاس والترتيب',
      description:
        'حوّل صور الفواتير والوثائق المصوّرة بالهاتف إلى ملف PDF مرتب بمقاس A4 أو Letter داخل متصفحك دون رفع الصور لأي خادم.',
      h1: 'تحويل JPG إلى PDF خطوة بخطوة مع ضبط المقاس والترتيب',
      categoryLabel: 'تحويل الصور',
      directAnswer: "لتحويل صور JPG إلى ملف PDF واحد، افتح أداة الصور إلى PDF، وأضف الصور ورتّبها، واختر مقاس الصفحة والهوامش، ثم أنشئ الملف ونزّله. راجع اتجاه الصور واقتصاصها قبل الحفظ، خصوصاً صور الإيصالات والمستندات.",
      openingOutcome: [
        'يبدأ كثير من الناس هذا المسار بعد تصوير خمس أوراق رسمية أو فواتير ورقية بكاميرا الهاتف ثم اكتشاف أن البوابة الحكومية أو شركة التأمين تشترط إرسال ملف PDF واحد مرتب. تحويل صور JPG محلياً داخل المتصفح ينتج ملفاً واحداً بمقاس A4 منتظم جاهزاً للطباعة أو الأرشفة دون إرسال صورك الشخصية إلى خوادم خارجية.',
        'تساعدك الخطوات التالية على ضبط التسلسل والهوامش ونسبة الامتلاء داخل الورقة لتفادي قص التواقيع أو ظهور الصفحات مائلة عند فتحها لدى المستلم.',
      ],
      sections: [
        {
          heading: 'الخطوة 1: إضافة صور JPG وفحص ترتيبها وجودتها',
          paragraphs: [
            'افتح صفحة تحويل JPG إلى PDF وأضف الصور الملتقطة دفعة واحدة من جهازك أو عبر سحبها من مدير الملفات. يعرض المتصفح مصغرات الصور من الذاكرة المحلية مباشرة لتراجع التسلسل وتنقل كل بطاقة لمكانها الصحيح، كما يمكنك حذف أي لقطة مهزوزة أو مكررة قبل بدء بناء الملف.',
            'تفحص هذه الصفحة المخصصة نوع الملف بدقة؛ فإذا أدرجت صورة بصيغة أخرى مثل PNG أو WebP عن طريق الخطأ يظهر تنبيه واضح يمنع خلط الصيغ ويجنبك تعطل الدفعة لاحقاً.',
          ],
          toolLink: {
            label: 'فتح أداة تحويل JPG إلى PDF',
            to: '/jpg-to-pdf',
          },
        },
        {
          heading: 'الخطوة 2: اختيار مقاس الورق والاتجاه والهوامش المناسبة',
          paragraphs: [
            'تختلف أبعاد صور الكاميرا عالية الدقة عن مقاسات الورق المكتبي المعتادة، ما يجعل الطباعة غير متناسقة إذا لم توضع الصور على صفحة موحدة. حدد من الإعدادات مقاس ISO A4 للنماذج العربية والدولية أو US Letter للمستندات الأمريكية، واختر الهامش المناسب حول الصورة بدلاً من لصقها بحافة الورقة.',
            'ترك هامش مريح حول الفواتير والنماذج الموقعة يقلل احتمال اقتطاع أطراف التوقيع أو التواريخ عند الطباعة على الطابعات المكتبية، كما يمنح المراجع مساحة بصرية أوضح للقراءة.',
          ],
          bullets: [
            'إعداد الاتجاه التلقائي (Auto) يبقي الجداول العريضة بالعرض والمستندات الطولية بالطول دون قص جانبي.',
            'إذا جمع مجلدك صور JPG مع لقطات شاشة PNG أو WebP، انتقل إلى صفحة «تحويل الصور إلى PDF» التي تقبل الصيغ الثلاث معاً.',
            'التزم بحد الذاكرة الموضح في منطقة الإفلات (بمعامل 4× من حجم الدفعة) عند تحويل عشرات الصور الكبيرة على الهاتف.',
            'قسّم الصور الكثيرة جداً إلى دفعتين أصغر ثم اجمعهما لاحقاً عبر أداة دمج PDF إذا لاحظت بطئاً على جهاز قديم.',
          ],
          toolLink: {
            label: 'صور PNG أو WebP أيضاً؟ افتح صور إلى PDF',
            to: '/images-to-pdf',
          },
        },
        {
          heading: 'الخطوة 3: تصحيح الصفحات المائلة ومراجعة الملف المحفوظ',
          paragraphs: [
            'اضغط زر التحويل لتجميع الملف داخل متصفحك (أو داخل Web Worker مخصص) ثم احفظ الناتج على جهازك. افتح ملف PDF المحفوظ بنفسك وكبّر العرض للتأكد من وضوح الحروف، وسلامة الهوامش، وصحة التسلسل؛ وإذا ظهرت إحدى الصور مائلة جانبياً فمرر الملف على أداة تدوير PDF لتثبيت الزاوية الصحيحة بمقدار 90 أو 270 درجة قبل الإرسال.',
          ],
          toolLink: {
            label: 'تصحيح اتجاه الصفحات بأداة التدوير',
            to: '/rotate-pdf',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تحوّل الكلام المصوّر إلى نص قابل للبحث أثناء التحويل؛ لتفعيل البحث استخدم أداة OCR لاحقاً.',
        'لا تقص خلفيات المكتب أو الحواف الزائدة حول الورقة المصوّرة تلقائياً قبل استيراد الصور.',
        'لا تقبل صيغ PNG أو WebP داخل صفحة JPG المخصصة؛ استخدم أداة «صور إلى PDF» للدفعات المختلطة.',
        'لا تعالج الاهتزاز الشديد ولا توضح أرقاماً غير مقروءة في الصورة الأصلية.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحققت الاختبارات الآلية في مشروعنا (`tests/e2e/phase-e1-landing-pages.spec.ts` و`tests/e2e/tools-functional.spec.ts` و`tests/e2e/phase2-workers.spec.ts`) على عينات صور مولّدة برمجياً:',
      testedSteps: [
        'في `tests/e2e/phase-e1-landing-pages.spec.ts`، رُفضت عينة `.png` في `/jpg-to-pdf` بتنبيه صريح، بينما تحولت صورة JPEG مولّدة إلى مستند يحمل ترويسة `%PDF-`.',
        'في `tests/e2e/tools-functional.spec.ts`، حوّل `/images-to-pdf` عينات JPG وPNG وWebP بمقاس US Letter عمودي إلى 3 صفحات بأبعاد 612 × 792 نقطة وفق قراءة `PDFDocument.load`.',
        'في `tests/e2e/phase2-workers.spec.ts`، نُفذ التحويل داخل `pdfProcessing.worker` دون رصد أي إرسال شبكي في Playwright.',
      ],
      faqs: [
        {
          question: 'هل يضيف التحويل علامة مائية فوق الفواتير؟',
          answer:
            'لا؛ تندرج الصور داخل المقاس والهامش المختارين دون أي علامات مائية أو طبقات دعائية فوق المحتوى.',
        },
        {
          question: 'كيف أدمج لقطات شاشة PNG مع صور JPG في ملف واحد؟',
          answer:
            'افتح أداة تحويل الصور إلى PDF الشاملة لأنها تدعم JPG وPNG وWebP معاً في قائمة واحدة مرتبة.',
        },
        {
          question: 'هل يمكنني البحث داخل النص بعد تحويل الصور؟',
          answer:
            'نعم، مرر الملف الناتج على أداة OCR لإضافة طبقة نصية غير مرئية قابلة للنسخ والبحث.',
        },
        {
          question: 'كيف أتحقق بنفسي من عدم رفع الصور؟',
          answer:
            'راقب تبويب Network في أدوات المطورين بالمتصفح أو جرّب أداة /verify للتأكد من خلو الجلسة من أي إرسال خارجي.',
        },
      ],
    },
  },
  {
    id: 4,
    slug: 'password-protect-pdf-limits',
    batch: 1,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/protect-pdf', labelEn: 'Protect PDF (AES-256)', labelAr: 'حماية PDF بكلمة مرور' },
      { path: '/unlock-pdf', labelEn: 'Unlock PDF Tool', labelAr: 'أداة فتح قفل PDF' },
      { path: '/redact-pdf', labelEn: 'Redact Sensitive Content', labelAr: 'طمس البيانات الحساسة' },
    ],
    en: {
      title: 'Password Protecting a PDF and Its Real Technical Limits',
      description:
        'Understand AES-256 open passwords versus advisory owner permissions, why copy/print restrictions are easy to bypass, and when redaction beats locking.',
      h1: 'Password Protecting a PDF and Its Real Technical Limits',
      categoryLabel: 'Encryption & Access',
      directAnswer: "To password-protect a PDF, open PDFQuick’s Protect PDF tool, select the document, set a strong opening password, and export the protected copy. Keep the password separately: PDF encryption does not prevent screenshots or copying after an authorized recipient opens the file.",
      openingOutcome: [
        'Suppose a payroll administrator prepares an annual bonus breakdown and wants recipients to open the PDF with a passcode while blocking printing or copying lines. Applying an AES-256 open password locks the file streams cryptographically—whereas disabling Print or Copy permissions relies on viewer cooperation rather than hard enforcement.',
        'Separating real encryption from advisory permission flags prevents you from sharing sensitive drafts under unsafe assumptions.',
      ],
      sections: [
        {
          heading: 'Open Password vs Owner Permissions: Two Different Mechanisms',
          paragraphs: [
            'The PDF standard divides locking into two mechanisms. A User (Open) Password encrypts page content and cross-reference streams using AES-256 so viewers and text parsers cannot display or extract content until the correct passphrase is supplied.',
            'An Owner Password governs permission flags inside the encryption dictionary—signaling desktop viewers whether to disable Print or Copy commands. If you omit an Open Password and rely solely on Owner flags, many browser readers and third-party tools ignore those restrictions once the document opens.',
          ],
          toolLink: {
            label: 'Try Local AES-256 PDF Protection',
            to: '/protect-pdf',
          },
        },
        {
          heading: 'How Local qpdf-wasm Protection Handles Your Passphrase',
          paragraphs: [
            'When you lock a file on the Protect PDF page, the browser runs `@mssio/qpdf-wasm` inside local memory. Password inputs validate confirmation matches, trigger an explicit unrecoverable-password warning banner, and clear input fields once encryption finishes without storing secrets in `localStorage`, `sessionStorage`, or URL query strings.',
            'Because no server escrows keys, store your passphrase inside a password manager and share it over a channel separate from your email attachment.',
          ],
          bullets: [
            'Set a strong Open Password whenever protecting salaries, tax identifiers, or medical PDFs against accidental forwarding.',
            'Treat Print/Copy toggles as advisory viewer controls rather than strict DRM.',
            'If recipients must read the document while specific numbers stay hidden, redact those lines first rather than relying on copy locks.',
          ],
          toolLink: {
            label: 'Redact Before Sharing Publicly',
            to: '/redact-pdf',
          },
        },
        {
          heading: 'Test Locked Output Locally Before Distributing',
          paragraphs: [
            'Open the downloaded PDF yourself in a fresh private browser window to verify that the password prompt appears right away. You can also test decrypting the copy in our local Unlock PDF tool to confirm your chosen passphrase works cleanly with no keyboard layout typos.',
          ],
          toolLink: {
            label: 'Test Unlocking Locally',
            to: '/unlock-pdf',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot block screenshots, phone photos, or screen capture once an authorized recipient unlocks and views the document.',
        'Cannot force every external PDF viewer to obey advisory Print or Copy permission flags.',
        'Cannot recover a lost Open Password; no recovery keys or server backups exist.',
        'Cannot conceal specific lines inside a file from someone who already knows the Open Password—redact those lines beforehand.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/phase3-protect.spec.ts` and `tests/e2e/phase4-features.spec.ts`) verified `qpdf-wasm` AES-256 locking and unlocking on synthetic PDFs. They are not a cross-reader compatibility study; permission-flag behavior can differ between PDF viewers:',
      testedSteps: [
        'In `tests/e2e/phase3-protect.spec.ts`, `/protect-pdf` and `/ar/protect-pdf` rejected mismatched passphrases before encrypting synthetic fixtures with AES-256 and disabled Print/Copy permission flags.',
        'In `tests/e2e/phase4-features.spec.ts`, the unrecoverable-password banner appeared, passphrase inputs cleared on completion, and zero secret values leaked into `localStorage`, `sessionStorage`, or URL parameters.',
        'In `tests/e2e/phase3-protect.spec.ts`, `PDFDocument.load` rejected the locked fixture without a password while `/unlock-pdf` decrypted it back cleanly.',
        'Playwright listeners verified zero ad scripts, zero inline styles, and zero outbound document requests.',
      ],
      faqs: [
        {
          question: 'Does disabling Copy protect sensitive text without an Open Password?',
          answer:
            'No reliably. Several lightweight browser and mobile PDF readers ignore advisory owner permission flags, so use a real Open Password when restricting file access.',
        },
        {
          question: 'Are passwords stored or logged anywhere on PDFQuick?',
          answer:
            'No. Encryption runs inside local WebAssembly memory, input fields clear after processing, and zero secrets are saved to browser storage or servers.',
        },
        {
          question: 'What encryption algorithm does Protect PDF apply?',
          answer:
            'It uses WebAssembly qpdf to apply standard AES-256 PDF encryption directly inside browser RAM.',
        },
        {
          question: 'When is redaction better than password protection?',
          answer:
            'Choose Redact PDF when a recipient should read the contract or statement while specific digits—such as an IBAN or national ID—must be erased from those pages.',
        },
      ],
    },
    ar: {
      title: 'حماية PDF بكلمة مرور وحدود التشفير والصلاحيات',
      description:
        'افهم الفرق العملي بين تشفير فتح الملف بـ AES-256 وقيود الطباعة والنسخ الاسترشادية، ومتى تحتاج للطمس بدلاً من القفل.',
      h1: 'حماية PDF بكلمة مرور وحدود التشفير والصلاحيات',
      categoryLabel: 'التشفير والصلاحيات',
      directAnswer: "لحماية ملف PDF بكلمة مرور، افتح أداة حماية PDF، واختر المستند، وحدد كلمة مرور قوية لفتح الملف، ثم صدّر النسخة المحمية. احتفظ بكلمة المرور في مكان منفصل؛ فالتشفير لا يمنع تصوير الشاشة أو نسخ المحتوى بعد أن يفتح المستلم الملف.",
      openingOutcome: [
        'عند إرسال كشف رواتب أو عقد تمويل بالبريد الإلكتروني، يرغب المُرسل في منع الغرباء من فتح المرفق إذا وصل لعنوان خاطئ، لكنه يعتقد أحياناً أن خيار «منع الطباعة والنسخ» يمنع المستلم تقنياً من تصوير الشاشة أو أخذ النص. التمييز بين كلمة مرور الفتح الفعلية (AES-256) وقيود المالك الاسترشادية يحدد لك حدود الحماية الواقعية.',
        'بعد مراجعة الفروق التالية ستضبط إعدادات القفل المناسبة لوثائقك دون الاعتماد على قيود تتجاوزها بعض القارئات بسهولة.',
      ],
      sections: [
        {
          heading: 'كلمة مرور الفتح مقابل قيود المالك',
          paragraphs: [
            'يعتمد معيار PDF على مسارين مختلفين للحماية. تشفّر كلمة مرور المستخدم (Open Password) محتوى الصفحات والخطوط والصور بخوارزمية AES-256، فلا يعرض المتصفح أو برنامج القراءة أي حرف دون إدخال الرمز الصحيح أولاً، كما تعجز أدوات التحليل النصي عن قراءة الجداول.',
            'أما كلمة مرور المالك فتضع علامات صلاحيات استرشادية فقط (مثل تعطيل زر الطباعة أو النسخ أو التعديل) تعتمد على التزام برنامج القارئ بها؛ فإذا وزعت الملف دون كلمة سر للفتح تستطيع عدة متصفحات وبرامج مساعدة فتح المستند وتجاهل قيود النسخ والطباعة بسهولة، بل تختلف القارئات الشائعة مثل متصفح Chrome وPreview على نظام Mac في طريقة تطبيق هذه العلامات.',
          ],
          toolLink: {
            label: 'فتح أداة حماية PDF بتشفير AES-256',
            to: '/protect-pdf',
          },
        },
        {
          heading: 'كيف تعمل الحماية محلياً عبر qpdf-wasm؟',
          paragraphs: [
            'تجري عملية التشفير داخل متصفحك عبر وحدة WebAssembly لمكتبة `qpdf`، دون إرسال الملف أو كلمة السر إلى خادم، ودون حفظ أي رمز في `localStorage` أو `sessionStorage` أو رابط الصفحة، كما تُفرغ حقول الإدخال تلقائياً بعد الانتهاء وتُطابق الأداة خانتي التأكيد لمنع الأخطاء الإملائية.',
            'وبما أنه لا يوجد خادم يحتفظ بنسخة احتياطية للمفاتيح، يظهر تنبيه صريح بعدم إمكانية استعادة كلمة المرور عند نسيانها؛ لذا احفظ الرمز في مدير كلمات مرور وأرسله للمستلم عبر قناة منفصلة عن البريد مثل رسالة نصية مستقلة.',
          ],
          bullets: [
            'استخدم كلمة مرور فتح قوية وطويلة متى أردت منع الاطلاع على كشوف الرواتب أو الإقرارات الضريبية عند خطأ الإرسال.',
            'عامل خيارات منع الطباعة والنسخ كإرشادات تنظيمية للقارئ وليس كقفل يمنع التصوير أو الاستخراج.',
            'إذا كان المستلم مخولاً بقراءة بقية الورقة وتريد إخفاء رقم محدد فقط، استخدم أداة الطمس قبل التوزيع.',
          ],
          toolLink: {
            label: 'طمس البيانات الحساسة قبل المشاركة',
            to: '/redact-pdf',
          },
        },
        {
          heading: 'فحص الملف المقفل قبل إرساله',
          paragraphs: [
            'جرّب بنفسك فتح الملف الناتج في نافذة تصفح خاصة للتأكد من ظهور نافذة كلمة المرور فوراً قبل إغلاق الأصل، أو اختبر فك قفله في أداة فتح قفل PDF للتحقق من سلامة الأحرف والرموز وعدم اختلاف لغة لوحة المفاتيح أو حالة الأحرف الكبيرة.',
          ],
          toolLink: {
            label: 'تجربة أداة فتح القفل محلياً',
            to: '/unlock-pdf',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تمنع التقاط لقطة شاشة أو التصوير بالكاميرا بعد فتح الملف بكلمة المرور الصحيحة.',
        'لا تلزم كل قارئات PDF الخارجية باحترام علامات منع الطباعة والنسخ.',
        'لا تسترد كلمة المرور المفقودة لأن التشفير محلي ولا توجد مفاتيح احتياطية على خادم.',
        'لا تخفي بنوداً معينة عن مستلم يملك كلمة سر الفتح؛ يجب طمس تلك البنود مسبقاً.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحققت الاختبارات الآلية في مشروعنا (`tests/e2e/phase3-protect.spec.ts` و`tests/e2e/phase4-features.spec.ts`) من تشفير وفك تشفير `qpdf-wasm` على عينات اختبار آلية. ولا تمثل دراسة توافق بين جميع قارئات PDF؛ فقد تختلف استجابة قارئات الملفات لقيود الصلاحيات:',
      testedSteps: [
        'في `tests/e2e/phase3-protect.spec.ts`، رفضت `/protect-pdf` و`/ar/protect-pdf` رمزين غير متطابقين ثم شفرت عينة PDF بكلمة مرور AES-256 وتعطيل الطباعة والنسخ في الواجهتين.',
        'في `tests/e2e/phase4-features.spec.ts`، ظهر تحذير تعذر استعادة الرمز وتفرّغت الحقول بعد الحفظ دون أثر للرمز في التخزين المحلي أو رابط الصفحة.',
        'في `tests/e2e/phase3-protect.spec.ts`، رفضت `pdf-lib` قراءة العينة المشفرة دون رمز، وفكّت `/unlock-pdf` قفلها بالرمز نفسه مع تطابق النص الداخلي.',
        'سجل فحص الشبكة في Playwright عدم صدور أي اتصال خارجي أو أنماط مضمّنة على مساري التشفير وفتح القفل.',
      ],
      faqs: [
        {
          question: 'هل يكفي منع النسخ دون وضع كلمة مرور للفتح؟',
          answer:
            'لا؛ تتجاهل قارئات ومتصفحات عديدة قيود الصلاحيات الاسترشادية، لذا ضع كلمة مرور فتح متى أردت منع الاطلاع.',
        },
        {
          question: 'هل يحتفظ الموقع بكلمة السر؟',
          answer:
            'لا؛ يعمل التشفير في ذاكرة المتصفح المؤقتة وتُفرغ الحقول مباشرة دون أي تخزين دائم أو إرسال.',
        },
        {
          question: 'ما نوع التشفير المستخدم؟',
          answer:
            'تطبّق الأداة معيار تشفير AES-256 عبر محرك qpdf المترجم إلى WebAssembly.',
        },
        {
          question: 'متى يكون الطمس أنسب من القفل بكلمة مرور؟',
          answer:
            'عندما يحتاج المستلم لقراءة الوثيقة لكنك تريد محو أرقام حسابات أو هوية محددة من صفحات معينة قبل إرسالها.',
        },
      ],
    },
  },
  {
    id: 5,
    slug: 'redact-pdf-what-happens',
    batch: 1,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/redact-pdf', labelEn: 'Redact PDF (Flatten Pages)', labelAr: 'أداة الطمس الآمن (Redact)' },
      { path: '/edit-pdf-metadata', labelEn: 'Scrub PDF Metadata', labelAr: 'مسح البيانات الوصفية' },
      { path: '/verify', labelEn: 'Verify Local Execution', labelAr: 'تحقق من التنفيذ المحلي' },
    ],
    en: {
      title: 'When to Use Redact PDF and Why Pages Flatten to Images',
      description:
        'Overlaying a black box leaves underlying text selectable underneath. Learn how raster redaction removes page text streams and scrubs metadata.',
      h1: 'When to Use Redact PDF and Why Pages Flatten to Images',
      categoryLabel: 'Privacy & Redaction',
      directAnswer: "To redact sensitive PDF content, mark the exact text or areas, apply the tool’s permanent redaction/export process, and inspect the downloaded file. A black rectangle placed over text is not enough; verify that the underlying text cannot be selected, searched, or extracted.",
      openingOutcome: [
        'One of the costliest document leaks begins innocently: someone opens a bank statement, covers an account number or Social Security number with a black rectangle in a viewer, and saves the file. Anyone who drags a cursor across that rectangle—or runs Ctrl+F—can highlight and copy the underlying digits directly from the text layer.',
        'Secure redaction avoids that failure by rendering redacted pages onto flat raster images painted with solid masks and discarding the original PDF text operators on those affected pages.',
      ],
      sections: [
        {
          heading: 'Why Overlay Shapes Leave Underlying Text Intact',
          paragraphs: [
            'PDF files store visible drawings and text characters as distinct instructions: text strings live inside page content operators while shapes or annotations sit above them visually. Covering digits with a black annotation hides pixels on screen while leaving the underlying characters readable to search tools and raw parsers.',
            'PDFQuick separates standard editing from Secure Redaction. In Redact PDF, every area you select—whether marked via exact text search on the current page (`Auto-Mark Text Matches`) or drawn manually with the pointer—flattens that affected page to an image and drops its old text stream.',
          ],
          toolLink: {
            label: 'Open Redact PDF Studio',
            to: '/redact-pdf',
          },
        },
        {
          heading: 'Targeted Mode, Deep-Flatten, and Quality / DPI Controls',
          paragraphs: [
            'Flattening an entire 30-page mortgage packet just to hide one routing number on page two inflates size needlessly and breaks search on clean pages. Targeted Mode (the default) rasterizes only pages containing redaction boxes while keeping unmarked pages as vector text.',
            'If you suspect hidden annotations, form fields, or invisible OCR text across unmarked pages, choose Deep-Flatten All Pages. You can also switch between Compact (108 DPI), Balanced (144 DPI), and High Print (216 DPI) to trade file size against image sharpness, while metadata scrubbing strips Info keys, XMP metadata, annotations, AcroForm, and OCProperties.',
          ],
          bullets: [
            'Mark sensitive regions manually by dragging boxes or locate exact terms on the active page using Find & auto-mark text.',
            'Targeted mode preserves crisp selectable text on untouched pages; Deep-Flatten rasterizes every page.',
            'Inspect hidden Info and XMP status before and after export inside the built-in Post-Export Security Verification panel.',
          ],
        },
        {
          heading: 'Verify the Exported PDF Yourself Before Sending',
          paragraphs: [
            'Never rely on black boxes visually alone. Open the saved PDF in your own viewer, drag across every redacted box to verify text cannot be selected, and run Ctrl+F for the removed string. You can also inspect remaining properties via Edit PDF Metadata before distributing.',
          ],
          toolLink: {
            label: 'Inspect & Clean Metadata Fields',
            to: '/edit-pdf-metadata',
          },
        },
      ],
      cannotDoHeading: 'What This Tool Cannot Do',
      cannotDoItems: [
        'Cannot keep text selectable or Ctrl+F searchable on any page that gets flattened during redaction—dropping the text layer is how removal works.',
        'Cannot recall or alter copies of an unredacted PDF you already shared previously.',
        'Cannot detect regex patterns or handwritten signatures inside scanned pages automatically; search exact strings on text pages or draw blackout boxes manually.',
        'Cannot maintain small vector byte size on flattened pages; raster page weight grows with higher DPI choices.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/redaction-proof.spec.ts` and `tests/e2e/phase4-features.spec.ts`) verified synthetic redacted PDF outputs via `pdftotext`, `pdf-lib`, `qpdf --json`, and raw byte scans:',
      testedSteps: [
        'In `tests/e2e/redaction-proof.spec.ts`, a synthetic multi-page fixture containing Info fields and XMP metadata had exact strings (`123-45-6789` and `9876-5432-1098`) and a manual box marked on page 1 while page 2 stayed unmarked.',
        'Exporting in Targeted mode and running `pdftotext` plus raw byte checks verified page 1 returned zero redacted strings and zero Info/XMP/AcroForm/OCProperties keys, while page 2 kept selectable text.',
        'In `tests/e2e/phase4-features.spec.ts`, Compact (108 DPI) vs High Print (216 DPI) presets produced correspondingly larger pixel output at higher DPI while keeping redaction intact.',
        'Playwright checks on `/ar/redact-pdf` verified RTL layout, the flatten impact notice, and zero inline styles.',
      ],
      faqs: [
        {
          question: 'Why does PDFQuick flatten redacted pages into images?',
          answer:
            'PDF text instructions often span split font glyphs and overlapping matrices. Rasterizing affected pages onto a clean canvas and dropping the old page stream avoids leaving partial characters behind.',
        },
        {
          question: 'Do unmarked pages stay searchable in Targeted mode?',
          answer:
            'Yes. Targeted mode only converts pages that hold redaction boxes; other pages stay vector with annotations and metadata cleaned.',
        },
        {
          question: 'Does Redact PDF clean author metadata and hidden XMP packets?',
          answer:
            'Yes, when metadata scrubbing stays checked, Info dictionary keys, XMP metadata, annotations, AcroForm, and OCProperties are removed on export.',
        },
        {
          question: 'What happens if I upload a password-protected bank PDF?',
          answer:
            'Locked files are rejected cleanly in browser memory; unlock an authorized copy locally via Unlock PDF first before redacting.',
        },
      ],
    },
    ar: {
      title: 'متى تستخدم أداة Redact ولماذا تتحول الصفحات إلى صور؟',
      description:
        'تغطية نص بمستطيل أسود تترك الحروف الأصلية قابلة للنسخ من الخلف. تعرّف على كيف يزيل الطمس الفعلي طبقة النص بتسطيح الصفحات المتأثرة.',
      h1: 'متى تستخدم أداة Redact ولماذا تتحول الصفحات إلى صور؟',
      categoryLabel: 'الخصوصية والطمس الآمن',
      directAnswer: "لإخفاء بيانات حساسة من PDF، حدّد النص أو المناطق المطلوبة، ونفّذ عملية الإخفاء والتصدير الفعلية، ثم افحص الملف الناتج. وضع مستطيل أسود فوق النص لا يكفي؛ تحقّق من أن المحتوى الأصلي لم يعد قابلاً للتحديد أو البحث أو الاستخراج.",
      openingOutcome: [
        'يقع كثيرون في خطأ مكلف عند مشاركة كشف حساب بنكي أو عقد: يرسم المرسل مستطيلاً أسود فوق رقم الحساب أو الهوية بأداة تعليقات عادية ويحفظ الملف، فيظن أن الرقم حُذف، بينما يستطيع أي متلقٍ سحب المؤشر فوق المربع الأسود ونسخ الأرقام أو إيجادها عبر Ctrl+F. استخدام الطمس الفعلي (Redact PDF) يعالج هذا الخطر من أساسه.',
        'لفهم سبب تحول الصفحات المطموسة إلى صور في هذه الأداة دون غيرها، يكفي معرفة كيف يخزن ملف PDF النصوص خلف الأشكال الهندسية.',
      ],
      sections: [
        {
          heading: 'لماذا لا يكفي وضع مستطيل أسود لإخفاء البيانات؟',
          paragraphs: [
            'يحتفظ ملف PDF بطبقات رسم منفصلة: تبقى الحروف والأرقام كأوامر نصية مستقلة حتى لو غطّاها شكل معتم من الأعلى، ولذلك يظل النص قابلاً للاستخراج في القارئات وبرامج قراءة البيانات الخام.',
            'في أداة الطمس الآمن في PDFQuick، عند رسم مربعات حجب يدوياً فوق الصفحة أو تحديد نص مطابق لعبارة البحث في الصفحة الحالية («تحديد المطابقات تلقائياً»)، يُعاد رسم تلك الصفحة كصورة نقطية فوق مناطق الحجب مع إسقاط مجرى النص الأصلي لتلك الصفحة.',
          ],
          toolLink: {
            label: 'فتح أداة الطمس الآمن (Redact PDF)',
            to: '/redact-pdf',
          },
        },
        {
          heading: 'الوضع المستهدف مقابل التسطيح الشامل وضبط DPI',
          paragraphs: [
            'تحويل ثلاثين صفحة إلى صور من أجل رقم واحد في الصفحة الثانية يضخّم الملف بلا حاجة ويلغي النسخ من بقية الصفحات. لذا يكتفي الوضع الافتراضي (الوضع المستهدف) بتحويل الصفحات التي رسمت عليها مربعات حجب فقط، وتبقى الصفحات الأخرى متجهة وقابلة للبحث.',
            'وإذا خشيت وجود تعليقات أو نصوص OCR خفية في صفحات لم تعدّلها، فعّل خيار «التسطيح الشامل لجميع الصفحات». كما توفر الأداة ثلاثة مستويات لدقة العرض: مضغوط (108 DPI)، ومتوازن (144 DPI)، وعالي للطباعة (216 DPI)، إلى جانب مسح البيانات الوصفية وحزمة XMP وحقول النموذج.',
          ],
          bullets: [
            'يدعم تحديد المناطق بالسحب اليدوي فوق الصفحة، والبحث عن نص أو رقم محدد داخل الصفحة الحالية لتحديده تلقائياً.',
            'يزيل مفاتيح Info (المؤلف والعنوان والتواريخ) وحزمة XMP والتعليقات وطبقات OCG عند التصدير.',
            'يعرض تقرير تحقق بعد التصدير ومقارنة مرئية «قبل وبعد» مع عداد المقاطع النصية القابلة للتحديد.',
          ],
        },
        {
          heading: 'خطوة فحص إلزامية قبل إرسال الملف المطموس',
          paragraphs: [
            'لا تعتمد على شكل المربع الأسود بالعين وحدها. افتح الملف المحفوظ بنفسك، وجرّب التحديد بالمؤشر فوق كل موضع مطموس، وابحث عبر Ctrl+F عن الأرقام المحذوفة للتأكد من غياب النتائج. كما يمكنك فحص الحقول الوصفية مجدداً في أداة تحرير البيانات الوصفية قبل المشاركة.',
          ],
          toolLink: {
            label: 'مراجعة البيانات الوصفية أو تعديلها',
            to: '/edit-pdf-metadata',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه الأداة فعله',
      cannotDoItems: [
        'لا تبقي النص قابلاً للنسخ أو البحث في الصفحات التي خضعت للطمس لأن استبدال الصفحة بصورة هو أسلوب إزالة طبقة النص.',
        'لا تستعيد أو تعدّل نسخاً غير مطموسة أرسلتها سابقاً لأطراف أخرى.',
        'لا تبحث بتعبيرات نمطية عامة (Regex) ولا تكتشف التواقيع اليدوية تلقائياً؛ ابحث عن نص محدد أو ارسم المربعات يدوياً.',
        'لا تحافظ على صغر حجم الصفحات النصية بعد تحويلها لصور، ويزداد الحجم عند اختيار دقة 216 DPI.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'فحصت الاختبارات الآلية في مشروعنا (`tests/e2e/redaction-proof.spec.ts` و`tests/e2e/phase4-features.spec.ts`) مخرجات عينة اختبار اصطناعية عبر `pdftotext` و`pdf-lib` و`qpdf --json` وقراءة البايتات الخام:',
      testedSteps: [
        'في `tests/e2e/redaction-proof.spec.ts`، مُررت عينة اختبار تحوي حقول Info وبيانات XMP، وحُددت فيها عبارات (`123-45-6789` و`9876-5432-1098`) ومربع يدوي في الصفحة 1 مع ترك الصفحة 2 دون طمس.',
        'أثبت `pdftotext` وفحص البايتات الخام في الوضع المستهدف غياب النصوص المحجوبة وحقول Info وXMP وAcroForm وOCProperties في الصفحة 1، وبقاء نص الصفحة 2 قابلاً للتحديد.',
        'في `tests/e2e/phase4-features.spec.ts`، قارن الاختبار خياري 108 DPI و216 DPI وسجل زيادة حجم الصورة الناتجة في الدقة الأعلى مع نجاح الحجب.',
        'تحقق الفحص الآلي على `/ar/redact-pdf` من اتجاه RTL ووضوح التنبيه وخلو الصفحة من الأنماط المضمنة.',
      ],
      faqs: [
        {
          question: 'لماذا تتحول الصفحة المطموسة إلى صورة بدلاً من حذف الكلمة وحدها؟',
          answer:
            'قد تتجزأ الأحرف وتداخل جداول الخطوط داخل أوامر PDF؛ لذا يزيل تسطيح الصفحة المتأثرة إلى صورة طبقة النص الأصلية في تلك الصفحة دون بقاء آثار مخفية.',
        },
        {
          question: 'هل تبقى الصفحات التي لم أطمسها قابلة للبحث والنسخ؟',
          answer:
            'نعم في الوضع المستهدف الافتراضي، إذ تقتصر عملية التسطيح على الصفحات التي تحتوي على مربعات حجب فقط.',
        },
        {
          question: 'هل تحذف الأداة اسم المؤلف وحزمة XMP مع الطمس؟',
          answer:
            'نعم، متى ظل خيار مسح البيانات الوصفية مفعّلاً، تحذف الأداة مفاتيح Info وحزمة XMP والتعليقات وحقول النماذج عند التصدير.',
        },
        {
          question: 'كيف أتحقق بنفسي بعد حفظ الملف المطموس؟',
          answer:
            'افتح الملف المحفوظ وجرّب تمرير الفأرة فوق المربعات السوداء والبحث عن الكلمات المحذوفة بـ Ctrl+F للتأكد قبل الإرسال.',
        },
      ],
    },
  },
  {
    id: 6,
    slug: 'local-vs-cloud-pdf-tools',
    batch: 1,
    reviewed: true,
    publishedAt: '2026-12-18',
    updatedAt: '2026-12-18',
    authorEn: 'PDFQuick Team',
    authorAr: 'فريق PDFQuick',
    pendingTodos: [],
    relatedTools: [
      { path: '/verify', labelEn: 'Live Network Monitor (/verify)', labelAr: 'مراقب الشبكة الحي (/verify)' },
      { path: '/how-we-protect-privacy', labelEn: 'Privacy Architecture', labelAr: 'هندسة الخصوصية المحلية' },
      { path: '/tools', labelEn: 'Browse All Browser Tools', labelAr: 'استعراض جميع الأدوات' },
    ],
    en: {
      title: 'Local vs Cloud PDF Tools: Architectural Trade-Offs',
      description:
        'Compare browser WebAssembly PDF utilities with cloud servers across network inspection, RAM limits, offline availability, and independent verification.',
      h1: 'Local vs Cloud PDF Tools: Architectural Trade-Offs',
      categoryLabel: 'Architecture & Workflow',
      directAnswer: "A local PDF tool processes document bytes in your browser instead of sending them to a remote PDF-processing service. This can reduce exposure during file handling, but it does not make every page request or browser activity offline; check the tool’s privacy details and your browser’s network activity.",
      openingOutcome: [
        'Before opening a quarterly payroll ledger or signed non-disclosure agreement inside an online PDF utility, IT reviewers ask one practical question: where do file bytes execute? Local browser tools transform documents inside client RAM via JavaScript and WebAssembly, whereas cloud PDF platforms send uploads across HTTPS to remote machines.',
        'Understanding the architectural boundaries of each model lets you choose deliberately based on confidentiality and hardware size rather than marketing claims.',
      ],
      sections: [
        {
          heading: 'Inside a Browser-Local Execution Model',
          paragraphs: [
            'When you pick a PDF in PDFQuick, the browser File API passes local bytes directly into client-side libraries (`pdf-lib`, `PDF.js`, `qpdf-wasm`, and `Tesseract.js`) running inside Web Workers. No upload server exists on our side to store or process user documents.',
            'Because processing occurs inside your own browser, you do not need to take privacy claims on trust: inspect browser Developer Tools Network requests (`Fetch/XHR`) yourself, run our live `/verify` network monitor, or switch Airplane Mode on after PWA assets cache.',
          ],
          toolLink: {
            label: 'Test Local Execution on /verify',
            to: '/verify',
          },
        },
        {
          heading: 'Where Cloud Servers Differ From Client Browsers',
          paragraphs: [
            'Server-hosted services run on multi-core data-center hardware with dedicated disk space, which helps when converting massive multi-gigabyte print archives or batch-rendering hundreds of public catalogs regardless of smartphone specs.',
            'Local browser tools accept clear hardware constraints in exchange for keeping files local: processing speed and payload limits track your device RAM, guarded in PDFQuick by a 4× file-size safety cap so low-memory mobile tabs stop early instead of crashing.',
          ],
          bullets: [
            'Network Exposure: Document payloads are not transmitted to remote conversion clusters or cloud temp storage.',
            'Offline Reliability: Cached PWA pages continue operating without internet connectivity after asset precaching.',
            'Hardware Ceiling: Mobile browser memory handles smaller queues than dedicated server workstations.',
            'Independent Audit: Anyone can verify network hooks directly inside DevTools rather than trusting retention promises.',
          ],
          toolLink: {
            label: 'Read Privacy Architecture Details',
            to: '/how-we-protect-privacy',
          },
        },
        {
          heading: 'Choosing the Architecture That Fits Your Task',
          paragraphs: [
            'Use browser-local utilities when handling banking PDFs, contracts, tax identifiers, or offline field work without installing desktop binaries. For huge public archival batches exceeding browser tab RAM, desktop workstation software or vetted enterprise servers—checked against your organization policies—fit better.',
          ],
          toolLink: {
            label: 'Explore Available Local PDF Tools',
            to: '/tools',
          },
        },
      ],
      cannotDoHeading: 'What This Architecture Cannot Do',
      cannotDoItems: [
        'Cannot exceed physical smartphone or browser tab RAM when attempting to process multi-hundred-megabyte scanned archives at once.',
        'Cannot inspect or speak for third-party cloud platforms’ deletion timers—review external providers directly.',
        'Cannot defend documents if the user device itself or installed browser extensions contain malware.',
        'Cannot host shared cloud folders or live multi-user team links because files stay inside one local tab.',
      ],
      testedHeading: 'Automated Tests in Our Project',
      testedSummary:
        'Automated Chromium E2E tests in this project (`tests/e2e/phase3-verify.spec.ts`, `tests/e2e/ads-and-privacy.spec.ts`, `tests/e2e/offline-pwa-a11y.spec.ts`, and `tests/e2e/phase-v-features.spec.ts`) verified isolation and offline execution:',
      testedSteps: [
        'In `tests/e2e/phase3-verify.spec.ts`, `/verify` and `/ar/verify` ran Local PDF Processing Check and Airplane Mode Test inside Web Workers, confirming injected Worker `fetch`, `XHR`, and `sendBeacon` probes triggered monitor alerts.',
        'In `tests/e2e/ads-and-privacy.spec.ts`, Playwright network listeners across all 30 EN+AR tool routes verified `ADS_ENABLED=false` defaults emitted zero ad or analytics requests.',
        'In `tests/e2e/offline-pwa-a11y.spec.ts`, switching browser context offline after Service Worker precaching still generated valid downloadable tool outputs.',
        'In `tests/e2e/phase-v-features.spec.ts`, `/how-we-protect-privacy` avoided absolute guarantees and matched default ad settings.',
      ],
      faqs: [
        {
          question: 'How can I verify on my own machine that no files are uploaded?',
          answer:
            'Open Developer Tools Network tab (filtered to Fetch/XHR), observe the /verify page monitor during a sample task, or disconnect from Wi-Fi after loading the page.',
        },
        {
          question: 'Why does a browser tool apply a file size limit?',
          answer:
            'Parsing and rebuilding PDF streams uses roughly 4× the file byte size in tab RAM, so checking upfront helps prevent sudden mobile tab crashes.',
        },
        {
          question: 'Do I need to install desktop programs for Windows or macOS?',
          answer:
            'No. Libraries execute inside modern browsers via JavaScript and WebAssembly; optional PWA installation simply caches static site files for offline access.',
        },
        {
          question: 'When are desktop or server tools a better choice?',
          answer:
            'When processing enormous multi-gigabyte print batches exceeding browser memory, local desktop workstation tools or approved institutional servers handle higher RAM ceilings better.',
        },
      ],
    },
    ar: {
      title: 'الفرق بين أدوات PDF المحلية والسحابية من الناحية التقنية',
      description:
        'مقارنة معمارية صريحة بين تشغيل أدوات PDF داخل ذاكرة المتصفح عبر WebAssembly وبين رفع المستندات لخوادم سحابية دون أرقام غير موثقة.',
      h1: 'الفرق بين أدوات PDF المحلية والسحابية من الناحية التقنية',
      categoryLabel: 'البنية التقنية وسير العمل',
      directAnswer: "تعالج أداة PDF المحلية بيانات المستند داخل المتصفح بدلاً من إرسالها إلى خدمة معالجة خارجية، ما قد يقلل تعرض الملفات أثناء العمل. لكن ذلك لا يعني أن كل طلبات الصفحة أو نشاط المتصفح تتم دون اتصال؛ راجع تفاصيل الخصوصية وحركة الشبكة.",
      openingOutcome: [
        'قبل تمرير جدول رواتب أو اتفاقية عدم إفشاء عبر أي أداة PDF على الإنترنت، يطرح مسؤولو الأمن التقني سؤالاً مباشراً: أين تُنفَّذ المعالجة فعلياً؟ الأدوات المحلية تشغّل العمليات داخل ذاكرة متصفحك عبر JavaScript وWebAssembly، بينما تستقبل المنصات السحابية ملفاتك عبر الإنترنت لتعالجها على خوادم بعيدة.',
        'معرفة الحدود التقنية لكل نموذج تساعدك على اختيار الوسيلة الأنسب وفق حساسية الوثيقة وإمكانات جهازك بدلاً من الاكتفاء بالشعارات الدعائية.',
      ],
      sections: [
        {
          heading: 'كيف تعمل الأدوات المحلية داخل المتصفح؟',
          paragraphs: [
            'عند اختيار ملف داخل PDFQuick، يمرّر المتصفح البيانات عبر واجهة File API مباشرة إلى مكتبات محلية (`pdf-lib` و`PDF.js` و`qpdf-wasm` و`Tesseract.js`) تعمل ضمن Web Workers معزولة في جهازك، ولا يوجد خادم خلفي لاستقبال الملفات أو تخزين نسخ مؤقتة أو معالجة طلبات الدمج والتحويل.',
            'الأهم عملياً أنك تستطيع التحقق بنفسك بدلاً من الوثوق بأي وعود تسويقية: افتح تبويب Network في أدوات المطورين بمتصفحك (وفلتر على `Fetch/XHR`)، أو راقب صفحة التحقق (`/verify`) أثناء العمل، أو فعّل وضع الطيران بعد تحميل الصفحة للتأكد من استمرار الأداء دون إنترنت.',
          ],
          toolLink: {
            label: 'تجربة مراقب الشبكة في صفحة التحقق',
            to: '/verify',
          },
        },
        {
          heading: 'أين تختلف الخوادم السحابية عن تنفيذ المتصفح؟',
          paragraphs: [
            'تعتمد المنصات السحابية على خوادم قوية وذاكرة مركزية مستقلة عن هاتفك، ما يجعلها مفيدة عند معالجة أرشيفات ضخمة جداً من الملفات العامة أو المطبوعات التجارية التي تفوق سعة المتصفح أو تتطلب برامج تحويل خاصة بالخادم.',
            'في المقابل، تقبل الأدوات المحلية قيود العتاد مقابل بقاء الملفات في جهازك؛ إذ تتبع السرعة وسقف الحجم ذاكرة المتصفح الفعلية وعدد أنوية المعالج، ويضبط الموقع ذلك بفحص وقائي بمعامل 4× قبل البدء حتى لا يتعطل متصفح الهاتف مع الملفات الضخمة، كما تحجب صفحات الأدوات أي سكربت إعلاني في الإعداد الافتراضي (`ADS_ENABLED=false`).',
          ],
          bullets: [
            'التعرض للشبكة: لا تُنقل بايتات الوثائق عبر الشبكة إلى خوادم معالجة خارجية ولا توجد نقاط رفع ملفات.',
            'العمل دون اتصال: تبقى الصفحات المخزنة مؤقتاً (PWA) قابلة للتشغيل في السفر أو الشبكات المغلقة.',
            'حدود الذاكرة: تتعامل متصفحات الهواتف مع ملفات أصغر مما تتحمله خوادم مراكز البيانات المخصصة.',
            'قابلية التدقيق: يمكنك رصد طلبات الشبكة مباشرة في المتصفح دون التخمين حول سياسات الحذف السحابية.',
          ],
          toolLink: {
            label: 'قراءة تفاصيل هندسة الخصوصية',
            to: '/how-we-protect-privacy',
          },
        },
        {
          heading: 'متى تختار كل نموذج في عملك اليومي؟',
          paragraphs: [
            'تناسب المعالجة المحلية الوثائق البنكية والعقود والملفات الوظيفية والمهام السريعة دون تثبيت برامج إضافية على نظام التشغيل. أما الأرشيفات الضخمة غير السرية التي تتجاوز ذاكرة التبويب فالأصلح لها برامج سطح المكتب المحلية أو خوادم مؤسسية مراجعة وفق سياسات مؤسستك.',
          ],
          toolLink: {
            label: 'استعراض أدوات PDF المحلية المتاحة',
            to: '/tools',
          },
        },
      ],
      cannotDoHeading: 'ما لا تستطيع هذه البنية فعله',
      cannotDoItems: [
        'لا تتجاوز السعة الفيزيائية لذاكرة الهاتف أو التبويب عند فتح ملفات ممسوحة بمئات الميجابايت دفعة واحدة.',
        'لا تجزم بممارسات الحذف أو الاحتفاظ لدى المواقع السحابية الأخرى؛ راجع سياسة كل منصة على حدة.',
        'لا تحمي الملفات إذا كان الجهاز نفسه أو إضافات المتصفح المثبتة عليه مخترقة.',
        'لا توفّر مجلدات مشاركة سحابية أو تعديلاً جماعياً عبر روابط لأن كل ملف يبقى في التبويب المحلي.',
      ],
      testedHeading: 'اختبارات ذكية في مشروعنا',
      testedSummary:
        'تحققت الاختبارات الآلية في مشروعنا (`tests/e2e/phase3-verify.spec.ts` و`tests/e2e/ads-and-privacy.spec.ts` و`tests/e2e/offline-pwa-a11y.spec.ts` و`tests/e2e/phase-v-features.spec.ts`) من العزل الشبكي والعمل دون إنترنت:',
      testedSteps: [
        'في `tests/e2e/phase3-verify.spec.ts`، نفّذ مسارا `/verify` و`/ar/verify` الاختبار المحلي واختبار الطيران والتقط المراقب محاكاة `fetch` و`XHR` و`sendBeacon` داخل Worker.',
        'في `tests/e2e/ads-and-privacy.spec.ts`، سجلت الاختبارات على 30 مسار أداة عدم خروج أي طلبات إعلانية أو ملفات في الإعداد الافتراضي (`ADS_ENABLED=false`).',
        'في `tests/e2e/offline-pwa-a11y.spec.ts`، واصلت الأدوات العمل وتنزيل المخرجات بعد فصل الشبكة وتفعيل Service Worker.',
        'في `tests/e2e/phase-v-features.spec.ts`، خلت صفحة `/how-we-protect-privacy` من العبارات المطلقة وطابقت حالة الإعلانات.',
      ],
      faqs: [
        {
          question: 'كيف أتحقق بنفسي من عدم إرسال الملف إلى أي خادم؟',
          answer:
            'افتح تبويب Network في أدوات المطورين (Fetch/XHR)، أو راقب صفحة /verify أثناء التشغيل، أو افصل الإنترنت بعد تحميل الصفحة.',
        },
        {
          question: 'لماذا يوجد حد لحجم الملف رغم أنه لا يُرفع للخادم؟',
          answer:
            'فك PDF وإعادة بنائه يستهلك نحو أربعة أضعاف حجم الملف في ذاكرة المتصفح؛ لذا يحمي الحارس التبويب من الإغلاق المفاجئ.',
        },
        {
          question: 'هل أحتاج لتثبيت برامج على الحاسوب لاستخدام الأدوات المحلية؟',
          answer:
            'لا؛ تعمل المكتبات داخل المتصفح مباشرة، وتثبيت التطبيق كـ PWA يقتصر على حفظ ملفات الواجهة للعمل دون اتصال.',
        },
        {
          question: 'متى تكون برامج سطح المكتب أو الخوادم أنسب؟',
          answer:
            'عند معالجة أرشيفات عملاقة بمئات الصفحات الثقيلة تتخطى ذاكرة المتصفح المتاحة على جهازك.',
        },
      ],
    },
  },
];
