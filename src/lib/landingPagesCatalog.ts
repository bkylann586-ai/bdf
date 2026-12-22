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
import { enSeo } from './locales/seo/en';
import { arSeo } from './locales/seo/ar';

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
      metaTitle: enSeo['/jpg-to-pdf'].title,
      metaDescription: enSeo['/jpg-to-pdf'].description,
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
      'Add .jpg or .jpeg images, arrange order with the arrows, choose US Letter, ISO A4, or Native Fit, and click Convert Images to PDF. Standard baseline JPEGs embed directly inside browser RAM with zero uploads.',
    howToSteps: [
      {
        step: '1',
        title: 'Add JPG or JPEG Files',
        description:
          'Select phone pictures or scanner JPEGs. Headers verify locally via magic-byte checks.',
      },
      {
        step: '2',
        title: 'Order Pages & Pick Paper Geometry',
        description:
          'Sort photos, pick A4, US Letter, or Native dimensions, and choose margins.',
      },
      {
        step: '3',
        title: 'Save Combined JPEG PDF',
        description:
          'Click Convert Images to PDF to embed streams and download immediately.',
      },
    ],
    useCases: [
      {
        region: 'US',
        title: 'Expense Receipt Bundles (Letter)',
        description:
          'Compile phone photos of travel receipts and delivery slips into one 8.5 × 11 in PDF packet.',
      },
      {
        region: 'UK',
        title: 'Proof of Address & Tenancy (A4)',
        description:
          'Place utility bill photos onto uniform ISO A4 sheets before emailing letting agents.',
      },
      {
        region: 'Canada',
        title: 'Claim Photo Evidence Albums',
        description:
          'Order inspection photos chronologically so adjusters receive one structured document.',
      },
      {
        region: 'Australia',
        title: 'Tax Logbook & Receipt Archives',
        description:
          'Save thermal petrol and hardware receipt JPEGs into one PDF for year-end records.',
      },
    ],
    specsSummary: {
      supportedInputs: 'One or more .jpg / .jpeg images (SOI 0xFF 0xD8 0xFF).',
      sizeAndMemoryLimit:
        '4× device memory guard (150–250 MB desktop; 40–80 MB mobile) across the queue.',
      privacyGuarantee: 'JPEG streams assemble in volatile browser RAM with zero server storage.',
    },
    capabilities: {
      canDo: [
        'Merge JPEG photos up to your 4× RAM cap into one ordered PDF',
        'Embed clean baseline JPEGs without double lossy compression',
        'Auto-orient portrait and landscape frames inside A4 or Letter margins',
      ],
      limitations: [
        'Accepts JPG/JPEG only (use PNG to PDF or Images to PDF for PNG/WebP)',
        'Produces image pages until processed with OCR PDF',
        'Progressive or CMYK JPEGs normalize through an RGB canvas step',
      ],
    },
    technicalIntro:
      'Camera JPEGs carry DCT image data and orientation tags translated into standard PDF objects:',
    technicalDetails: [
      {
        title: 'DCT Stream Pass-Through',
        content:
          'Baseline RGB JPEGs embed as /DCTDecode XObjects inside pdf-lib so photo quality stays intact.',
      },
      {
        title: 'EXIF Orientation Handling',
        content:
          'Browser decoding honors camera rotation flags before computing fit rectangles.',
      },
      {
        title: 'White Margin Framing',
        content:
          'Margins pad around scaled bounds without cropping edges or distorting ratios.',
      },
      {
        title: 'Worker Execution & Cancel',
        content:
          'Multi-photo queues run inside a worker with live progress and instant abort.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Adding a HEIC file straight from an iPhone',
        fix: 'Export as JPEG first on iOS/macOS, then drop the .jpg here.',
      },
      {
        mistake: 'White gaps around panoramic photos on A4',
        fix: 'Select Fit to Image (Native Dimensions) so each page matches the photo ratio.',
      },
      {
        mistake: 'PDF exceeds a 5 MB portal limit',
        fix: 'Run the saved output through Compress PDF to shrink embedded photos.',
      },
    ],
    faqs: [
      {
        question: 'Does converting JPG to PDF recompress my camera photos twice?',
        answer:
          'No for RGB baseline JPEGs—the original DCT payload embeds directly inside the PDF.',
      },
      {
        question: 'Why does /jpg-to-pdf reject a .png or .heic file?',
        answer:
          'This route checks JPEG magic bytes strictly. Use PNG to PDF or Images to PDF for other formats.',
      },
      {
        question: 'How do I remove white borders around wide JPG photos?',
        answer:
          'Pick "Fit to Image (Native Dimensions)" and "No Margin (Full Bleed)".',
      },
      {
        question: 'Can I make text inside converted JPG receipts searchable later?',
        answer:
          'Yes. Open the generated PDF in OCR PDF to add a searchable text layer locally.',
      },
      {
        question: 'Are my JPEG photographs uploaded anywhere when building the PDF?',
        answer:
          'No. Validation, previews, and PDF assembly run strictly in browser tab memory.',
      },
    ],
    arContent: {
      seoTitle: arSeo['/jpg-to-pdf'].title,
      seoDescription: arSeo['/jpg-to-pdf'].description,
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
      metaTitle: enSeo['/png-to-pdf'].title,
      metaDescription: enSeo['/png-to-pdf'].description,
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
      'Add .png files, pick Fit to Image for wide captures or A4/Letter for print, and convert. Lossless PNG pixels and alpha channels embed locally in RAM with zero JPEG blur.',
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
      supportedInputs: '.png images verified by PNG signature (89 50 4E 47).',
      sizeAndMemoryLimit:
        '4× RAM guard (150–250 MB desktop; 40–80 MB mobile) across queued PNGs.',
      privacyGuarantee: 'RGBA compositing and PDF assembly stay offline on your device.',
    },
    capabilities: {
      canDo: [
        'Preserve sharp edges on UI text, QR codes, barcodes, and diagrams',
        'Composite transparent PNGs onto white paper with no black boxes',
        'Mix portrait phone and widescreen laptop captures in one PDF',
      ],
      limitations: [
        'PNG only on this route (use JPG to PDF or Images to PDF for other types)',
        'Full-photo PNGs create larger PDFs than JPEG equivalents',
        'Animated APNGs flatten only the first static frame',
      ],
    },
    technicalIntro:
      'PNG relies on lossless deflate compression and optional alpha transparency:',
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
      seoTitle: arSeo['/png-to-pdf'].title,
      seoDescription: arSeo['/png-to-pdf'].description,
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
      metaTitle: enSeo['/image-to-pdf'].title,
      metaDescription: enSeo['/image-to-pdf'].description,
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
      'Choose a JPG, PNG, or WebP image (or add several), pick A4, US Letter, or Fit to Image, and click Convert Images to PDF. Your PDF builds locally in device RAM with zero uploads.',
    howToSteps: [
      {
        step: '1',
        title: 'Choose Your Picture',
        description:
          'Drop a JPG, PNG, or WebP file—ID photo, passport scan, or web image.',
      },
      {
        step: '2',
        title: 'Pick Sheet Frame or Exact Fit',
        description:
          'Use US Letter or A4 for printing, or Fit to Image for borderless pages.',
      },
      {
        step: '3',
        title: 'Download Single-File PDF',
        description:
          'Save your portable .pdf ready for email or official upload portals.',
      },
    ],
    useCases: [
      {
        region: 'Global',
        title: 'ID Card & Signed Note Uploads',
        description:
          'Verification portals often reject WebP or raw photos—turn one picture into a valid PDF fast.',
      },
      {
        region: 'US',
        title: 'WebP Product Specs to Letter',
        description:
          'Convert browser-saved WebP images into a standard US Letter PDF attachment.',
      },
      {
        region: 'UK',
        title: 'Whiteboard & Draft Captures',
        description:
          'Frame meeting whiteboard photos onto A4 portrait or landscape sheets with tidy margins.',
      },
      {
        region: 'Australia',
        title: 'Permit Cards & Certificate Scans',
        description:
          'Wrap license or certificate photos inside Fit-to-Image pages without cropping stamps.',
      },
    ],
    specsSummary: {
      supportedInputs: 'JPG, JPEG, PNG, and WebP images (single or queued).',
      sizeAndMemoryLimit:
        'Header magic-byte check with 4× RAM cap (150–250 MB desktop; 40–80 MB mobile).',
      privacyGuarantee: 'ID photos and documents stay strictly in local browser RAM.',
    },
    capabilities: {
      canDo: [
        'Accept WebP alongside JPG and PNG in one step',
        'Frame photos onto A4 or US Letter with printable margins',
        'Rename the output file before saving locally',
      ],
      limitations: [
        'Does not perspective-crop or brighten dark photos',
        'Outputs image pages, not editable text',
        'RAW/HEIC/TIFF must be exported as JPG, PNG, or WebP first',
      ],
    },
    technicalIntro:
      'Universal conversion bridges modern web codecs like WebP with PDF 1.7 viewers:',
    technicalDetails: [
      {
        title: 'WebP Decoding Bridge',
        content:
          'Renders WebP pixels locally via Canvas before embedding PDF-compliant image streams.',
      },
      {
        title: 'Precision Pt Bounding Boxes',
        content:
          'Calculates coordinates in PDF points (1/72 in) for centered A4 (595×842) or Letter (612×792) frames.',
      },
      {
        title: 'Read-Only Local Inspection',
        content:
          'Checks Uint8Array header slices in RAM without modifying your original image file.',
      },
      {
        title: 'Zero Watermark Output',
        content:
          'Exported PDFs contain no branding banners, footers, or upsells.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Portal rejects a saved WebP image',
        fix: 'Drop the WebP here to export a standard PDF accepted by every reader.',
      },
      {
        mistake: 'Stamp touches the page edge when printed',
        fix: 'Set Page Margins to Small (0.25 in) or Large (0.50 in) to avoid printer clipping.',
      },
      {
        mistake: 'Converted photo looks sideways',
        fix: 'Open Rotate PDF afterward if the source omitted an EXIF orientation tag.',
      },
    ],
    faqs: [
      {
        question: 'What is the difference between Image to PDF and Images to PDF?',
        answer:
          'Both share the same local JPG/PNG/WebP engine. Image to PDF highlights wrapping a single photo quickly, with multi-image support included.',
      },
      {
        question: 'Can I convert a .webp picture into a standard PDF here?',
        answer:
          'Yes. PDFQuick decodes WebP via browser canvas and writes a universally compatible PDF.',
      },
      {
        question: 'Should I choose A4, US Letter, or Fit to Image for a photo?',
        answer:
          'Pick A4 or US Letter for office printing; pick Fit to Image for a borderless digital page.',
      },
      {
        question: 'Can I rename the exported PDF before saving it?',
        answer:
          'Yes. Edit the Output File Name field above the Convert button.',
      },
      {
        question: 'Is it safe to convert ID cards or passport photos here?',
        answer:
          'Yes. Processing runs completely in volatile browser memory with no cloud copies.',
      },
    ],
    arContent: {
      seoTitle: arSeo['/image-to-pdf'].title,
      seoDescription: arSeo['/image-to-pdf'].description,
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
      metaTitle: enSeo['/pdf-to-jpg'].title,
      metaDescription: enSeo['/pdf-to-jpg'].description,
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
      'Drop unlocked PDFs, choose 1.5×, 2.0×, or 3.0× scale and a page range, and start conversion. PDF.js renders off-screen canvases in a worker and exports individual JPGs or a ZIP offline.',
    howToSteps: [
      {
        step: '1',
        title: 'Load One or More PDFs',
        description:
          'Select any unencrypted PDF, or queue several for batch conversion.',
      },
      {
        step: '2',
        title: 'Confirm JPG Scale & Range',
        description:
          'Keep JPEG for smaller files, pick 1.5×–3.0× scale, and target all pages or e.g. 1-3.',
      },
      {
        step: '3',
        title: 'Download Individual JPGs or ZIP',
        description:
          'Save single JPGs from the grid or grab every page in one ZIP archive.',
      },
    ],
    useCases: [
      {
        region: 'Global',
        title: 'CMS Thumbnails & Slide Previews',
        description:
          'Turn brochure covers or paper snippets into compact .jpg images for sites and decks.',
      },
      {
        region: 'US',
        title: 'Portals Requiring JPG Attachments',
        description:
          'Convert receipt or permit PDFs into JPEG files when portals reject PDF uploads.',
      },
      {
        region: 'UK',
        title: 'Compact Mobile Email Attachments',
        description:
          'Create 1.5× JPEG snapshots that load fast on mobile at lower size than PNG.',
      },
      {
        region: 'Canada',
        title: 'Batch Archive Conversion',
        description:
          'Process multiple brochures sequentially into numbered .jpg folders inside one ZIP.',
      },
    ],
    specsSummary: {
      supportedInputs: 'Single or batch unencrypted .pdf files.',
      sizeAndMemoryLimit:
        '4× RAM cap (150–250 MB desktop; 40–80 MB mobile); canvas clears per page.',
      privacyGuarantee: 'Local PDF.js worker only—zero remote rendering.',
    },
    capabilities: {
      canDo: [
        'JPEG 90% default balances compact size with clean readability',
        'Download individual .jpg files or one-click ZIP archives',
        'Render page subsets (e.g. "1, 4-6") to save time',
      ],
      limitations: [
        'Rasterizes visible pages rather than extracting raw embedded images',
        'Lossy JPEG; switch to PDF to PNG for razor-sharp serif text',
        'Encrypted PDFs must be unlocked locally first',
      ],
    },
    technicalIntro:
      'PDF-to-JPG draws page graphics onto opaque white canvases before encoding:',
    technicalDetails: [
      {
        title: 'Opaque Paper Backdrop',
        content:
          'Canvases pre-fill white (#FFFFFF) because JPEG lacks transparency.',
      },
      {
        title: 'Scale vs Size Control',
        content:
          '1.5× (~110 DPI) suits web previews; 2.0×–3.0× sharpens small body copy.',
      },
      {
        title: 'Immediate Canvas Disposal',
        content:
          'Resets canvas dimensions to zero after toBlob() to keep RAM flat.',
      },
      {
        title: 'Numbered Page Filenames',
        content:
          'Exports zero-padded names (page-01.jpg) so galleries stay ordered.',
      },
    ],
    troubleshooting: [
      {
        mistake: 'Slight blur around dense spreadsheet figures',
        fix: 'Raise scale to 2.0× or 3.0×, or use PDF to PNG for lossless lines.',
      },
      {
        mistake: 'Converting 150 pages at 3.0× on mobile',
        fix: 'Use Specific Page Range (e.g. "1-15") to stay within phone RAM.',
      },
      {
        mistake: 'Multiple browser download prompts',
        fix: 'Click Download All as ZIP to save all JPGs in one archive.',
      },
    ],
    faqs: [
      {
        question: 'What JPEG quality and resolution scale should I choose?',
        answer:
          'JPEGs encode at 90% quality. Use 1.5× (~110 DPI) for sharing or 2.0×–3.0× for small text.',
      },
      {
        question: 'Can I convert only the first page of a PDF to a JPG cover image?',
        answer:
          'Yes. Set Pages to Render to Specific Page Range, enter "1", and export the cover.',
      },
      {
        question: 'Why does PDF to JPG make pages look white instead of transparent?',
        answer:
          'JPEG does not support alpha transparency, so a white paper backdrop keeps ink readable.',
      },
      {
        question: 'How does PDF to JPG compare with PDF to PNG?',
        answer:
          'JPG is smaller for photos and slides; PNG is lossless and sharper for tables or CAD lines.',
      },
      {
        question: 'Do my confidential PDF pages upload to an image server during conversion?',
        answer:
          'No. Rendering runs strictly inside a local Web Worker and HTML5 canvas.',
      },
    ],
    arContent: {
      seoTitle: arSeo['/pdf-to-jpg'].title,
      seoDescription: arSeo['/pdf-to-jpg'].description,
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
      metaTitle: enSeo['/pdf-to-png'].title,
      metaDescription: enSeo['/pdf-to-png'].description,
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
      'Drop unlocked PDFs (defaults to PNG at 2.0× ~150 DPI), raise to 3.0× or pick a page range, and download PNGs or a ZIP. PDF.js renders locally with zero loss.',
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
      supportedInputs: 'One or more unencrypted .pdf files (single or batch).',
      sizeAndMemoryLimit:
        '4× RAM cap (150–250 MB desktop; 40–80 MB mobile); buffers free per page.',
      privacyGuarantee: 'Local PDF.js worker and Canvas—zero remote uploads.',
    },
    capabilities: {
      canDo: [
        'Default lossless PNG at 2.0× (~150 DPI) for sharp text and charts',
        'Optional 3.0× (~220 DPI) Ultra Crisp rendering with glyph hinting',
        'Page-range export and ZIP packaging for multi-page documents',
      ],
      limitations: [
        'PNG files are larger than JPEG, especially on scanned PDFs',
        'Renders on an opaque white layer rather than alpha transparency',
        'Split 3.0× mobile exports into smaller ranges for low-RAM phones',
      ],
    },
    technicalIntro:
      'Lossless PNG preserves sharp edges from vector paths and hinted fonts:',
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
      seoTitle: arSeo['/pdf-to-png'].title,
      seoDescription: arSeo['/pdf-to-png'].description,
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
