import type { ToolCategory } from '../types';
import type { AllLanguageCode } from './i18nConfig';

export type LandingConverterId =
  | 'jpg-to-pdf'
  | 'png-to-pdf'
  | 'image-to-pdf'
  | 'pdf-to-jpg'
  | 'pdf-to-png';

export interface LandingConverterNavItem {
  id: LandingConverterId;
  engine: 'images-to-pdf' | 'pdf-to-images';
  tool: {
    id: LandingConverterId;
    name: string;
    shortDescription: string;
    tagline: string;
    iconName: string;
    path: string;
    category: ToolCategory;
    acceptTypes: string;
    supportsMultiple: boolean;
    metaTitle: string;
    metaDescription: string;
    schemaType: 'SoftwareApplication' | 'WebApplication';
    keywords: string[];
  };
  arMeta: {
    name: string;
    shortDescription: string;
    tagline: string;
  };
  localizedNames: Partial<Record<AllLanguageCode, string>>;
}

export function getLocalizedConverterName(
  item: LandingConverterNavItem,
  language: AllLanguageCode
): string {
  if (language === 'ar') return item.arMeta.name;
  return item.localizedNames[language] || item.tool.name;
}

export const LANDING_CONVERTER_LINKS: LandingConverterNavItem[] = [
  {
    id: 'jpg-to-pdf',
    engine: 'images-to-pdf',
    tool: {
      id: 'jpg-to-pdf',
      name: 'JPG to PDF',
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
    localizedNames: {
      es: 'JPG a PDF',
      pt: 'JPG para PDF',
      id: 'JPG ke PDF',
      de: 'JPG in PDF',
      hi: 'JPG से PDF',
    },
  },
  {
    id: 'png-to-pdf',
    engine: 'images-to-pdf',
    tool: {
      id: 'png-to-pdf',
      name: 'PNG to PDF',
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
    localizedNames: {
      es: 'PNG a PDF',
      pt: 'PNG para PDF',
      id: 'PNG ke PDF',
      de: 'PNG in PDF',
      hi: 'PNG से PDF',
    },
  },
  {
    id: 'image-to-pdf',
    engine: 'images-to-pdf',
    tool: {
      id: 'image-to-pdf',
      name: 'Image to PDF',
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
    localizedNames: {
      es: 'Imagen a PDF',
      pt: 'Imagem para PDF',
      id: 'Gambar ke PDF',
      de: 'Bild in PDF',
      hi: 'इमेज से PDF',
    },
  },
  {
    id: 'pdf-to-jpg',
    engine: 'pdf-to-images',
    tool: {
      id: 'pdf-to-jpg',
      name: 'PDF to JPG',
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
    localizedNames: {
      es: 'PDF a JPG',
      pt: 'PDF para JPG',
      id: 'PDF ke JPG',
      de: 'PDF in JPG',
      hi: 'PDF से JPG',
    },
  },
  {
    id: 'pdf-to-png',
    engine: 'pdf-to-images',
    tool: {
      id: 'pdf-to-png',
      name: 'PDF to PNG',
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
    localizedNames: {
      es: 'PDF a PNG',
      pt: 'PDF para PNG',
      id: 'PDF ke PNG',
      de: 'PDF in PNG',
      hi: 'PDF से PNG',
    },
  },
];
