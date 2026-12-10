import type { FaqSchemaItem } from './faqSchema';
import type {
  ToolCapabilitiesSummary,
  ToolLayoutMeta,
  ToolSpecsSummary,
  ToolTroubleshootingItem,
  ToolUseCase,
} from '../components/ToolLayout';
import type { ArabicToolPageContent } from './toolsCatalogAr';
import type { ImageFormatOption } from '../types';

import type { LandingConverterId } from './landingConvertersMeta';
export type { LandingConverterId } from './landingConvertersMeta';

export interface LandingConverterEntry {
  id: LandingConverterId;
  engine: 'images-to-pdf' | 'pdf-to-images';
  tool: ToolLayoutMeta;
  arMeta: {
    name: string;
    shortDescription: string;
    tagline: string;
  };
  toolProps: {
    acceptedFormats?: string;
    defaultOutputName?: string;
    defaultFormat?: ImageFormatOption;
    defaultScale?: number;
    defaultSampleFormats?: Array<'image/jpeg' | 'image/png'>;
    helperTextEn: string;
    helperTextAr: string;
    sampleLabelEn: string;
    sampleLabelAr: string;
  };
  directAnswerHeading: string;
  directAnswer: string;
  howToSteps: { step: string; title: string; description: string }[];
  useCases: ToolUseCase[];
  specsSummary: ToolSpecsSummary;
  capabilities: ToolCapabilitiesSummary;
  technicalIntro: string;
  technicalDetails: { title: string; content: string }[];
  troubleshooting: ToolTroubleshootingItem[];
  faqs: FaqSchemaItem[];
  arContent: ArabicToolPageContent;
}

export const LANDING_CONVERTERS: LandingConverterEntry[] = [
  {
    id: 'jpg-to-pdf',
    engine: 'images-to-pdf',
    tool: {
      id: 'jpg-to-pdf',
      name: 'JPG to PDF',
      seoH1: 'JPG to PDF Converter Free – Combine JPEG Photos Into PDF',
      primaryKeyword: 'jpg to pdf converter free',
      shortDescription:
        'Convert camera JPG and JPEG photos into one multi-page A4 or US Letter PDF locally without recompression.',
      tagline:
        'Turn JPEG camera snapshots and scanned photos into a multi-page PDF directly in browser RAM.',
      iconName: 'Image',
      path: '/jpg-to-pdf',
      category: 'convert',
      acceptTypes: 'image/jpeg,.jpg,.jpeg',
      supportsMultiple: true,
      metaTitle: 'JPG to PDF Converter Free – Photo & JPEG to PDF | PDFQuick',
      metaDescription:
        'Convert JPG and JPEG photos to PDF online for free inside your browser. Reorder camera scans, pick Letter, A4, or native size, and save locally with zero uploads.',
      schemaType: 'WebApplication',
      keywords: [
        'jpg to pdf',
        'jpeg to pdf',
        'convert jpg photos to pdf',
        'combine jpg files into pdf',
        'camera photo to pdf',
      ],
    },
    arMeta: {
      name: 'تحويل JPG إلى PDF',
      shortDescription:
        'حوّل صور الكاميرا بصيغة JPG وJPEG إلى مستند PDF مرتب بمقاس A4 أو Letter محلياً دون فقدان إضافي.',
      tagline:
        'اجمع صور JPG وJPEG في ملف PDF واحد مباشرة داخل ذاكرة متصفحك دون رفع الصور.',
    },
    toolProps: {
      acceptedFormats: 'image/jpeg,.jpg,.jpeg',
      defaultOutputName: 'jpg-to-pdf.pdf',
      defaultSampleFormats: ['image/jpeg', 'image/jpeg'],
      helperTextEn:
        'Drop JPG or JPEG photos captured by a phone or scanner. Arrange the sequence, select A4, US Letter, or Native Fit, and compile your PDF offline.',
      helperTextAr:
        'أفلت صور JPG أو JPEG من هاتفك أو الماسح الضوئي، رتّب تسلسل الصفحات، واختر A4 أو US Letter أو ملائمة الصورة للإنشاء محلياً.',
      sampleLabelEn: 'Load 2 sample JPG photos',
      sampleLabelAr: 'تحميل صورتي JPG تجريبيتين',
    },
    directAnswerHeading: 'How Do You Turn JPG Photos Into a Multi-Page PDF Locally?',
    directAnswer:
      'Add one or more .jpg or .jpeg images in PDFQuick JPG to PDF, adjust thumbnail order with the arrows, choose US Letter, ISO A4, or Native Image Fit with margins, and click Convert Images to PDF. Standard baseline JPEG payloads embed directly as compressed DCT streams inside browser RAM without server transmission.',
    howToSteps: [
      {
        step: '1',
        title: 'Add JPG or JPEG Files',
        description:
          'Select smartphone camera pictures or scanner JPEGs. File headers are verified locally via magic-byte checks.',
      },
      {
        step: '2',
        title: 'Order Pages & Pick Paper Geometry',
        description:
          'Sort photos sequentially, pick A4, US Letter, or Native Image dimensions, and set none, small, or large margins.',
      },
      {
        step: '3',
        title: 'Save Combined JPEG PDF',
        description:
          'Click Convert Images to PDF to embed your JPEG streams cleanly and download the assembled PDF immediately.',
      },
    ],
    useCases: [
      {
        region: 'US',
        title: 'Expense Receipt Bundles on US Letter',
        description:
          'Compile phone photos of travel receipts and signed delivery slips into a standardized 8.5 × 11 in PDF packet for payroll review.',
      },
      {
        region: 'UK',
        title: 'Proof of Address & Landlord Checks (A4)',
        description:
          'Package photographed utility bills and tenancy sheets onto uniform ISO A4 sheets before emailing letting agencies.',
      },
      {
        region: 'Canada',
        title: 'Claim Photo Evidence Albums',
        description:
          'Place inspection photos side-by-page in chronological sequence so insurance adjusters receive one structured document.',
      },
      {
        region: 'Australia',
        title: 'Tax Logbook & Receipt Archives',
        description:
          'Archive faded thermal petrol and hardware receipts photographed as JPEGs into one searchable filename for end-of-year records.',
      },
    ],
    specsSummary: {
      supportedInputs: 'One or more .jpg / .jpeg images validated by JPEG SOI marker (0xFF 0xD8 0xFF).',
      sizeAndMemoryLimit:
        'Enforces unified 4× device memory guard (up to 150–250 MB desktop / 40–80 MB mobile) across queued photos.',
      privacyGuarantee: 'JPEG binary streams assemble inside volatile browser RAM with zero server storage.',
    },
    capabilities: {
      canDo: [
        'Merge unlimited-count JPEG photos up to your device 4× RAM cap into one ordered PDF',
        'Preserve existing JPEG compression without double-compressing clean baseline JPEGs',
        'Auto-orient portrait and landscape camera frames cleanly inside A4 or Letter margins',
      ],
      limitations: [
        'Restricted strictly to JPG/JPEG inputs on this page (use PNG to PDF or Images to PDF for PNG/WebP)',
        'Produces an image-backed PDF rather than selectable text unless processed afterward via OCR PDF',
        'Progressive or CMYK JPEGs normalize safely through an off-screen RGB canvas step',
      ],
    },
    technicalIntro:
      'Camera JPG files carry discrete cosine transform (DCT) data and orientation tags that PDFQuick translates cleanly into standard PDF page objects:',
    technicalDetails: [
      {
        title: 'DCT Stream Pass-Through',
        content:
          'Compatible baseline RGB JPEGs embed directly as /DCTDecode XObject image streams inside pdf-lib so photo fidelity stays intact.',
      },
      {
        title: 'Orientation & EXIF Normalization',
        content:
          'Browser decoding respects camera EXIF rotation flags before calculating aspect-ratio fit rectangles on portrait or landscape sheets.',
      },
      {
        title: 'White Margin Framing',
        content:
          'Selected margins pad uniformly around scaled photo bounds without cropping edges or distorting subject proportions.',
      },
      {
        title: 'Batch Cancel & Worker Execution',
        content:
          'Large multi-photo queues assemble inside a dedicated worker with live per-image progress and immediate abort support.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Adding a HEIC file straight from an iPhone camera roll',
        fix: 'Export or share the photo as JPEG first on iOS/macOS, then drop the .jpg file into JPG to PDF.',
      },
      {
        mistake: 'White gaps above and below panoramic camera photos on portrait A4',
        fix: 'Choose Fit to Image (Native Dimensions) in Page Size so every page tightly hugs the JPEG aspect ratio.',
      },
      {
        mistake: 'Resulting PDF exceeds a strict 5 MB government portal cap',
        fix: 'Many modern phone JPEGs are 4000×3000px; run the output through Compress PDF after saving to shrink embedded photo size.',
      },
    ],
    faqs: [
      {
        question: 'Does converting JPG to PDF recompress my camera photos twice?',
        answer:
          'No for standard RGB baseline JPEGs. PDFQuick embeds the original JPEG DCT payload directly inside the PDF container so clarity is preserved without double lossy encoding.',
      },
      {
        question: 'Why does /jpg-to-pdf reject a .png or .heic file?',
        answer:
          'This page verifies JPEG magic bytes strictly to catch accidental format mismatches early. Use PNG to PDF for screenshots or Images to PDF for mixed JPG, PNG, and WebP sets.',
      },
      {
        question: 'How do I remove white borders around wide JPG photos?',
        answer:
          'Set Page Size to "Fit to Image (Native Dimensions)" and Page Margins to "No Margin (Full Bleed)" so each PDF sheet matches the exact photo dimensions.',
      },
      {
        question: 'Can I make text inside converted JPG receipts searchable later?',
        answer:
          'Yes. Download your generated PDF and open it in OCR PDF to recognize printed text and embed a searchable text layer locally.',
      },
      {
        question: 'Are my JPEG photographs uploaded anywhere when building the PDF?',
        answer:
          'No. Image validation, thumbnail previews, and PDF assembly run strictly inside your browser tab memory and worker thread.',
      },
    ],
    arContent: {
      seoTitle: 'تحويل JPG إلى PDF أونلاين مجاناً – دمج صور JPEG محلياً | PDFQuick',
      seoDescription:
        'حوّل صور JPG وJPEG من الكاميرا أو الماسح الضوئي إلى ملف PDF واحد بمقاس A4 أو US Letter مباشرة داخل متصفحك مجاناً وبدون رفع.',
      seoH1: 'تحويل JPG إلى PDF مجاناً — تجميع صور الكاميرا في ملف PDF',
      directAnswerHeading: 'كيف تحوّل صور JPG إلى ملف PDF متعدد الصفحات دون رفعها؟',
      directAnswer:
        'أضف صور JPG أو JPEG في أداة تحويل JPG إلى PDF، رتّبها بالأسهم، اختر مقاس A4 أو US Letter أو ملائمة حجم الصورة مع الهامش المناسب، ثم اضغط تحويل. تُضمَّن صور JPEG مباشرة في ذاكرة متصفحك دون إرسال أي صورة إلى خوادم خارجية.',
      howToSteps: [
        {
          step: '1',
          title: 'أضف صور JPG أو JPEG',
          description: 'اختر صور الهاتف أو الإيصالات المصورة؛ تتحقق الأداة من ترويسة ملف JPEG محلياً.',
        },
        {
          step: '2',
          title: 'رتّب الصفحات واضبط المقاس',
          description: 'حدّد تسلسل الصور واختر مقاس A4 أو US Letter أو الأبعاد الأصلية والهوامش.',
        },
        {
          step: '3',
          title: 'نزّل ملف PDF الموحد',
          description: 'انقر على تحويل الصور لتجميع تدفقات JPEG في مستند PDF جاهز للتنزيل فوراً.',
        },
      ],
      useCases: [
        {
          region: 'Global',
          title: 'حفظ فواتير وإيصالات السفر في ملف واحد',
          description: 'تجميع صور الإيصالات اليومية الملتقطة بالهاتف في ملف PDF مرتب لمطالبات العمل.',
        },
        {
          region: 'US',
          title: 'مرفقات المصاريف بمقاس US Letter',
          description: 'ملاءمة صور المستندات الأمريكية تلقائياً داخل صفحات 8.5 × 11 إنش.',
        },
        {
          region: 'UK',
          title: 'مستندات إثبات السكن والهوية (A4)',
          description: 'وضع صور الفواتير والبطاقات على ورق A4 منظم قبل إرسالها عبر البريد.',
        },
        {
          region: 'Australia',
          title: 'أرشفة صور الفحص الميداني',
          description: 'دمج صور المعاينة أو التسليم بالتسلسل الزمني في مستند واحد نظيف.',
        },
      ],
      specsSummary: {
        supportedInputs: 'ملف .jpg أو .jpeg واحد أو عدة ملفات متتابعة.',
        sizeAndMemoryLimit:
          'تخضع لحارس الذاكرة الموحد (4×): حتى 150–250 MB على الحاسوب و40–80 MB على الهاتف.',
        privacyGuarantee: 'تجميع كامل داخل ذاكرة التبويب دون رفع أي صورة للخادم.',
      },
      capabilities: {
        canDo: [
          'تضمين صور RGB JPEG القياسية مباشرة كـ DCT stream دون إعادة ضغط تفقد الوضوح',
          'إعادة ترتيب الصور يدوياً وضبط الاتجاه التلقائي (عمودي/أفقي) قبل التصدير',
          'تقديم خيار ملائمة مقاس الصفحة لأبعاد الصورة الأصلية لإزالة الهوامش البيضاء',
        ],
        limitations: [
          'تقبل هذه الصفحة صور JPG/JPEG فقط (استخدم «PNG إلى PDF» أو «الصور إلى PDF» لصيغ PNG وWebP)',
          'الناتج PDF مصوّر ما لم تمرره لاحقاً على أداة استخراج النص OCR PDF',
          'صور HEIC من الآيفون تحتاج تصديرها أولاً بصيغة JPG قبل إضافتها',
        ],
      },
      technicalIntro:
        'تحافظ الأداة على كفاءة بيانات صور الكاميرا JPEG عند تغليفها داخل بنية صفحات PDF:',
      technicalDetails: [
        {
          title: 'تضمين DCT المباشر',
          content:
            'تُحقن صور JPEG المتوافقة في pdf-lib مباشرة ككائن XObject لتفادي تدهور الجودة.',
        },
        {
          title: 'تصحيح اتجاه EXIF',
          content:
            'يحترم المتصفح بيانات التدوير المضمنة في الصورة قبل رسم حدود الصفحة النهائية.',
        },
        {
          title: 'توسيط متناسب دون قص',
          content:
            'تُقاس نسبة العرض إلى الارتفاع بدقة حتى تظهر الصورة كاملة دون اقتطاع حوافها.',
        },
        {
          title: 'تنفيذ معزول وإلغاء فوري',
          content:
            'تعمل خطوات التحويل مع شريط تقدم وإمكانية إيقاف فوري عند معالجة دفعات كبيرة.',
        },
      ],
      troubleshooting: [
        {
          mistake: 'رفع صورة iPhone بصيغة HEIC مباشرة',
          fix: 'حوّل الصورة إلى JPG من إعدادات المشاركة أولاً ثم أضفها هنا.',
        },
        {
          mistake: 'ظهور هوامش بيضاء أعلى وأسفل الصور العريضة',
          fix: 'اختر «ملائمة للصورة (الأبعاد الأصلية)» من قائمة حجم الصفحة و«بدون هوامش».',
        },
        {
          mistake: 'كبر حجم الملف الناتج عن صور كاميرا عالية الميجابكسل',
          fix: 'مرّر الملف الناتج عبر أداة «ضغط PDF» لضبط حجم الصور لتوافق حدود الرفع.',
        },
      ],
      faqs: [
        {
          question: 'هل يعاد ضغط صور JPG مرتين عند تحويلها إلى PDF؟',
          answer:
            'لا لصور RGB JPEG القياسية؛ إذ يُضمّن تدفق JPEG الأصلي مباشرة داخل حاوية PDF للحفاظ على حدة التفاصيل.',
        },
        {
          question: 'لماذا لا تقبل هذه الصفحة ملفات PNG أو HEIC؟',
          answer:
            'تفحص هذه الصفحة صيغة JPG/JPEG تحديداً لاكتشاف الأخطاء مبكراً. لتحويل PNG أو ملفات مختلطة استخدم صفحة «تحويل PNG إلى PDF» أو «الصور إلى PDF».',
        },
        {
          question: 'كيف أزيل الإطار الأبيض حول الصورة داخل صفحة PDF؟',
          answer:
            'اختر حجم الصفحة «ملائمة للصورة (الأبعاد الأصلية)» مع هامش «بدون هوامش» ليطابق مقاس الصفحة أبعاد الصورة تماماً.',
        },
        {
          question: 'هل يصبح النص داخل الإيصالات المصورة قابلاً للبحث؟',
          answer:
            'يكون النص جزءاً من الصورة مبدئياً، ويمكنك تمرير ملف PDF الناتج عبر أداة OCR PDF لإضافة طبقة نص قابلة للبحث محلياً.',
        },
        {
          question: 'هل تغادر صوري الشخصية المتصفح أثناء التحويل؟',
          answer:
            'لا إطلاقاً؛ جميع خطوات القراءة والمعاينة وإنشاء ملف PDF تتم داخل ذاكرة متصفحك فقط.',
        },
      ],
    },
  },

  {
    id: 'png-to-pdf',
    engine: 'images-to-pdf',
    tool: {
      id: 'png-to-pdf',
      name: 'PNG to PDF',
      seoH1: 'PNG to PDF Converter Free – Lossless Screenshots to PDF',
      primaryKeyword: 'png to pdf converter free',
      shortDescription:
        'Convert lossless PNG screenshots, UI mockups, and transparent diagrams into sharp multi-page PDF files locally.',
      tagline:
        'Preserve sharp text edges and clean alpha-flattened backgrounds when converting PNG graphics to PDF.',
      iconName: 'Image',
      path: '/png-to-pdf',
      category: 'convert',
      acceptTypes: 'image/png,.png',
      supportsMultiple: true,
      metaTitle: 'PNG to PDF Converter Free – Lossless PNG to PDF | PDFQuick',
      metaDescription:
        'Convert PNG screenshots and diagrams to PDF online for free in browser RAM. Alpha channels flatten cleanly onto white pages with crisp lossless clarity.',
      schemaType: 'WebApplication',
      keywords: [
        'png to pdf',
        'convert png to pdf free',
        'screenshots to pdf',
        'transparent png to pdf',
        'lossless png to pdf',
      ],
    },
    arMeta: {
      name: 'تحويل PNG إلى PDF',
      shortDescription:
        'حوّل لقطات الشاشة والرسوم البيانية بصيغة PNG إلى ملف PDF حاد التفاصيل محلياً دون تشويش JPEG.',
      tagline:
        'حافظ على دقة النصوص والرسوم ودمج الخلفية الشفافة بسلاسة عند تحويل PNG إلى PDF.',
    },
    toolProps: {
      acceptedFormats: 'image/png,.png',
      defaultOutputName: 'png-to-pdf.pdf',
      defaultSampleFormats: ['image/png', 'image/png'],
      helperTextEn:
        'Drop crisp PNG screenshots, CAD exports, or transparent graphics. Alpha backgrounds composite onto bright white paper before PDF export.',
      helperTextAr:
        'أفلت لقطات شاشة أو رسوماً بيانية بصيغة PNG. تُدمج القنوات الشفافة فوق خلفية ورقية بيضاء مع الحفاظ على حدة التفاصيل.',
      sampleLabelEn: 'Load 2 sample PNG captures',
      sampleLabelAr: 'تحميل صورتي PNG تجريبيتين',
    },
    directAnswerHeading: 'How Do You Convert PNG Screenshots Into a Sharp PDF Without Blur?',
    directAnswer:
      'Add one or multiple .png files in PDFQuick PNG to PDF, pick your page frame (Fit to Image prevents border cropping on wide UI captures; A4/Letter standardizes print output), and click Convert Images to PDF. PNG lossless pixels and alpha channels embed cleanly in browser memory with zero JPEG compression artifacts.',
    howToSteps: [
      {
        step: '1',
        title: 'Drop PNG Files',
        description:
          'Load desktop screenshots, financial tables, or transparent signatures saved as PNG (verified by PNG signature header).',
      },
      {
        step: '2',
        title: 'Choose Page Size & Margin',
        description:
          'Pick Native Image Fit for slide/screen dimensions, or A4 / US Letter for standardized print handouts.',
      },
      {
        step: '3',
        title: 'Generate Lossless PDF',
        description:
          'Compile all PNG frames in order into one crisp PDF inside browser RAM and download immediately.',
      },
    ],
    useCases: [
      {
        region: 'Global',
        title: 'Software UI Screens & Bug Reports',
        description:
          'Package crisp Retina/4K application screenshots into a single navigable PDF review deck without fuzzy text.',
      },
      {
        region: 'US',
        title: 'Spreadsheet Exports & IRS Portal Captures',
        description:
          'Turn screen grabs of accounting dashboards or confirmation receipts onto tidy 8.5 × 11 in US Letter pages.',
      },
      {
        region: 'UK',
        title: 'Architectural Floor Plans & CAD PNGs',
        description:
          'Convert high-contrast line drawings exported from design tools into printable A4 PDF sheets with intact line weights.',
      },
      {
        region: 'Canada',
        title: 'Course Slides & Transparent Diagrams',
        description:
          'Flatten transparent lecture graphics over a crisp white PDF backdrop so dark-mode viewers never invert line labels.',
      },
    ],
    specsSummary: {
      supportedInputs: 'One or more .png images verified via 8-byte PNG signature (89 50 4E 47).',
      sizeAndMemoryLimit:
        'Unified 4× RAM guard (up to 150–250 MB desktop / 40–80 MB mobile) across queued lossless PNGs.',
      privacyGuarantee: 'RGBA canvas compositing and PDF generation stay strictly offline on your device.',
    },
    capabilities: {
      canDo: [
        'Keep razor-sharp edges on UI text, QR codes, barcodes, and thin vector diagrams exported as PNG',
        'Handle transparent PNG backgrounds safely without dark black boxes behind translucent edges',
        'Build multi-page PDF decks mixing portrait mobile captures and widescreen desktop monitors',
      ],
      limitations: [
        'Accepts PNG images only on this route (use JPG to PDF or Images to PDF for JPEG or WebP photos)',
        'Because PNG is lossless, dense full-photo PNGs create larger PDFs than JPEG equivalents',
        'Animated APNG frames flatten only the initial static bitmap image',
      ],
    },
    technicalIntro:
      'PNG screenshots behave differently from camera JPEGs because they rely on lossless deflate compression and optional alpha transparency:',
    technicalDetails: [
      {
        title: 'Lossless Flate Embedding',
        content:
          'PDFQuick avoids converting crisp UI screenshots into lossy JPEG, preventing fuzzy halos around small 10–12px text characters.',
      },
      {
        title: 'Alpha Transparency Compositing',
        content:
          'Semi-transparent PNG pixels and clear backgrounds composite onto opaque paper surfaces so PDF viewers render consistent contrast.',
      },
      {
        title: 'HiDPI / Retina Scaling',
        content:
          'High-pixel-density screenshots scale smoothly into physical PDF points (72 pt/in) while keeping crisp legibility when zoomed.',
      },
      {
        title: 'Mixed Orientation Auto-Fit',
        content:
          'Auto orientation detects wide 16:9 captures versus tall mobile screen grabs per page to avoid cramped miniature scaling.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Transparent logo or signature PNG turning solid black in some older viewers',
        fix: 'PNG to PDF composites onto a clean white surface cleanly, eliminating broken alpha-mask rendering.',
      },
      {
        mistake: 'Screenshots looking tiny inside a portrait A4 sheet',
        fix: 'Keep Page Orientation set to Auto (or choose Fit to Image) so widescreen 1920×1080 captures rotate cleanly to Landscape.',
      },
      {
        mistake: 'Very large 20-screenshot PNG packet producing a heavy 30 MB PDF',
        fix: 'Run the saved PDF through Compress PDF (Balanced mode) afterward if your portal requires smaller attachments.',
      },
    ],
    faqs: [
      {
        question: 'Why convert PNG instead of JPG for screenshots and diagrams?',
        answer:
          'PNG uses lossless compression, so small UI fonts, spreadsheet grids, and thin chart lines stay crisp without the blurry mosquito noise that JPEG adds around text.',
      },
      {
        question: 'How does PDFQuick handle transparent PNG backgrounds?',
        answer:
          'Transparent and semi-transparent areas are composited cleanly onto a white PDF page canvas so diagrams and signatures never render with harsh black blocks.',
      },
      {
        question: 'Can I place tall phone screenshots and wide laptop captures in the same PDF?',
        answer:
          'Yes. Leaving Page Orientation on Auto lets each page automatically switch between portrait and landscape to match that PNG’s aspect ratio.',
      },
      {
        question: 'Why are some PNG-to-PDF files larger than JPG-to-PDF files?',
        answer:
          'Because PNG preserves exact pixel values losslessly, complex gradients or photos take more bytes than JPEG. Use Compress PDF afterward if file size matters more than pixel perfection.',
      },
      {
        question: 'Does uploading PNG screenshots here send my workspace screens to a server?',
        answer:
          'No. Sensitive dashboard captures, confidential tables, and private messages stay inside your browser tab memory and never touch external servers.',
      },
    ],
    arContent: {
      seoTitle: 'تحويل PNG إلى PDF أونلاين مجاناً – لقطات شاشة حادة التفاصيل | PDFQuick',
      seoDescription:
        'حوّل صور ولقطات شاشة PNG الشفافة والرسوم البيانية إلى ملف PDF عالي الوضوح دون فقدان جودة أو تشويش للنصوص مباشرة داخل المتصفح.',
      seoH1: 'تحويل PNG إلى PDF مجاناً — لقطات الشاشة والرسوم بدقة تامة',
      directAnswerHeading: 'كيف تحوّل لقطات شاشة PNG إلى ملف PDF واضح دون ضبابية؟',
      directAnswer:
        'أضف صورة PNG أو أكثر في أداة تحويل PNG إلى PDF، واختر المقاس المناسب (ملائمة الصورة للقطات العريضة أو A4/US Letter للطباعة)، ثم اضغط تحويل. يُدمج التدرج اللوني والشفافية فوق خلفية بيضاء بدقة كاملة داخل ذاكرة المتصفح دون تشويش JPEG.',
      howToSteps: [
        {
          step: '1',
          title: 'أضف ملفات PNG',
          description: 'اختر لقطات الشاشة أو المخططات الهندسية أو الشعارات بصيغة PNG للتحقق منها محلياً.',
        },
        {
          step: '2',
          title: 'حدّد المقاس والاتجاه',
          description: 'اختر «ملائمة للصورة» للأبعاد الأصلية أو A4/Letter مع ترك الاتجاه تلقائياً.',
        },
        {
          step: '3',
          title: 'صدّر ملف PDF نقي',
          description: 'اضغط تحويل لتجميع جميع صفحات PNG بالترتيب وتنزيل ملف PDF فوراً.',
        },
      ],
      useCases: [
        {
          region: 'Global',
          title: 'توثيق شاشات البرمجيات وتقارير الأخطاء',
          description: 'جمع لقطات الواجهات وجداول الأرقام في مستند PDF واحد دون تغبيش النصوص الصغيرة.',
        },
        {
          region: 'US',
          title: 'لقطات التأكيد ولوحات المحاسبة (Letter)',
          description: 'تنظيم إثباتات الدفع ولقطات الشاشات البنكية على ورق US Letter محلياً.',
        },
        {
          region: 'UK',
          title: 'المخططات الهندسية والرسوم المعمارية',
          description: 'الحفاظ على استقامة الخطوط الرفيعة والنصوص المعمارية على مقاس A4.',
        },
        {
          region: 'Canada',
          title: 'الشرائح والرسوم ذات الخلفية الشفافة',
          description: 'تثبيت الخلفية البيضاء أسفل رسوم PNG الشفافة لتظهر بوضوح تام في كل قارئ.',
        },
      ],
      specsSummary: {
        supportedInputs: 'ملفات .png واحدة أو متعددة بتوقيع PNG القياسي.',
        sizeAndMemoryLimit:
          'حارس الذاكرة الموحد (4×): حتى 150–250 MB على الحاسوب و40–80 MB على الجوال.',
        privacyGuarantee: 'تجهيز الألوان والشفافية وتوليد PDF محلياً 100% دون خادم.',
      },
      capabilities: {
        canDo: [
          'الحفاظ على حدة الحروف الصغيرة والرموز الشريطية QR والخطوط البيانية',
          'معالجة القنوات الشفافة (Alpha) نظيفاً فوق خلفية بيضاء دون مربعات سوداء',
          'دعم خلط اللقطات الطولية للهاتف مع اللقطات العرضية للحاسوب تلقائياً',
        ],
        limitations: [
          'مخصصة لملفات PNG فقط على هذا المسار (استخدم JPG إلى PDF أو الصور إلى PDF لبقية الصيغ)',
          'تنتج صيغة PNG ملفات أكبر من JPEG عند استخدامها مع صور فوتوغرافية كثيفة',
          'الصور المتحركة APNG يُحوَّل إطارها الأول الثابت فقط',
        ],
      },
      technicalIntro:
        'تعالج الأداة خصائص PNG عديمة الفقد وقناة الشفافية خصيصاً للقطات الشاشة والرسوم:',
      technicalDetails: [
        {
          title: 'تضمين دقيق بدون تشويش JPEG',
          content:
            'تتجنب الأداة إعادة ترميز لقطات النصوص عبر JPEG، مما يمنع الهالات الضبابية حول الحروف.',
        },
        {
          title: 'تثبيت الشفافية (Alpha Compositing)',
          content:
            'تُدمج الحواف شبه الشفافة بسلاسة على خلفية بيضاء صلبة لتفادي مشاكل القارئات القديمة.',
        },
        {
          title: 'توافق مع شاشات Retina وHiDPI',
          content:
            'تتحول وحدات البكسل عالية الكثافة إلى نقاط PDF بدقة تحافظ على الوضوح عند التكبير.',
        },
        {
          title: 'تبديل تلقائي للاتجاه',
          content:
            'يضبط الاتجاه التلقائي كل صفحة لتناسب عرض الشاشة العريض أو لقطة الجوال الطولية.',
        },
      ],
      troubleshooting: [
        {
          mistake: 'ظهور الشعارات الشفافة بخلفية سوداء في بعض العارضات القديمة',
          fix: 'تقوم الأداة بدمج الشفافية فوق ورق أبيض نظيف تلقائياً لتجنب هذا التشوه.',
        },
        {
          mistake: 'صغر حجم لقطة الشاشة العريضة داخل صفحة A4 عمودية',
          fix: 'أبقِ اتجاه الصفحة على «تلقائي» أو اختر «ملائمة للصورة» لاستغلال العرض الكامل.',
        },
        {
          mistake: 'زيادة حجم PDF الناتج عن عشرات لقطات PNG الكبيرة',
          fix: 'استخدم أداة «ضغط PDF» بعد التحويل لتقليص الصور المضمنة إذا طلبت البوابة حجماً أصغر.',
        },
      ],
      faqs: [
        {
          question: 'لماذا أختار PNG إلى PDF بدل JPG للقطات الشاشة؟',
          answer:
            'لأن PNG صيغة غير فاقدة للجودة، فتحافظ على حدة الخطوط الصغيرة والجداول والرسوم الهندسية دون الهالات الضبابية التي يضيفها ضغط JPEG.',
        },
        {
          question: 'كيف تتعامل الأداة مع الخلفيات الشفافة في صور PNG؟',
          answer:
            'تُدمج الأجزاء الشفافة بسلاسة فوق خلفية ورقية بيضاء بحيث لا تظهر الشعارات أو التوقيعات بخلفية سوداء غير مرغوبة.',
        },
        {
          question: 'هل يمكنني دمج لقطات جوال طولية مع لقطات حاسوب عرضية في نفس الملف؟',
          answer:
            'نعم. عند إبقاء الاتجاه على «تلقائي»، تتكيف كل صفحة تلقائياً بين العمودي والأفقي حسب نسبة أبعاد صورتها.',
        },
        {
          question: 'لماذا قد يكون حجم PDF الناتج من PNG أكبر من JPG؟',
          answer:
            'لأن PNG يحتفظ ببيانات البكسل كاملة دون ضغط فقدي؛ وإذا رغبت في تصغيره لاحقاً يمكنك تمريره على أداة ضغط PDF.',
        },
        {
          question: 'هل يتم رفع لقطات شاشتي الخاصة لأي خادم أثناء التحويل؟',
          answer:
            'لا مطلقاً؛ تتم معالجة الصور وتكوين ملف PDF داخل ذاكرة متصفحك المحلي بالكامل.',
        },
      ],
    },
  },

  {
    id: 'image-to-pdf',
    engine: 'images-to-pdf',
    tool: {
      id: 'image-to-pdf',
      name: 'Image to PDF',
      seoH1: 'Image to PDF Converter Free – Turn Any Photo Into a PDF Sheet',
      primaryKeyword: 'image to pdf converter',
      shortDescription:
        'Turn any single JPG, PNG, or WebP picture—such as an ID scan, contract photo, or whiteboard note—into a clean PDF page.',
      tagline:
        'Convert an individual picture or scanned photo set into a clean A4, US Letter, or full-bleed PDF.',
      iconName: 'Image',
      path: '/image-to-pdf',
      category: 'convert',
      acceptTypes: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
      supportsMultiple: true,
      metaTitle: 'Image to PDF Converter Free – Photo to PDF Online | PDFQuick',
      metaDescription:
        'Convert an image to PDF online free inside browser RAM. Supports JPG, PNG, and WebP photos with A4, US Letter, or exact Fit-to-Image framing and zero uploads.',
      schemaType: 'WebApplication',
      keywords: [
        'image to pdf',
        'convert image to pdf',
        'photo to pdf converter',
        'picture to pdf free',
        'webp to pdf',
      ],
    },
    arMeta: {
      name: 'تحويل صورة إلى PDF',
      shortDescription:
        'حوّل أي صورة JPG أو PNG أو WebP—مثل صورة هوية أو مستند أو سبورة—إلى صفحة PDF نظيفة بمقاس مخصص.',
      tagline:
        'تحويل فوري لصورة واحدة أو مجموعة صور إلى ملف PDF بمقاس A4 أو Letter أو الأبعاد الأصلية محلياً.',
    },
    toolProps: {
      acceptedFormats: 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp',
      defaultOutputName: 'image-to-pdf.pdf',
      defaultSampleFormats: ['image/jpeg', 'image/png'],
      helperTextEn:
        'Upload one photo (ID card, WebP image, signed sheet) or multiple images. Pick standard A4/US Letter framing or Native Image Fit and download locally.',
      helperTextAr:
        'ارفع صورة واحدة (بطاقة هوية، WebP، صفحة موقعة) أو عدة صور، واختر التأطير بمقاس A4/US Letter أو الملائمة الأصلية.',
      sampleLabelEn: 'Load sample JPG + PNG photos',
      sampleLabelAr: 'تحميل صورتين تجريبيتين (JPG + PNG)',
    },
    directAnswerHeading: 'How Can I Convert One Photo or Image File to PDF Quickly?',
    directAnswer:
      'Open PDFQuick Image to PDF, choose your JPG, PNG, or WebP image file (or add several frames if needed), select A4, US Letter, or Fit to Image framing, and click Convert Images to PDF. Browser scripts assemble your picture directly into a valid PDF inside device RAM without server uploads.',
    howToSteps: [
      {
        step: '1',
        title: 'Choose Your Picture',
        description:
          'Drop a JPG, PNG, or WebP image—whether a single ID photo, passport sheet, or modern WebP download.',
      },
      {
        step: '2',
        title: 'Pick Sheet Frame or Exact Fit',
        description:
          'Keep standardized US Letter or A4 framing for office printing, or choose Fit to Image to wrap the photo borderless.',
      },
      {
        step: '3',
        title: 'Download Single-File PDF',
        description:
          'Save your portable .pdf document with preserved resolution ready for email or official upload portals.',
      },
    ],
    useCases: [
      {
        region: 'Global',
        title: 'ID Card, Passport & Signed Note Uploads',
        description:
          'Many verification portals reject WebP or raw camera pictures and ask strictly for PDF—turn one photo into a valid PDF in seconds.',
      },
      {
        region: 'US',
        title: 'WebP Product Specs & Invoices to Letter',
        description:
          'Convert modern browser-saved WebP images cleanly into a universally readable US Letter PDF attachment.',
      },
      {
        region: 'UK',
        title: 'Whiteboard & Hand-Written Draft Captures',
        description:
          'Frame classroom or office whiteboard photos cleanly onto A4 portrait or landscape sheets with tidy margins.',
      },
      {
        region: 'Australia',
        title: 'Permit Cards & Certificate Scans',
        description:
          'Wrap high-resolution license or certificate photos cleanly inside Fit-to-Image PDF pages without cropping seal stamps.',
      },
    ],
    specsSummary: {
      supportedInputs: 'JPG, JPEG, PNG, and WebP images (single image or ordered queue).',
      sizeAndMemoryLimit:
        'Checks file magic bytes and unified 4× device RAM limits (up to 150–250 MB desktop / 40–80 MB mobile).',
      privacyGuarantee: 'Personal ID photos and documents stay solely in local browser RAM.',
    },
    capabilities: {
      canDo: [
        'Accept WebP pictures alongside standard JPG and PNG photos in a single click',
        'Frame single photos onto formal A4 or US Letter paper with small or large printable margins',
        'Rename output filenames clearly before saving directly to your downloads folder',
      ],
      limitations: [
        'Does not crop skewed photo perspective or boost dark lighting (crop before dropping if needed)',
        'Produces a visual image page inside PDF rather than editable word-processor text',
        'Unsupported RAW/HEIC/TIFF camera files need to be exported as JPG, PNG, or WebP first',
      ],
    },
    technicalIntro:
      'Universal Image-to-PDF conversion bridges modern web image codecs like WebP with strict PDF 1.7 document viewers:',
    technicalDetails: [
      {
        title: 'WebP Decoding Bridge',
        content:
          'PDF viewers natively lack WebP decoders, so PDFQuick safely renders WebP pixels via Canvas before embedding PDF-compliant streams.',
      },
      {
        title: 'Precision Pt Bounding Boxes',
        content:
          'Coordinates compute in standard PDF points (1/72 inch) so images stay centered within A4 (595×842 pt) or Letter (612×792 pt) frames.',
      },
      {
        title: 'Read-Only Local Inspection',
        content:
          'Image bytes inspect via Uint8Array header slices inside browser memory so your original photo file stays untouched.',
      },
      {
        title: 'Zero Watermark Output',
        content:
          'Clean single-page or multi-page PDF documents contain zero branding banners, footers, or compression upsells.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Uploading a modern WebP image that government forms refuse to accept',
        fix: 'Drop the WebP file here—PDFQuick decodes WebP locally and writes standard PDF streams accepted by all readers.',
      },
      {
        mistake: 'Passport or license stamp touching the edge of the page when printed',
        fix: 'Keep Page Margins set to Small (0.25 in) or Large (0.50 in) so printers do not clip outer edges.',
      },
      {
        mistake: 'Image downloaded as PNG/JPG looking rotated sideways',
        fix: 'Convert to PDF and open Rotate PDF immediately if the camera omitted an EXIF orientation flag.',
      },
    ],
    faqs: [
      {
        question: 'What is the difference between Image to PDF and Images to PDF?',
        answer:
          'Both run on the same privacy-first local engine supporting JPG, PNG, and WebP. Image to PDF focuses on quickly wrapping a single ID photo, WebP graphic, or picture onto a clean PDF sheet (with multi-photo support when needed).',
      },
      {
        question: 'Can I convert a .webp picture into a standard PDF here?',
        answer:
          'Yes. Because standard PDF readers cannot embed raw WebP streams, PDFQuick decodes WebP cleanly in browser canvas memory and writes a universally compatible PDF.',
      },
      {
        question: 'Should I choose A4, US Letter, or Fit to Image for a photo?',
        answer:
          'Choose A4 or US Letter if someone will print the PDF on office paper. Choose Fit to Image if you want an exact borderless digital page matching the photo shape.',
      },
      {
        question: 'Can I rename the exported PDF before saving it?',
        answer:
          'Yes. Use the Output File Name input box above the Convert button to customize the downloaded filename cleanly.',
      },
      {
        question: 'Is it safe to convert ID cards or passport photos here?',
        answer:
          'Yes. Photos never leave your computer or phone; processing occurs completely in volatile browser tab memory without cloud copies.',
      },
    ],
    arContent: {
      seoTitle: 'تحويل صورة إلى PDF أونلاين مجاناً – JPG وPNG وWebP | PDFQuick',
      seoDescription:
        'حوّل أي صورة (هوية، فاتورة، WebP، JPG، PNG) إلى ملف PDF نظيف بمقاس A4 أو US Letter أو ملائمة تلقائية مجاناً داخل المتصفح دون رفع.',
      seoH1: 'تحويل صورة إلى PDF مجاناً — تحويل فوري لأي صورة إلى مستند PDF',
      directAnswerHeading: 'كيف تحوّل صورة واحدة إلى ملف PDF بسرعة وبخصوصية؟',
      directAnswer:
        'اختر صورتك (JPG أو PNG أو WebP) في أداة تحويل صورة إلى PDF، حدد التغليف بمقاس A4 أو US Letter أو الأبعاد الأصلية للصورة، واكتب اسم الملف المطلوب ثم اضغط تحويل. تُنشأ صفحة PDF نظيفة في ذاكرة جهازك دون رفع الصورة.',
      howToSteps: [
        {
          step: '1',
          title: 'اختر الصورة من جهازك',
          description: 'أضف صورة هوية أو ورقة موقعة أو صورة WebP محملة من الويب.',
        },
        {
          step: '2',
          title: 'حدّد إطار الصفحة',
          description: 'اختر ورق A4 أو US Letter للطباعة الرسمية، أو «ملائمة للصورة» لإطار رقمي بلا حواف.',
        },
        {
          step: '3',
          title: 'احفظ ملف PDF فوراً',
          description: 'نزّل ملف PDF قياسي ومتوافق مع جميع البوابات الرسمية وقارئات المستندات.',
        },
      ],
      useCases: [
        {
          region: 'Global',
          title: 'تحويل صور الهوية والجواز لبوابات التقديم',
          description: 'تطلب أغلب المنصات ملف PDF بدلاً من صور الهاتف؛ حوّل صورة الهوية فوراً دون إرسالها لخوادم خارجية.',
        },
        {
          region: 'US',
          title: 'تحويل صور WebP إلى ورق US Letter',
          description: 'تحويل صور الويب الحديثة بصيغة WebP إلى مستند PDF مقروء على كل الأجهزة.',
        },
        {
          region: 'UK',
          title: 'توثيق الملاحظات المكتوبة والسبورات (A4)',
          description: 'تأطير صور المحاضرات والملاحظات على صفحات A4 مرتبة مع هوامش طباعة.',
        },
        {
          region: 'Canada',
          title: 'تجميع الشهادات والرخص المصورة',
          description: 'تغليف صور الشهادات بدقة تامة دون قص الأختام أو التواقيع عند الحواف.',
        },
      ],
      specsSummary: {
        supportedInputs: 'صور JPG وJPEG وPNG وWebP (صورة واحدة أو عدة صور).',
        sizeAndMemoryLimit:
          'يتحقق من البصمة الثنائية للصورة ويطبق حارس الذاكرة الموحد (4×) لحماية تبويب المتصفح.',
        privacyGuarantee: 'تبقى صور الهويات والمستندات الخاصة حصراً في ذاكرة متصفحك المؤقتة.',
      },
      capabilities: {
        canDo: [
          'دعم فك ترميز صور WebP الحديثة وتحويلها لصيغة PDF متوافقة عالمياً',
          'إتاحة خيار تغيير اسم ملف PDF الناتج مباشرة قبل التحويل',
          'توسيط تلقائي يحافظ على نسبة الطول إلى العرض دون مط الصورة',
        ],
        limitations: [
          'لا تقوم بقص خلفية الغرفة أو تعديل ميلان التصوير (قص الصورة قبل الرفع إذا لزم)',
          'لا تجعل النص المكتوب قابلاً للتحديد تلقائياً دون تمرير الملف على OCR PDF',
          'لا تدعم صور الكاميرات الخام RAW أو HEIC مباشرة قبل تحويلها لصيغة ويب قياسية',
        ],
      },
      technicalIntro:
        'تترجم الأداة صيغ الصور الحديثة مثل WebP إلى تدفقات متوافقة مع معيار PDF 1.7:',
      technicalDetails: [
        {
          title: 'توافق كامل مع صور WebP',
          content:
            'تُصيّر صور WebP عبر Canvas محلياً لأن قارئات PDF التقليدية لا تدعم تدفق WebP الخام.',
        },
        {
          title: 'قياس دقيق بنقاط PDF',
          content:
            'تُحسب الهوامش بوحدة 1/72 إنش لضمان توسيط سليم على صفحات A4 وUS Letter.',
        },
        {
          title: 'قراءة آمنة بلا تعديل الأصل',
          content:
            'تُقرأ بيانات الصورة بوضع القراءة فقط دون لمس ملفك الأصلي على الجهاز.',
        },
        {
          title: 'خلو تام من العلامات المائية',
          content:
            'تخرج جميع المستندات نظيفة وخالية من أي شعارات إضافية أو ترويسات موقع.',
        },
      ],
      troubleshooting: [
        {
          mistake: 'رفض البوابة الإلكترونية لملف صورة WebP محفوظ من المتصفح',
          fix: 'حوّله هنا إلى PDF قياسي يفتح بسلاسة في كل المواقع وبرامج القراءة.',
        },
        {
          mistake: 'اقتراب أطراف الصورة من حدود الورقة عند الطباعة',
          fix: 'أبقِ خيار الهوامش على «هامش صغير» أو «هامش كبير» لتأمين مساحة آمنة للطابعة.',
        },
        {
          mistake: 'ظهور الصورة مائلة بزاوية 90 درجة بعد التحويل',
          fix: 'افتح الملف الناتج في أداة «تدوير PDF» لتعديله فوراً وحفظ الاتجاه الصحيح.',
        },
      ],
      faqs: [
        {
          question: 'ما الفرق بين صفحة «تحويل صورة إلى PDF» وصفحة «الصور إلى PDF»؟',
          answer:
            'كلتاهما تعملان على نفس المحرك المحلي وتدعمان JPG وPNG وWebP؛ وتُركز هذه الصفحة على تحويل صورة منفردة (كهوية أو WebP) بسرعة في صفحة PDF متوافقة، مع دعم إضافة أكثر من صورة عند الحاجة.',
        },
        {
          question: 'هل أستطيع تحويل صورة WebP إلى PDF؟',
          answer:
            'نعم. تفك الأداة ترميز WebP داخل المتصفح وتُدرجه في ملف PDF قياسي تفتحه جميع البرامج والمواقع.',
        },
        {
          question: 'أيهما أفضل لصورة البطاقة: A4 أم ملائمة للصورة؟',
          answer:
            'اختر A4 أو US Letter إذا كنت ستطبع الملف على ورق مكتبي، واختر «ملائمة للصورة» للعرض الرقمي بدون حواف بيضاء.',
        },
        {
          question: 'هل يمكنني تغيير اسم ملف PDF الناتج قبل تنزيله؟',
          answer:
            'نعم، يمكنك تعديل حقل «اسم الملف الناتج» أعلى زر التحويل لحفظه بالاسم الذي تفضله.',
        },
        {
          question: 'هل تحويل صور البطاقات والهويات هنا آمن؟',
          answer:
            'نعم تماماً. لا تُرسل أي صورة عبر الإنترنت بل تُعالج بالكامل داخل ذاكرة متصفحك المؤقتة.',
        },
      ],
    },
  },

  {
    id: 'pdf-to-jpg',
    engine: 'pdf-to-images',
    tool: {
      id: 'pdf-to-jpg',
      name: 'PDF to JPG',
      seoH1: 'PDF to JPG Converter Free – Export PDF Pages as Compact JPEGs',
      primaryKeyword: 'pdf to jpg converter free',
      shortDescription:
        'Convert single or multi-page PDF documents into compact high-clarity JPG images at 1.5×–3.0× scale locally.',
      tagline:
        'Render PDF pages as lightweight JPEG images for slides, email previews, and image-only portals.',
      iconName: 'FileImage',
      path: '/pdf-to-jpg',
      category: 'convert',
      acceptTypes: 'application/pdf,.pdf',
      supportsMultiple: true,
      metaTitle: 'PDF to JPG Converter Free – Save PDF Pages as JPEG | PDFQuick',
      metaDescription:
        'Convert PDF pages to compact JPG images online for free in your browser. Pick 1.5x–3.0x scale, extract custom page ranges, or batch export ZIPs locally.',
      schemaType: 'WebApplication',
      keywords: [
        'pdf to jpg',
        'convert pdf to jpg free',
        'pdf to jpeg online',
        'save pdf page as jpg',
        'pdf pages to jpg zip',
      ],
    },
    arMeta: {
      name: 'تحويل PDF إلى JPG',
      shortDescription:
        'حوّل صفحات PDF إلى صور JPG خفيفة الحجم وعالية الوضوح (1.5× إلى 3.0×) وحمّلها مفردة أو في ZIP محلياً.',
      tagline:
        'تصدير صفحات PDF إلى صور JPEG مدمجة الحجم ومناسبة للمشاركة والمنصات داخل متصفحك.',
    },
    toolProps: {
      defaultFormat: 'image/jpeg',
      defaultScale: 1.5,
      helperTextEn:
        'JPEG export is pre-selected for lightweight file sizes. Drop 1 or more PDFs, choose resolution (1.5×–3.0×) or specific page ranges, and export JPEGs locally.',
      helperTextAr:
        'صيغة JPG/JPEG مضبوطة مسبقاً لحجم أصغر وسرعة مشاركة. أضف ملف PDF أو أكثر واختر الدقة أو نطاق الصفحات للتنزيل محلياً.',
      sampleLabelEn: 'Load 2 sample PDFs for JPG export',
      sampleLabelAr: 'تحميل ملفي PDF تجريبيين للتصدير إلى JPG',
    },
    directAnswerHeading: 'How Do You Convert PDF Pages to JPG Images Without Uploads?',
    directAnswer:
      'Open PDFQuick PDF to JPG (pre-configured for compact JPEG output), drop your unlocked PDFs, choose 1.5×, 2.0×, or 3.0× scale and All Pages or a Specific Range, and start conversion. PDF.js renders pages inside a browser worker onto off-screen canvases and packages individual JPGs plus a ZIP archive offline.',
    howToSteps: [
      {
        step: '1',
        title: 'Load One or More PDFs',
        description:
          'Select any unencrypted PDF document (or queue several files for sequential batch conversion).',
      },
      {
        step: '2',
        title: 'Confirm JPG Scale & Range',
        description:
          'Keep JPEG selected for smaller file size, choose 1.5× standard or 2.0×–3.0× detail, and target all pages or e.g. 1-3.',
      },
      {
        step: '3',
        title: 'Download Individual JPGs or ZIP',
        description:
          'Save specific page JPG files directly from the preview grid or download every rendered page inside one ZIP archive.',
      },
    ],
    useCases: [
      {
        region: 'Global',
        title: 'Social Posts, CMS Thumbnails & Portfolio Previews',
        description:
          'Turn brochure covers or research paper snippets into compact .jpg images ready for websites and slide decks.',
      },
      {
        region: 'US',
        title: 'Online Portal Forms Requiring JPG Attachments',
        description:
          'Quickly convert a multi-page receipt or permit PDF into lightweight JPEG pictures when portals forbid PDF uploads.',
      },
      {
        region: 'UK',
        title: 'Compact Email Attachments on Mobile Connections',
        description:
          'Generate 1.5× JPEG page snapshots that load fast on mobile devices at roughly a third the weight of lossless PNG exports.',
      },
      {
        region: 'Canada',
        title: 'Sequential Multi-PDF Archive Conversion',
        description:
          'Process multiple PDF brochures in one queue and download per-document folders of numbered .jpg files in one ZIP.',
      },
    ],
    specsSummary: {
      supportedInputs: 'Single or sequential batch of unencrypted .pdf files.',
      sizeAndMemoryLimit:
        'Unified 4× browser RAM cap (up to 150–250 MB desktop / 40–80 MB mobile); canvas memory clears after each page.',
      privacyGuarantee: 'Zero remote rendering—PDF.js Web Worker runs completely on your device.',
    },
    capabilities: {
      canDo: [
        'Pre-selected JPEG output at crisp 90% quality balances compact KB size and clean visual clarity',
        'Export individual .jpg files or one-click multi-page Deflate ZIP archives',
        'Target specific page subsets (for example "1, 4-6") without rendering unneeded pages',
      ],
      limitations: [
        'Renders visible pages via Canvas rather than extracting raw uncropped embedded camera assets',
        'JPEG uses lossy compression—switch to PDF to PNG if crisp tiny serif text edges matter more than file size',
        'Encrypted PDFs require Unlock PDF decryption locally before rendering',
      ],
    },
    technicalIntro:
      'PDF-to-JPG rasterization paints PDF graphics instructions onto white opaque canvas surfaces before JPEG encoding:',
    technicalDetails: [
      {
        title: 'Opaque Paper Backdrop',
        content:
          'Because JPEG lacks an alpha channel, canvas frames pre-fill pure white (#FFFFFF) before painting PDF glyphs so dark ink stays legible.',
      },
      {
        title: 'Resolution vs File Size Control',
        content:
          '1.5× (~110 DPI) yields fast compact sharing JPEGs, while 2.0× (~150 DPI) and 3.0× (~220 DPI) sharpen small body copy.',
      },
      {
        title: 'Immediate Canvas Disposal',
        content:
          'Each rendered page canvas resets width/height to zero right after toBlob() completes, keeping multi-page RAM overhead flat.',
      },
      {
        title: 'Numbered Page Filenames',
        content:
          'Exports follow clean page-padded names (page-01.jpg, page-02.jpg) so photo galleries keep strict document order.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Seeing slight blur around dense spreadsheet figures in JPG output',
        fix: 'Increase Resolution & Scale to 2.0× or 3.0×, or switch to PDF to PNG for lossless spreadsheet lines.',
      },
      {
        mistake: 'Trying to convert a 150-page book at 3.0× Ultra Crisp on mobile RAM',
        fix: 'Change Pages to Render to Specific Page Range (e.g. "1-15, 16-30") so mobile browser memory stays comfortable.',
      },
      {
        mistake: 'Waiting for 10 individual file-save prompts in Chrome/Safari',
        fix: 'Click Download All as ZIP at the top of the results card to save all JPGs cleanly inside one archive.',
      },
    ],
    faqs: [
      {
        question: 'What JPEG quality and resolution scale should I choose?',
        answer:
          'PDFQuick encodes JPEGs at 90% quality by default. Use 1.5× (~110 DPI) for lightweight web sharing and previews, or 2.0×–3.0× when small text must remain sharp.',
      },
      {
        question: 'Can I convert only the first page of a PDF to a JPG cover image?',
        answer:
          'Yes. Switch "Pages to Render" to "Specific Page Range", enter "1", and export a clean JPEG snapshot of the cover alone.',
      },
      {
        question: 'Why does PDF to JPG make pages look white instead of transparent?',
        answer:
          'JPEG does not support transparency; PDFQuick paints an opaque white paper backdrop beneath PDF content so black text never turns dark on gray.',
      },
      {
        question: 'How does PDF to JPG compare with PDF to PNG?',
        answer:
          'JPG files are significantly smaller and ideal for photos, slides, and email attachments, while PNG is lossless and sharper for dense text tables or thin CAD lines.',
      },
      {
        question: 'Do my confidential PDF pages upload to an image server during conversion?',
        answer:
          'No. Every page renders inside an isolated browser Web Worker and HTML5 canvas—no file or output JPG ever leaves your device.',
      },
    ],
    arContent: {
      seoTitle: 'تحويل PDF إلى JPG أونلاين مجاناً – صور JPEG خفيفة وعالية الوضوح | PDFQuick',
      seoDescription:
        'حوّل صفحات ملف PDF إلى صور JPG مضغوطة الحجم ومرتفعة الوضوح محلياً داخل متصفحك مجاناً مع خيار تصدير نطاق صفحات محدد أو أرشيف ZIP.',
      seoH1: 'تحويل PDF إلى JPG مجاناً — حفظ صفحات PDF كصور JPEG مدمجة',
      directAnswerHeading: 'كيف تحوّل صفحات PDF إلى صور JPG محلياً دون رفع المستند؟',
      directAnswer:
        'افتح أداة تحويل PDF إلى JPG المضبوطة مسبقاً على صيغة JPEG، أضف ملف PDF أو أكثر، اختر مقياس الدقة (1.5× إلى 3.0×) وجميع الصفحات أو نطاقاً محدداً، ثم ابدأ التحويل لتنزيل الصور منفردة أو داخل ملف ZIP مباشر من متصفحك.',
      howToSteps: [
        {
          step: '1',
          title: 'أضف ملف PDF أو دفعة ملفات',
          description: 'اختر ملفات PDF غير مشفرة من حاسوبك أو جوالك للمعالجة المتتالية.',
        },
        {
          step: '2',
          title: 'اضبط الدقة ونطاق الصفحات',
          description: 'تظهر صيغة JPEG مختارة تلقائياً؛ اختر دقة 1.5× للسرعة أو 2.0×–3.0× للتفاصيل.',
        },
        {
          step: '3',
          title: 'نزّل صور JPG أو أرشيف ZIP',
          description: 'احفظ أي صفحة منفردة من المعاينة أو نزّل جميع الصور مرتبة في ملف ZIP.',
        },
      ],
      useCases: [
        {
          region: 'Global',
          title: 'مشاركة الشرائح وأغلفة الكتيبات على الويب',
          description: 'استخراج صفحات العرض التقديمي كصور JPG خفيفة سريعة التحميل في المواقع.',
        },
        {
          region: 'US',
          title: 'مرفقات المنصات التي تقبل JPG فقط',
          description: 'تحويل الإيصالات والتراخيص المحفوظة بصيغة PDF إلى صور JPEG متوافقة خلال ثوانٍ.',
        },
        {
          region: 'UK',
          title: 'مرفقات البريد الإلكتروني من الجوال',
          description: 'الحصول على صور خفيفة بدقة 1.5× مناسبة للإرسال السريع عبر شبكات الهاتف.',
        },
        {
          region: 'Canada',
          title: 'تحويل دفعات كتيبات في أرشيف منظم',
          description: 'معالجة عدة ملفات PDF بالتتابع والحصول على مجلدات JPG مرقمة داخل ZIP.',
        },
      ],
      specsSummary: {
        supportedInputs: 'ملف PDF واحد أو عدة ملفات غير مشفرة.',
        sizeAndMemoryLimit:
          'حارس الذاكرة الموحد (4×): حتى 150–250 MB للحاسوب و40–80 MB للجوال مع تحرير الذاكرة بعد كل صفحة.',
        privacyGuarantee: 'يتم تصيير الصفحات داخل Web Worker محلياً دون إرسال أي ملف.',
      },
      capabilities: {
        canDo: [
          'إعداد مسبق لصيغة JPEG بجودة 90% يوازن بين صغر الحجم والوضوح الجيد',
          'إمكانية استخراج صفحات محددة فقط مثل «1» أو «2-5» دون معالجة كامل المستند',
          'تنزيل كل صورة منفردة أو أرشيف ZIP شامل بضغطة واحدة',
        ],
        limitations: [
          'يصيّر مظهر الصفحة الكاملة إلى صورة بدلاً من استخراج الصور الخام المنفصلة داخل الكود',
          'ضغط JPEG فقدي بطبيعته؛ استخدم «PDF إلى PNG» عند الرغبة في حدة قصوى للنصوص الدقيقة',
          'الملفات المشفرة بكلمة مرور يجب فتحها أولاً في أداة «فتح قفل PDF»',
        ],
      },
      technicalIntro:
        'تُصيّر الصفحات المتجهة على لوحة Canvas بخلفية ورقية صلبة قبل ترميز صور JPEG:',
      technicalDetails: [
        {
          title: 'خلفية ورقية بيضاء قياسية',
          content:
            'تُملأ اللوحة باللون الأبيض الخالص قبل الرسم لأن صيغة JPEG لا تدعم الشفافية.',
        },
        {
          title: 'تحكم بمقياس التكبير والدقة',
          content:
            'يوفر مقياس 1.5× (~110 DPI) صوراً خفيفة، بينما يرفع 2.0× و3.0× وضوح النصوص الدقيقة.',
        },
        {
          title: 'تفريغ فوري لذاكرة الرسم',
          content:
            'تُصفّر أبعاد الـ Canvas بعد حفظ كل صفحة حتى لا تتراكم بيانات البكسل في الذاكرة.',
        },
        {
          title: 'تسمية مرقمة مرتبة',
          content:
            'تحفظ الصفحات بترقيم متسلسل منسق (مثل page-01.jpg) لتبقى مرتبة في معرض الصور.',
        },
      ],
      troubleshooting: [
        {
          mistake: 'ظهور تغبيش بسيط حول الأرقام الصغيرة في الجداول',
          fix: 'ارفع مقياس الدقة إلى 2.0× أو 3.0× أو اختر «تحويل PDF إلى PNG» للحدة المطلقة.',
        },
        {
          mistake: 'بطء أو امتلاء ذاكرة الجوال عند تحويل مستند من 100+ صفحة بدقة 3.0×',
          fix: 'استخدم خيار «نطاق صفحات محدد» وقسّم الاستخراج على دفعات من 15–20 صفحة.',
        },
        {
          mistake: 'تجنب نوافذ الحفظ المتكررة لملفات كثيرة',
          fix: 'اضغط على زر «تنزيل الكل بصيغة ZIP» لحفظ جميع صور JPG في ملف واحد نظيف.',
        },
      ],
      faqs: [
        {
          question: 'ما جودة الضغط والدقة المناسبة عند تحويل PDF إلى JPG؟',
          answer:
            'تضبط الأداة جودة JPEG على 90% افتراضياً؛ يكفي مقياس 1.5× للعرض السريع على الويب والبريد، بينما يناسب 2.0× أو 3.0× الصفحات المليئة بالنصوص الصغيرة.',
        },
        {
          question: 'هل أستطيع تحويل الصفحة الأولى فقط إلى صورة JPG؟',
          answer:
            'نعم، اختر «نطاق صفحات محدد» واكتب «1» ليتم تصيير وتنزيل غلاف الملف فقط.',
        },
        {
          question: 'لماذا تظهر الخلفية بيضاء في صور JPG الناتجة؟',
          answer:
            'صيغة JPG لا تدعم الخلفية الشفافة، لذلك تضع الأداة خلفية ورقية بيضاء نظيفة تحت محتوى الصفحة لضمان وضوح القراءة.',
        },
        {
          question: 'ما الفرق بين تحويل PDF إلى JPG وPDF إلى PNG؟',
          answer:
            'صور JPG أصغر حجماً ومناسبة للمستندات المصورة والمشاركة السريعة، بينما PNG عديمة الفقد وأدق للنصوص الدقيقة والجداول.',
        },
        {
          question: 'هل تُرسل مستنداتي السرية إلى خادم خارجي أثناء التحويل؟',
          answer:
            'لا نهائياً؛ تتم معالجة ملف PDF وتصيير الصور بالكامل في ذاكرة متصفحك المحلية.',
        },
      ],
    },
  },

  {
    id: 'pdf-to-png',
    engine: 'pdf-to-images',
    tool: {
      id: 'pdf-to-png',
      name: 'PDF to PNG',
      seoH1: 'PDF to PNG Converter Free – Lossless High-DPI PDF Extraction',
      primaryKeyword: 'pdf to png converter free',
      shortDescription:
        'Render PDF pages as crisp, lossless PNG images preserving sharp typography, tables, and vector diagrams locally.',
      tagline:
        'Export pixel-sharp PNG graphics from PDF documents without JPEG blur—processed 100% in browser RAM.',
      iconName: 'FileImage',
      path: '/pdf-to-png',
      category: 'convert',
      acceptTypes: 'application/pdf,.pdf',
      supportsMultiple: true,
      metaTitle: 'PDF to PNG Converter Free – Lossless High-DPI PNG | PDFQuick',
      metaDescription:
        'Convert PDF pages to sharp, lossless PNG images locally inside your browser for free. Zero JPEG compression blur on text, charts, and floor plans.',
      schemaType: 'WebApplication',
      keywords: [
        'pdf to png',
        'convert pdf to png free',
        'lossless pdf to png',
        'pdf pages to high dpi png',
        'extract crisp png from pdf',
      ],
    },
    arMeta: {
      name: 'تحويل PDF إلى PNG',
      shortDescription:
        'حوّل صفحات PDF إلى صور PNG عديمة الفقد تحافظ على حدة الخطوط والجداول والمخططات محلياً داخل المتصفح.',
      tagline:
        'استخراج صور PNG نقية وفائقة الدقة من ملفات PDF دون أي تشويش JPEG محلياً.',
    },
    toolProps: {
      defaultFormat: 'image/png',
      defaultScale: 2.0,
      helperTextEn:
        'Lossless PNG & High Quality (2.0×) are pre-selected for sharp typography, CAD lines, and spreadsheets. Drop 1 or more PDFs to render locally.',
      helperTextAr:
        'صيغة PNG عديمة الفقد ومقياس الدقة العالية 2.0× مضبوطان مسبقاً لحفظ حدة النصوص والمخططات. أفلت ملفاً أو أكثر للتحويل محلياً.',
      sampleLabelEn: 'Load 2 sample PDFs for crisp PNG export',
      sampleLabelAr: 'تحميل ملفي PDF تجريبيين للتصدير إلى PNG',
    },
    directAnswerHeading: 'How Do You Extract Lossless High-DPI PNG Images From a PDF?',
    directAnswer:
      'Open PDFQuick PDF to PNG (pre-configured for lossless PNG output at 2.0× ~150 DPI scale), drop your unlocked PDF files, optionally bump scale to 3.0× (~220 DPI) or target a page range, and download crisp PNGs individually or in one ZIP. PDF.js renders everything locally inside browser RAM with zero JPEG compression loss.',
    howToSteps: [
      {
        step: '1',
        title: 'Drop Unlocked PDF Files',
        description:
          'Load contracts, floor plans, financial tables, or multi-page handouts directly inside your browser.',
      },
      {
        step: '2',
        title: 'Adjust DPI Scale (1.5×–3.0×)',
        description:
          'PNG lossless encoding and 2.0× High Quality start active; raise to 3.0× (~220 DPI) for ultra-fine technical detail.',
      },
      {
        step: '3',
        title: 'Save Sharp PNGs or ZIP',
        description:
          'Download crisp lossless .png page images directly from the preview grid or grab all files inside one Deflate ZIP.',
      },
    ],
    useCases: [
      {
        region: 'Global',
        title: 'CAD Blueprints, Vector Logos & Wireframes',
        description:
          'Keep razor-sharp thin vector lines and dimension labels clean without JPEG ringing around edges.',
      },
      {
        region: 'US',
        title: 'Dense Financial Spreadsheets & Tax Schedules',
        description:
          'Extract crisp figures from W-2 boxes or 1040 tables so tiny currency digits never smudge.',
      },
      {
        region: 'UK',
        title: 'Academic Charts & Print Proof Verification',
        description:
          'Export 3.0× high-DPI PNG proofs of textbook plates or legal exhibits for pixel-accurate inspection.',
      },
      {
        region: 'Australia',
        title: 'Design Decks & High-Contrast UI Documentation',
        description:
          'Generate clean slide PNGs ready for Retina displays, Notion wikis, or documentation portals.',
      },
    ],
    specsSummary: {
      supportedInputs: 'One or more unencrypted .pdf documents (single or sequential batch).',
      sizeAndMemoryLimit:
        'Unified 4× RAM cap (up to 150–250 MB desktop / 40–80 MB mobile); high-DPI buffers free per page.',
      privacyGuarantee: 'Local PDF.js Web Worker + HTML5 Canvas—zero remote uploads or storage.',
    },
    capabilities: {
      canDo: [
        'Pre-selected lossless PNG output + 2.0× (~150 DPI) High Quality defaults for crisp readability',
        'Upgradeable to 3.0× (~220 DPI) Ultra Crisp rendering with sub-pixel glyph hinting',
        'Selective page-range export and automatic Deflate ZIP packaging for multi-page documents',
      ],
      limitations: [
        'PNG files are substantially larger in KB/MB than JPEG files, especially on scanned camera PDFs',
        'Renders visible pages against an opaque white paper layer rather than outputting alpha transparency',
        'High-DPI 3.0× rendering across dozens of pages requires splitting into page ranges on lower-RAM phones',
      ],
    },
    technicalIntro:
      'Lossless PNG extraction preserves crisp high-frequency edges generated by PDF vector paths and hinted font outlines:',
    technicalDetails: [
      {
        title: 'Zero Compression Artifacts',
        content:
          'PNG Deflate compression reproduces every rasterized text pixel verbatim, preventing JPEG chroma subsampling blur on red or blue ink.',
      },
      {
        title: 'Sub-Pixel Font Hinting',
        content:
          'PDF.js applies font hinting across embedded CFF, TrueType, and Type1 outlines before exporting the canvas bitmap to PNG.',
      },
      {
        title: '2.0× & 3.0× Optical Super-Sampling',
        content:
          'Default 2.0× (~150 DPI) doubles linear resolution per axis cleanly; 3.0× (~220 DPI) handles dense legal footnotes.',
      },
      {
        title: 'Sequential Memory-Safe Loop',
        content:
          'One page rasterizes and flushes to PNG Blob at a time, letting multi-document batches run safely without exhausting JS heap.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Downloaded PNG archive being noticeably larger than the source PDF',
        fix: 'Lossless PNG expands compressed vector text into crisp raster pixels; switch Format to JPEG or scale to 1.5× if small size is the priority.',
      },
      {
        mistake: 'Ultra Crisp 3.0× slowing down a smartphone tab on a 60-page report',
        fix: 'Select Specific Page Range (such as "1-10") or use 2.0× High Quality to stay comfortably inside mobile memory limits.',
      },
      {
        mistake: 'Expecting transparent background PNG exports from a PDF flyer',
        fix: 'PDFQuick renders pages onto a clean white sheet background so white-on-transparent elements remain consistently visible.',
      },
    ],
    faqs: [
      {
        question: 'Why are PDF to PNG text and lines sharper than JPG?',
        answer:
          'PNG is completely lossless and preserves exact sharp color boundaries around characters and thin lines, whereas JPEG blurs edges via 8×8 pixel block compression.',
      },
      {
        question: 'What is the highest DPI scale available in PDF to PNG?',
        answer:
          'PDFQuick offers 1.5× (~110 DPI), 2.0× (~150 DPI default on this page), and 3.0× Ultra Crisp (~220 DPI on standard 72 pt PDF pages).',
      },
      {
        question: 'Why are output PNG files larger than my original PDF?',
        answer:
          'Vector PDF instructions store fonts mathematically in tiny byte sizes, whereas raster PNG images store uncompressed pixels compressed losslessly by Deflate.',
      },
      {
        question: 'Can I extract just two specific charts from a 40-page PDF as PNGs?',
        answer:
          'Yes. Change "Pages to Render" to "Specific Page Range", type those page numbers (such as "8, 22"), and only those pages will convert.',
      },
      {
        question: 'Are PDF documents sent to a remote cloud converter when exporting PNGs?',
        answer:
          'No. Rasterization runs locally inside your browser Web Worker and memory, keeping sensitive contracts and diagrams strictly on your device.',
      },
    ],
    arContent: {
      seoTitle: 'تحويل PDF إلى PNG أونلاين مجاناً – صور نقية بدون فقدان جودة | PDFQuick',
      seoDescription:
        'حوّل صفحات PDF إلى صور PNG فائقة الوضوح وبدون تشويش للجداول والنصوص والمخططات الهندسية مجاناً داخل متصفحك دون رفع.',
      seoH1: 'تحويل PDF إلى PNG مجاناً — استخراج صفحات PDF بدقة عالية نقية',
      directAnswerHeading: 'كيف تستخرج صور PNG نقية وعالية الدقة من ملف PDF محلياً؟',
      directAnswer:
        'افتح أداة تحويل PDF إلى PNG المضبوطة مسبقاً على PNG عديمة الفقد ومقياس 2.0×، أضف ملف PDF غير مشفر، واختر إن رغبت دقة 3.0× الفائقة أو نطاق صفحات محدداً، ثم نزّل الصور منفردة أو في ZIP. يعمل محرك PDF.js محلياً في متصفحك دون فقدان وضوح النصوص.',
      howToSteps: [
        {
          step: '1',
          title: 'أضف ملف PDF غير مشفر',
          description: 'اختر المستندات والجداول والمخططات التي تود تصدير صفحاتها بصيغة PNG.',
        },
        {
          step: '2',
          title: 'اختر مقياس الدقة (1.5×–3.0×)',
          description: 'تعمل صيغة PNG مع جودة عالية 2.0× افتراضياً، ويمكنك رفعها إلى 3.0× للتفاصيل الدقيقة.',
        },
        {
          step: '3',
          title: 'نزّل صور PNG أو أرشيف ZIP',
          description: 'احفظ أي صفحة مباشرة بصيغة .png أو حمّل جميع الصور معاً في ملف ZIP مضغوط.',
        },
      ],
      useCases: [
        {
          region: 'Global',
          title: 'المخططات الهندسية والرسوم البيانية الخطية',
          description: 'الحفاظ على استقامة الخطوط الدقيقة والأبعاد في رسوم CAD دون تشويش الحواف.',
        },
        {
          region: 'US',
          title: 'الجداول المالية والإقرارات ذات الأرقام الصغيرة',
          description: 'استخراج لقطات جداول مالية وأرقام عملات حادة وواضحة للطباعة أو المراجعة.',
        },
        {
          region: 'UK',
          title: 'الرسوم الأكاديمية ومراجعات التصميم',
          description: 'تصدير بروفات الصفحات بمقياس 3.0× لفحص التفاصيل الطباعية بدقة تامة.',
        },
        {
          region: 'Australia',
          title: 'توثيق العروض التقديمية بدقة عالية',
          description: 'الحصول على شرائح PNG ناصعة مناسبة لشاشات العرض والملفات التوثيقية.',
        },
      ],
      specsSummary: {
        supportedInputs: 'ملف PDF واحد أو عدة ملفات متتابعة غير مشفرة.',
        sizeAndMemoryLimit:
          'حارس الذاكرة الموحد (4×): حتى 150–250 MB على الحاسوب و40–80 MB على الجوال مع تفريغ بعد كل صفحة.',
        privacyGuarantee: 'تصيير محلي داخل Web Worker وCanvas دون أي اتصال خارجي.',
      },
      capabilities: {
        canDo: [
          'إعداد مسبق لـ PNG عديمة الفقد ومقياس 2.0× (~150 DPI) لحفظ وضوح النصوص والجداول',
          'إمكانية الترقية إلى دقة فائقة 3.0× (~220 DPI) للحواشي الصغيرة والرسوم الهندسية',
          'دعم استخراج نطاق صفحات محدد أو ملفات متعددة متسلسلة في أرشيف ZIP',
        ],
        limitations: [
          'حجم صور PNG أكبر ملحوظاً من JPEG خصوصاً في صفحات المسح الضوئي المصورة',
          'يتم التصيير فوق خلفية ورقية بيضاء صلبة لضمان ظهور الحبر الأسود بوضوح',
          'يتطلب مقياس 3.0× مع عشرات الصفحات على الجوال تقسيم الاستخراج على دفعات',
        ],
      },
      technicalIntro:
        'يحفظ التصدير بصيغة PNG الحواف الحادة للمسارات المتجهة والخطوط الرقمية داخل المستند:',
      technicalDetails: [
        {
          title: 'انعدام آثار التشويش اللوني',
          content:
            'يحفظ ضغط Deflate كل بكسل كما رُسم تماماً دون فقدان حدة الأحبار الملونة على الورق.',
        },
        {
          title: 'تحسين تنعيم الخطوط الرقمية',
          content:
            'يطبق محرك PDF.js تنعيم الحواف على خطوط TrueType وCFF قبل التحويل لصورة PNG.',
        },
        {
          title: 'مضاعفة الدقة 2.0× و3.0×',
          content:
            'يضاعف الوضع الافتراضي 2.0× كثافة البكسل لصفحات 72 نقطة ليقدم نصاً مريحاً للقراءة.',
        },
        {
          title: 'تدوير آمن للذاكرة صفحة بصفحة',
          content:
            'تُعالج كل صفحة وتُحرر لوحتها فور التصدير لضمان استقرار المتصفح أثناء التحويل.',
        },
      ],
      troubleshooting: [
        {
          mistake: 'زيادة حجم صور PNG الناتجة مقارنة بحجم ملف PDF الأصلي',
          fix: 'النصوص المتجهة صغيرة جداً في PDF بينما تخزن PNG البكسلات كاملة؛ استخدم JPEG أو مقياس 1.5× عند الحاجة لحجم أصغر.',
        },
        {
          mistake: 'تباطؤ المتصفح عند اختيار دقة 3.0× لملف من عشرات الصفحات على الجوال',
          fix: 'حدد نطاق صفحات أصغر أو استخدم جودة 2.0× العالية للحفاظ على استقرار الذاكرة.',
        },
        {
          mistake: 'توقع تصدير صور PNG بخلفية شفافة بدون ورق أبيض',
          fix: 'تضيف الأداة خلفية ورقية بيضاء قياسية لتفادي اختفاء النصوص الداكنة في العارضات.',
        },
      ],
      faqs: [
        {
          question: 'لماذا تكون النصوص في PNG أوضح من صور JPG؟',
          answer:
            'لأن PNG صيغة غير فاقدة للجودة وتحفظ الفواصل الدقيقة بين الحرف والخلفية، بخلاف JPG الذي يقسّم الصورة إلى مربعات ضغط قد تسبب تشويشاً حول الحروف.',
        },
        {
          question: 'ما أعلى دقة متاحة عند تحويل PDF إلى PNG؟',
          answer:
            'توفر الأداة مقياس 1.5× (~110 DPI)، و2.0× (~150 DPI افتراضياً هنا)، و3.0× فائق الدقة (~220 DPI).',
        },
        {
          question: 'لماذا يكون حجم ملفات PNG أكبر أحياناً من ملف PDF نفسه؟',
          answer:
            'لأن PDF يخزن النصوص كمعادلات وخطوط مضغوطة في مساحة ضئيلة، بينما تخزن PNG شبكة كاملة من البكسلات بدقة غير منقوصة.',
        },
        {
          question: 'هل أستطيع تحويل صفحتين فقط من ملف طويل إلى صور PNG؟',
          answer:
            'نعم، بدّل خيار الصفحات إلى «نطاق صفحات محدد» واكتب الأرقام المطلوبة مثل «4, 9» ليتم استخراجها وحدها.',
        },
        {
          question: 'هل يتم رفع ملفاتي لأي موقع عند تحويلها إلى PNG؟',
          answer:
            'لا إطلاقاً. تجري كامل عملية التصيير داخل Web Worker وذاكرة متصفحك المحلي دون مغادرة أي ملف لجهازك.',
        },
      ],
    },
  },
];

export function getLandingConverterById(id: LandingConverterId): LandingConverterEntry {
  const found = LANDING_CONVERTERS.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown landing converter id: ${id}`);
  }
  return found;
}
