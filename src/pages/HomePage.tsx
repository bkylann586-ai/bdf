import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Zap,
  Lock,
  ArrowRight,
  HardDrive,
  Cpu,
  CheckCircle,
  Search,
  X,
  Landmark,
  FileSpreadsheet,
  CheckCircle2,
  Upload,
  Sparkles,
  FileText,
  Image as ImageIcon,
} from 'lucide-react';
import { TOOLS, searchTools } from '../lib/toolsCatalog';
import { US_BANK_GUIDES, searchBankingServices } from '../lib/bankingCatalog';
import { SITE_COUNTS } from '../lib/siteCounts';
import { ToolCategory, ToolMeta } from '../types';
import {
  SeoMeta,
  buildOrganizationSchema,
  getProductionBaseUrl,
} from '../components/SeoMeta';
import { Link } from '../components/Link';
import { navigate } from '../lib/router';
import { useGlobalDrop } from '../lib/globalDrop';
import { extractNativeFiles, hasNativeFilesInDragEvent } from '../lib/dragDropUtils';
import { formatBytes } from '../lib/fileHelpers';
import { getDeviceAwareBrowserLimit } from '../lib/fileValidation';
import {
  Upload3DIllustration,
  DocumentsOrganizeIllustration,
  EditingFormattingIllustration,
  LocalSecurityIllustration,
  ConversionEngineIllustration,
  EmptySearchIllustration,
  ToolIcon,
  getToolAccentTone,
  ToolAccentTone,
} from '../components/illustrations/PdfIllustrations';
import { useTranslation, useLocalizedPages, getLocalizedToolMeta } from '../lib/i18n';
import { getLanguageMeta } from '../lib/i18nConfig';
import { toLocalizedPath } from '../lib/router';
import { FrequentlyAskedQuestions } from '../components/FrequentlyAskedQuestions';
import { FaqSchemaItem } from '../lib/faqSchema';
const HOME_FAQS: FaqSchemaItem[] = [
  {
    question: 'Are my PDFs and bank statements uploaded to PDFQuick servers?',
    answer:
      'PDFQuick’s supported PDF workflows process selected document bytes locally in your browser rather than sending them to a PDF-processing server. The website may still load page resources and optional analytics or advertising services; see the Privacy and Verify pages for scope and checks.',
  },
  {
    question: 'Is PDFQuick free without registration or watermarks?',
    answer:
      `Yes. All ${SITE_COUNTS.totalTools} tools (${SITE_COUNTS.coreTools} core tools and ${SITE_COUNTS.financialWorkflows} financial workflows) are free to use with no account registration, no email sign-up, and no promotional watermarks added to your downloaded files.`,
  },
  {
    question: 'Which PDF operations can I perform with PDFQuick?',
    answer:
      'You can merge, split, compress, rotate, delete, and reorder pages, add page numbers and watermarks, redact sensitive areas, edit metadata, run OCR, unlock PDFs, fill financial worksheets, and convert between images and PDF.',
  },
  {
    question: 'Can I edit PDF metadata or run OCR on scanned PDFs offline?',
    answer:
      'Yes. PDFQuick precaches the app shell immediately, and each tool you use online—including Edit PDF Metadata, Unlock PDF, and OCR PDF language data—is cached on demand so it keeps working offline in your browser.',
  },
  {
    question: 'Does PDFQuick support US Letter, ISO A4, and Arabic documents?',
    answer:
      'Yes. Tools support US Letter, Legal, ISO A4, and custom image dimensions, with a full Arabic (RTL) interface and embedded Noto Sans Arabic fonts for readable multilingual PDFs.',
  },
  {
    question: 'What are the file size limits and can PDFQuick process encrypted PDFs?',
    answer:
      'File limits match our 4× browser memory guard: up to 150–250 MB on desktop (600–1000 MB RAM @ 4×) and 40–80 MB on mobile (160–320 MB RAM @ 4×). Open-locked PDFs can be decrypted locally via Unlock PDF using your valid password.',
  },
  {
    question: 'Does PDFQuick keep a copy of my PDF files or data after I close the tab?',
    answer:
      'PDFQuick does not provide cloud document storage. During local processing, document data may be held temporarily in browser memory and browser-managed resources. Clear the workspace and close the tab when finished; optional app resources such as OCR language data are separate from your PDF documents.',
  },
  {
    question: 'Can PDFQuick damage or overwrite my original PDF file?',
    answer:
      'PDFQuick creates a processed download rather than intentionally replacing the source file you selected. Keep the original until you have opened and checked the exported PDF; your browser controls where downloads are saved.',
  },
];

function isPdfFile(file: File): boolean {
  return file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
}

function isImageFile(file: File): boolean {
  return /^image\/(jpeg|png|webp)$/i.test(file.type) || /\.(jpe?g|png|webp)$/i.test(file.name);
}

const TONE_STYLES: Record<
  ToolAccentTone,
  { borderHover: string; linkText: string; topStripe: string; categoryText: string }
> = {
  blue: {
    borderHover: 'hover:border-[#2563EB]',
    linkText: 'text-[#2563EB]',
    topStripe: 'bg-[#2563EB]',
    categoryText: 'text-[#2563EB]',
  },
  purple: {
    borderHover: 'hover:border-[#7C3AED]',
    linkText: 'text-[#7C3AED]',
    topStripe: 'bg-[#7C3AED]',
    categoryText: 'text-[#7C3AED]',
  },
  emerald: {
    borderHover: 'hover:border-[#10B981]',
    linkText: 'text-[#047857]',
    topStripe: 'bg-[#10B981]',
    categoryText: 'text-[#047857]',
  },
  amber: {
    borderHover: 'hover:border-[#F59E0B]',
    linkText: 'text-[#B45309]',
    topStripe: 'bg-[#F59E0B]',
    categoryText: 'text-[#B45309]',
  },
};

export const HomePage: React.FC = () => {
  const { t, language } = useTranslation();
  const localizedPages = useLocalizedPages();
  const hp = localizedPages?.home;
  const isAr = language === 'ar';
  const langMeta = getLanguageMeta(language);
  const { setPendingDropFiles, clearPendingDropFiles } = useGlobalDrop();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const actionPanelRef = useRef<HTMLElement>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<ToolCategory | 'all' | 'banking'>('all');
  const [queuedFiles, setQueuedFiles] = useState<File[]>([]);
  const [isActionPanelOpen, setIsActionPanelOpen] = useState(false);
  const [isQuickDragActive, setIsQuickDragActive] = useState(false);
  const [quickDropError, setQuickDropError] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState(false);

  const handleQuickFiles = (incoming: File[]) => {
    setQuickDropError(null);
    const valid = incoming.filter((f) => isPdfFile(f) || isImageFile(f));
    if (valid.length === 0) {
      setQuickDropError(t('dropzone.invalidType'));
      return;
    }
    const limit = getDeviceAwareBrowserLimit();
    const totalSize = valid.reduce((acc, f) => acc + f.size, 0);
    if (totalSize > limit.hardLimitBytes || valid.some((f) => f.size > limit.hardLimitBytes)) {
      setQuickDropError(
        isAr
          ? `يتجاوز الحجم حد ذاكرة هذا الجهاز (${limit.hardLimitMb} MB للملف — حتى ${limit.maxProcessingMemoryMb} MB RAM عند 4×).`
          : language === 'en'
            ? `File selection exceeds this device's ${limit.hardLimitMb} MB browser memory limit (${limit.maxProcessingMemoryMb} MB RAM @ 4×).`
            : `${t('dropzone.sizeLimit')} (${t('dropzone.ramLimitCap', {
                hard: limit.hardLimitMb,
                ram: limit.maxProcessingMemoryMb,
                device: limit.isMobileDevice ? t('dropzone.deviceMobile') : t('dropzone.deviceDesktop'),
              })})`
      );
      return;
    }
    setQueuedFiles(valid);
    setPendingDropFiles(valid);
    setIsActionPanelOpen(true);
  };

  const handleLoadSamplePdf = async () => {
    setQuickDropError(null);
    setLoadingSample(true);
    try {
      const { createSamplePdf } = await import('../lib/sampleFiles');
      const sample = await createSamplePdf('PDFQuick Demo Statement', 3);
      setQueuedFiles([sample]);
      setPendingDropFiles([sample]);
      setIsActionPanelOpen(true);
    } catch {
      setQuickDropError(
        isAr
          ? 'تعذر إنشاء ملف PDF نموذجي في جلسة المتصفح هذه.'
          : 'Unable to create sample PDF in this browser session.'
      );
    } finally {
      setLoadingSample(false);
    }
  };

  const handleClearQuickFiles = () => {
    setQueuedFiles([]);
    setIsActionPanelOpen(false);
    setQuickDropError(null);
    clearPendingDropFiles();
  };

  useEffect(() => {
    if (!isActionPanelOpen || queuedFiles.length === 0) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClearQuickFiles();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isActionPanelOpen, queuedFiles.length]);

  useEffect(() => {
    if (isActionPanelOpen && queuedFiles.length > 0 && actionPanelRef.current) {
      actionPanelRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [isActionPanelOpen, queuedFiles.length]);

  const pdfFiles = queuedFiles.filter(isPdfFile);
  const imageFiles = queuedFiles.filter(isImageFile);
  const totalQueuedBytes = queuedFiles.reduce((acc, f) => acc + f.size, 0);

  interface CompatibleActionItem {
    id: string;
    name: string;
    categoryLabel: string;
    iconName: string;
    path: string;
    filesToPass: File[];
    isPrimary?: boolean;
  }

  const buildPdfCompatibleActions = (files: File[]): CompatibleActionItem[] => {
    if (files.length === 0) return [];
    const orderedIds =
      files.length > 1
        ? [
            'merge-pdf',
            ...(files.length === 2 ? ['compare-pdfs'] : []),
            'compress-pdf',
            'rotate-pdf',
            'add-page-numbers',
            'watermark-pdf',
            'pdf-to-images',
          ]
        : [
            'split-pdf',
            'compress-pdf',
            'rotate-pdf',
            'delete-pdf-pages',
            'reorder-pdf-pages',
            'extract-pdf-pages',
            'crop-pdf',
            'add-page-numbers',
            'header-footer-pdf',
            'edit-pdf',
            'fill-pdf-form',
            'watermark-pdf',
            'ocr-pdf',
            'edit-pdf-metadata',
            'unlock-pdf',
            'protect-pdf',
            'sign-pdf',
            'repair-pdf',
            'pdf-to-images',
          ];

    const items: CompatibleActionItem[] = [];
    orderedIds.forEach((id, idx) => {
      const tool = TOOLS.find((entry) => entry.id === id);
      if (!tool) return;
      const localized = getLocalizedToolMeta(tool, t);
      items.push({
        id: tool.id,
        name: localized.name,
        categoryLabel: t(`tools.cat.${tool.category}`),
        iconName: tool.iconName,
        path: tool.path,
        filesToPass: tool.supportsMultiple ? files : [files[0]],
        isPrimary: idx === 0,
      });
    });

    if (files.length === 1) {
      items.push({
        id: 'redact-pdf',
        name: isAr ? 'طمس PDF' : 'Redact PDF',
        categoryLabel: t('tools.cat.bankingTab'),
        iconName: 'PrivacyRedact',
        path: '/redact-pdf',
        filesToPass: [files[0]],
      });
    }

    return items;
  };

  const buildImageCompatibleActions = (files: File[]): CompatibleActionItem[] => {
    if (files.length === 0) return [];
    const imgTool = TOOLS.find((entry) => entry.id === 'images-to-pdf');
    if (!imgTool) return [];
    const localized = getLocalizedToolMeta(imgTool, t);
    return [
      {
        id: imgTool.id,
        name: localized.name,
        categoryLabel: t(`tools.cat.${imgTool.category}`),
        iconName: imgTool.iconName,
        path: imgTool.path,
        filesToPass: files,
        isPrimary: true,
      },
    ];
  };

  const compatiblePdfActions = buildPdfCompatibleActions(pdfFiles);
  const compatibleImageActions = buildImageCompatibleActions(imageFiles);

  const handleLaunchAction = (item: CompatibleActionItem) => {
    if (item.filesToPass.length > 0) {
      setPendingDropFiles(item.filesToPass);
    }
    navigate(item.path);
  };

  const visibleTools =
    activeCategory === 'banking' ? [] : searchTools(searchQuery, activeCategory);
  const matchedBankingServices =
    activeCategory === 'banking'
      ? searchBankingServices(searchQuery)
      : searchQuery.trim().length > 0
        ? searchBankingServices(searchQuery)
        : [];

  const categoryTabs: { id: ToolCategory | 'all' | 'banking'; label: string; count?: number }[] = [
    { id: 'all', label: t('tools.cat.core'), count: SITE_COUNTS.coreTools },
    {
      id: 'organize',
      label: t('tools.cat.organize'),
      count: TOOLS.filter((i) => i.category === 'organize').length,
    },
    {
      id: 'edit',
      label: t('tools.cat.edit'),
      count: TOOLS.filter((i) => i.category === 'edit').length,
    },
    {
      id: 'optimize',
      label: t('tools.cat.optimize'),
      count: TOOLS.filter((i) => i.category === 'optimize').length,
    },
    {
      id: 'convert',
      label: t('tools.cat.convert'),
      count: TOOLS.filter((i) => i.category === 'convert').length,
    },
    { id: 'banking', label: t('tools.cat.bankingTab') },
  ];

  const displayFaqs: FaqSchemaItem[] =
    hp?.faqs?.length
      ? hp.faqs
      : language === 'en'
        ? HOME_FAQS
        : [
            { question: t('home.faq1Q'), answer: t('home.faq1A') },
            { question: t('home.faq2Q'), answer: t('home.faq2A') },
            { question: t('home.faq3Q'), answer: t('home.faq3A') },
            { question: t('home.faq4Q'), answer: t('home.faq4A') },
            { question: t('home.faq5Q'), answer: t('home.faq5A') },
            { question: t('home.faq6Q'), answer: t('home.faq6A') },
            { question: t('home.faq7Q'), answer: t('home.faq7A') },
            { question: t('home.faq8Q'), answer: t('home.faq8A') },
          ];

  const baseUrl = getProductionBaseUrl();
  const localizedHomePath = toLocalizedPath('/', language);
  const homeUrl = localizedHomePath === '/' ? `${baseUrl}/` : `${baseUrl}${localizedHomePath}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      buildOrganizationSchema(baseUrl, isAr),
      {
        '@type': 'WebSite',
        '@id': `${homeUrl}#website`,
        name: 'PDFQuick',
        url: homeUrl,
        publisher: { '@id': `${baseUrl}/#organization` },
        inLanguage: langMeta.schemaInLanguage,
      },
      {
        '@type': 'WebApplication',
        '@id': `${homeUrl}#webapp`,
        name: hp?.schemaName || 'PDFQuick',
        url: homeUrl,
        publisher: { '@id': `${baseUrl}/#organization` },
        inLanguage: langMeta.schemaInLanguage,
        description:
          hp?.schemaDescription ||
          (isAr
            ? 'أدوات PDF مجانية تعمل داخل متصفحك بالكامل دون رفع الملفات: دمج وتقسيم وضغط وOCR العربية والإنجليزية وحجب البيانات وتعديل البيانات الوصفية وفتح القفل.'
            : 'Free browser PDF tools for US, UK, Canada, and Australia users. Merge, split, compress, OCR scanned PDFs, redact sensitive information, edit metadata, unlock, rotate, number pages, watermark, and convert PDFs locally.'),
        applicationCategory: 'UtilityApplication',
        operatingSystem: 'All web browsers',
        ...(hp?.schemaFeatures?.length ? { featureList: hp.schemaFeatures } : {}),
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
      },
    ],
  };

  const financialToolsList = [
    {
      id: 'redact-pdf',
      name: isAr ? 'طمس البيانات الحساسة (PDF)' : 'Redact PDF',
      shortDescription: isAr
        ? 'طمس فعلي نهائي للبيانات الشخصية والمالية داخل الصورة مع إزالة البيانات الوصفية محلياً.'
        : 'Permanently black out sensitive account numbers and PII with pixel-level flattening and metadata scrubbing.',
      iconName: 'PrivacyRedact',
      path: '/redact-pdf',
      categoryLabel: t('tools.cat.bankingTab'),
    },
    {
      id: 'financial-pdf-form-filler',
      name: isAr ? 'منشئ النماذج المالية للطباعة' : 'Financial PDF Form Filler',
      shortDescription: isAr
        ? 'إنشاء وتعبئة كشوف ونماذج مالية جاهزة للطباعة بمقاس A4 أو US Letter محلياً.'
        : 'Fill and export print-ready US Letter or ISO A4 financial helper worksheets directly in your browser.',
      iconName: 'FileSpreadsheet',
      path: '/banking/financial-pdf-form-filler',
      categoryLabel: t('tools.cat.bankingTab'),
    },
  ];

  const groupedCoreCategories: {
    id: ToolCategory;
    label: string;
    tools: ToolMeta[];
  }[] = (['organize', 'edit', 'optimize', 'convert'] as ToolCategory[]).map((catId) => ({
    id: catId,
    label: t(`tools.cat.${catId}`),
    tools: TOOLS.filter((tool) => tool.category === catId),
  }));

  const isShowingAllCategories = activeCategory === 'all' && searchQuery.trim().length === 0;

  return (
    <div className="flex-1 bg-white">
      <SeoMeta
        title={
          isAr
            ? 'PDFQuick – أدوات PDF مجانية وخاصة أونلاين (بدون رفع للملفات)'
            : 'PDFQuick – Free Private PDF Tools Online (No Uploads)'
        }
        description={
          isAr
            ? `استخدم ${SITE_COUNTS.totalTools} أداة PDF مجانية في متصفحك (${SITE_COUNTS.coreTools} أداة أساسية + مسارا عمل ماليان) لدمج وتقسيم وضغط وتحويل وOCR العربية دون رفع أي ملف.`
            : `Use ${SITE_COUNTS.totalTools} free browser PDF tools (${SITE_COUNTS.coreTools} Core Tools + ${SITE_COUNTS.financialWorkflows} Financial Workflows) to process PDF documents locally on US Letter and A4 pages.`
        }
        path="/"
        schema={schema}
        faqs={displayFaqs}
      />

      {/* Flagship Studio Hero with Interactive Quick-Drop Workspace */}
      <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-pq-hero">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 lg:py-9">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-center">
            {/* Left Column: Brand Statement, Primary Actions & Architectural Trust Line */}
            <div className="lg:col-span-6 text-start">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB] mb-2">
                <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
                <span>{t('home.heroBadge')}</span>
              </div>

              <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-extrabold text-[#0F172A] tracking-tight leading-[1.12] mb-2.5 sm:mb-3">
                {t('home.heroTitle')}
              </h1>

              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed mb-4 max-w-xl">
                {t('home.heroSubtitle')}
              </p>

              <div className="flex flex-wrap items-center gap-2.5 mb-3.5 sm:mb-4">
                <Link
                  to="/tools"
                  className="inline-flex items-center gap-2 px-5 min-h-[42px] text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] rounded-xl shadow-[0_6px_18px_rgba(37,99,235,0.24)] transition-all whitespace-nowrap"
                >
                  <span>{t('home.ctaExplore')}</span>
                  <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                </Link>
                <Link
                  to="/merge-pdf"
                  className="inline-flex items-center gap-2 px-4 min-h-[42px] text-sm font-semibold text-[#0F172A] bg-white hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB]/50 rounded-xl shadow-xs transition-colors whitespace-nowrap"
                >
                  <span>{t('home.ctaMerge')}</span>
                </Link>
                <Link
                  to="/split-pdf"
                  className="inline-flex items-center gap-2 px-3.5 min-h-[42px] text-sm font-semibold text-[#1D4ED8] bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#BFDBFE] rounded-xl transition-colors whitespace-nowrap"
                >
                  <span>{isAr ? 'تقسيم PDF' : 'Split PDF'}</span>
                </Link>
                <Link
                  to="/add-page-numbers"
                  className="inline-flex items-center gap-2 px-3.5 min-h-[42px] text-sm font-semibold text-[#6D28D9] bg-[#F5F3FF] hover:bg-[#EDE9FE] border border-[#DDD6FE] rounded-xl transition-colors whitespace-nowrap"
                >
                  <span>{isAr ? 'ترقيم الصفحات' : 'Page Numbers'}</span>
                </Link>
                <Link
                  to="/banking-finance"
                  className="inline-flex items-center gap-2 px-3.5 min-h-[42px] text-sm font-semibold text-[#065F46] bg-[#ECFDF5] hover:bg-[#D1FAE5] border border-[#A7F3D0] rounded-xl transition-colors whitespace-nowrap"
                >
                  <Landmark className="w-4 h-4 text-[#10B981]" />
                  <span>{t('nav.bankingFinance')}</span>
                </Link>
              </div>

              {/* Clean unboxed typographic specification bar */}
              <div className="flex min-w-0 max-w-full flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums text-[#64748B]">
                <span className="min-w-0 max-w-full break-words font-semibold text-[#0F172A]">
                  {hp
                    ? t('home.toolkitTitle')
                    : isAr
                      ? `${SITE_COUNTS.totalTools} أداة (${SITE_COUNTS.coreTools} أساسية + ${SITE_COUNTS.financialWorkflows} مالية)`
                      : `${SITE_COUNTS.totalTools} Tools (${SITE_COUNTS.coreTools} Core + ${SITE_COUNTS.financialWorkflows} Financial)`}
                </span>
                <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                <span className="min-w-0 break-words">{hp ? hp.specRamTitle : isAr ? 'معالجة PDF محلية' : 'Local PDF Processing'}</span>
                <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                <span className="min-w-0 break-words">{hp ? hp.specOfflineTitle : isAr ? 'دون اتصال بعد أول استخدام' : 'Offline After First Use'}</span>
                <span aria-hidden="true" className="text-[#CBD5E1]">·</span>
                <Link to="/privacy" className="min-w-0 break-words font-sans font-semibold text-[#2563EB] hover:underline">
                  {hp ? t('footer.privacyArch') : isAr ? 'كيف نحمي خصوصيتك' : 'How We Protect Privacy'}
                </Link>
              </div>
            </div>

            {/* Right Column: Interactive Quick-Drop File Launcher */}
            <div className="lg:col-span-6">
              {/* Interactive Quick-Drop Workspace Card */}
              <div
                onDragEnter={(e) => {
                  if (!hasNativeFilesInDragEvent(e.dataTransfer)) return;
                  e.preventDefault();
                  e.stopPropagation();
                  setIsQuickDragActive(true);
                }}
                onDragOver={(e) => {
                  if (!hasNativeFilesInDragEvent(e.dataTransfer)) return;
                  e.preventDefault();
                  e.stopPropagation();
                  if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
                  setIsQuickDragActive(true);
                }}
                onDragLeave={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsQuickDragActive(false);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setIsQuickDragActive(false);
                  const dropped = extractNativeFiles(e.dataTransfer);
                  if (dropped.length > 0) {
                    handleQuickFiles(dropped);
                  }
                }}
                className={`rounded-2xl bg-white border-2 transition-all p-4 sm:p-5 shadow-[0_14px_34px_-12px_rgba(37,99,235,0.16)] ${
                  isQuickDragActive
                    ? 'border-[#2563EB] bg-[#EFF6FF]/60 ring-4 ring-[#2563EB]/15'
                    : 'border-dashed border-[#CBD5E1] hover:border-[#2563EB]/70'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="application/pdf,.pdf,image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files.length > 0) {
                      handleQuickFiles(Array.from(e.target.files));
                    }
                    e.target.value = '';
                  }}
                />

                {queuedFiles.length === 0 ? (
                  <div className="flex flex-row items-start sm:items-center gap-3.5 sm:gap-5 text-start">
                    <Upload3DIllustration active={isQuickDragActive} className="shrink-0" />

                    <div className="flex-1 min-w-0">
                      <h2 className="text-base sm:text-lg font-extrabold text-[#0F172A] mb-1">
                        {t('home.quickDropTitle')}
                      </h2>
                      <p className="text-xs text-[#64748B] leading-relaxed mb-3">
                        {t('home.quickDropSubtitle')}
                      </p>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex items-center gap-2 px-4 min-h-[42px] text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-[#2563EB] to-[#7C3AED] hover:from-[#1D4ED8] hover:to-[#6D28D9] rounded-xl shadow-xs transition-all cursor-pointer"
                        >
                          <Upload className="w-4 h-4" />
                          <span>{t('home.quickDropChoose')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleLoadSamplePdf}
                          disabled={loadingSample}
                          className="inline-flex items-center gap-1.5 px-3.5 min-h-[42px] text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#EFF6FF] border border-[#E2E8F0] hover:border-[#2563EB]/40 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#F59E0B]" />
                          <span>{loadingSample ? '...' : t('home.quickDropSample')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Compact Queued File Summary Bar */}
                    <div className="flex items-start sm:items-center justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#059669] flex items-center justify-center shrink-0">
                          {imageFiles.length > 0 && pdfFiles.length === 0 ? (
                            <ImageIcon className="w-5 h-5" />
                          ) : (
                            <FileText className="w-5 h-5" />
                          )}
                        </div>
                        <div className="min-w-0 text-start">
                          <p className="text-xs sm:text-sm font-bold text-[#0F172A] tabular-nums">
                            {t('home.quickDropReady', {
                              count: queuedFiles.length,
                              size: formatBytes(totalQueuedBytes),
                            })}
                          </p>
                          <p className="text-[11px] text-[#64748B] truncate">
                            {queuedFiles.map((f) => f.name).join(', ')}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleClearQuickFiles}
                        aria-label={t('home.quickDropClosePanel')}
                        className="p-2 text-[#64748B] hover:text-[#0F172A] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer shrink-0"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#E2E8F0]">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 px-3 min-h-[38px] text-xs font-semibold text-[#2563EB] bg-[#EFF6FF] hover:bg-[#DBEAFE] rounded-xl transition-colors cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{t('home.quickDropChoose')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsActionPanelOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3 min-h-[38px] text-xs font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#E2E8F0] rounded-xl transition-colors cursor-pointer"
                      >
                        <span>
                          {queuedFiles.length > 1
                            ? t('home.quickDropChooseActionMulti')
                            : t('home.quickDropChooseAction')}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={handleClearQuickFiles}
                        className="inline-flex items-center gap-1 px-3 min-h-[38px] text-xs font-semibold text-[#64748B] hover:text-red-700 hover:bg-red-50 rounded-xl transition-colors cursor-pointer"
                      >
                        <span>{t('home.quickDropClear')}</span>
                      </button>
                    </div>
                  </div>
                )}

                {quickDropError && (
                  <p className="mt-3 text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-start">
                    {quickDropError}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* In-Flow Compatible File Action Panel (Zero overlap on mobile or desktop) */}
      {queuedFiles.length > 0 && isActionPanelOpen && (
        <section
          ref={actionPanelRef}
          data-file-action-panel="true"
          role="region"
          aria-labelledby="file-action-panel-title"
          className="relative bg-[#F8FAFC] border-b border-[#CBD5E1] py-5 sm:py-6"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white border-2 border-[#2563EB]/30 rounded-2xl p-4 sm:p-6 shadow-[0_14px_34px_-12px_rgba(15,23,42,0.12)] text-start">
              {/* Panel Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-4 border-b border-[#E2E8F0]">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#BFDBFE] text-[#2563EB] flex items-center justify-center shrink-0">
                    {imageFiles.length > 0 && pdfFiles.length === 0 ? (
                      <ImageIcon className="w-5 h-5" />
                    ) : (
                      <FileText className="w-5 h-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <h2
                      id="file-action-panel-title"
                      className="text-lg sm:text-xl font-extrabold text-[#0F172A] leading-snug"
                    >
                      {queuedFiles.length > 1
                        ? t('home.quickDropChooseActionMulti')
                        : t('home.quickDropChooseAction')}
                    </h2>
                    <p className="text-xs text-[#64748B] mt-0.5 break-words">
                      <span className="font-semibold text-[#0F172A] tabular-nums">
                        {t('home.quickDropReady', {
                          count: queuedFiles.length,
                          size: formatBytes(totalQueuedBytes),
                        })}
                      </span>
                      {' — '}
                      <span>{queuedFiles.map((f) => f.name).join(', ')}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-close-action-panel="true"
                  onClick={handleClearQuickFiles}
                  aria-label={t('home.quickDropClosePanel')}
                  className="inline-flex items-center justify-center gap-1.5 px-4 min-h-[42px] text-xs sm:text-sm font-semibold text-[#0F172A] bg-[#F8FAFC] hover:bg-red-50 hover:text-red-700 border border-[#CBD5E1] hover:border-red-300 rounded-xl transition-colors cursor-pointer shrink-0 w-full sm:w-auto"
                >
                  <X className="w-4 h-4" />
                  <span>{t('home.quickDropClosePanel')}</span>
                </button>
              </div>

              {/* Compatible Tools Only */}
              <div className="space-y-5">
                {compatiblePdfActions.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold text-[#475569] mb-3">
                      {pdfFiles.length > 1
                        ? isAr
                          ? `تم تحميل ${pdfFiles.length} ملفات PDF — تظهر أدناه الأدوات المتوافقة مع ملفات متعددة فقط.`
                          : `${pdfFiles.length} PDF files loaded — showing only tools compatible with multiple PDFs.`
                        : t('home.quickDropPdfHint')}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                      {compatiblePdfActions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          data-compatible-tool={item.id}
                          onClick={() => handleLaunchAction(item)}
                          className={`group flex items-center gap-3 p-3 min-h-[56px] rounded-xl border text-start transition-all cursor-pointer ${
                            item.isPrimary
                              ? 'bg-[#EFF6FF] border-[#2563EB] hover:bg-[#DBEAFE]/70 shadow-xs'
                              : 'bg-[#F8FAFC] border-[#E2E8F0] hover:bg-white hover:border-[#2563EB]'
                          }`}
                        >
                          <ToolIcon name={item.iconName} size="sm" />
                          <div className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB] leading-tight">
                              {item.name}
                            </span>
                            <span className="block text-[11px] text-[#64748B] mt-0.5 leading-tight">
                              {item.categoryLabel}
                            </span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#94A3B8] group-hover:text-[#2563EB] shrink-0 rtl:rotate-180" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {compatibleImageActions.length > 0 && (
                  <div className={compatiblePdfActions.length > 0 ? 'pt-4 border-t border-[#E2E8F0]' : ''}>
                    <p className="text-xs font-semibold text-[#475569] mb-3">
                      {t('home.quickDropImgHint')}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2.5">
                      {compatibleImageActions.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          data-compatible-tool={item.id}
                          onClick={() => handleLaunchAction(item)}
                          className="group flex items-center gap-3 p-3 min-h-[56px] rounded-xl border bg-[#EFF6FF] border-[#2563EB] hover:bg-[#DBEAFE]/70 shadow-xs text-start transition-all cursor-pointer"
                        >
                          <ToolIcon name={item.iconName} size="sm" />
                          <div className="min-w-0 flex-1">
                            <span className="block text-sm font-bold text-[#0F172A] group-hover:text-[#2563EB] leading-tight">
                              {item.name}
                            </span>
                            <span className="block text-[11px] text-[#64748B] mt-0.5 leading-tight">
                              {item.categoryLabel}
                            </span>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#2563EB] shrink-0 rtl:rotate-180" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#2563EB] hover:underline cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إضافة أو تغيير الملفات' : 'Add or change files'}</span>
                </button>
                <span>
                  {isAr
                    ? 'تتم معالجة الملفات محلياً داخل متصفحك.'
                    : 'Files stay in local browser memory.'}
                </span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Complete In-Browser PDF Toolkit Discovery */}
      <section id="toolkit" className="py-8 sm:py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-7">
          <div className="max-w-2xl text-start">
            <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] block mb-1.5">
              {t('home.toolkitEyebrow')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
              {t('home.toolkitTitle')}
            </h2>
            <p className="text-sm text-[#64748B]">
              {t('home.toolkitSubtitle')}
            </p>
          </div>

          {/* Quick Search Bar */}
          <div className="relative w-full md:w-96 shrink-0">
            <Search className="w-4 h-4 text-[#64748B] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('tools.searchPlaceholder')}
              aria-label={t('tools.searchPlaceholder')}
              className="w-full ps-10 pe-10 min-h-[44px] text-xs sm:text-sm bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl text-[#0F172A] placeholder:text-[#64748B] focus:bg-white focus:border-[#2563EB] focus:ring-2 focus:ring-[#2563EB]/15 outline-none transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label={t('tools.searchClear')}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] absolute end-2 top-1/2 -translate-y-1/2 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Interactive Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-8">
          {categoryTabs.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer tabular-nums ${
                  isActive
                    ? 'bg-[#0F172A] text-white border-[#0F172A]'
                    : 'bg-white text-[#64748B] border-[#E2E8F0] hover:border-[#2563EB] hover:text-[#0F172A]'
                }`}
              >
                {typeof cat.count === 'number' ? `${cat.label} (${cat.count})` : cat.label}
              </button>
            );
          })}
        </div>

        {isShowingAllCategories ? (
          <div className="space-y-10" data-tool-categories="true">
            {groupedCoreCategories.map((group) => (
              <div key={group.id} data-category-section={group.id} className="space-y-4">
                <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-2.5 text-start">
                  <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tabular-nums">
                    {group.label}{' '}
                    <span className="text-xs font-semibold text-[#64748B]">({group.tools.length})</span>
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveCategory(group.id)}
                    className="text-xs font-semibold text-[#2563EB] hover:underline cursor-pointer"
                  >
                    {isAr ? 'عرض القسم فقط' : 'Filter'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {group.tools.map((tool) => {
                    const tone = getToolAccentTone(tool.iconName);
                    const toneStyle = TONE_STYLES[tone];
                    const localized = getLocalizedToolMeta(tool, t);
                    const categoryLabel = t(`tools.cat.${tool.category}`);
                    return (
                      <Link
                        key={tool.id}
                        to={tool.path}
                        className={`group relative overflow-hidden pq-card pq-card-hover ${toneStyle.borderHover} p-6 flex flex-col justify-between text-start`}
                      >
                        <div
                          className={`absolute top-0 inset-x-0 h-1 ${toneStyle.topStripe} opacity-80 group-hover:opacity-100 transition-opacity`}
                          aria-hidden="true"
                        />
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-4 pt-1">
                            <ToolIcon name={tool.iconName} size="lg" />
                            <span
                              className={`text-[11px] font-bold uppercase tracking-wider ${toneStyle.categoryText}`}
                            >
                              {categoryLabel}
                            </span>
                          </div>

                          <h4 className="text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors mb-2">
                            {localized.name}
                          </h4>

                          <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                            {localized.shortDescription}
                          </p>
                        </div>

                        <div
                          className={`pt-5 mt-5 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold ${toneStyle.linkText}`}
                        >
                          <span>{t('home.launchTool')}</span>
                          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}

            {/* Banking & Finance Workflows Category — Always Visible */}
            <div data-category-section="banking" className="space-y-4">
              <div className="flex items-center justify-between gap-3 border-b border-[#E2E8F0] pb-2.5 text-start">
                <h3 className="text-lg sm:text-xl font-extrabold text-[#0F172A] tabular-nums flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-[#10B981] shrink-0" />
                  <span>
                    {t('tools.cat.bankingTab')}{' '}
                    <span className="text-xs font-semibold text-[#64748B]">
                      ({financialToolsList.length})
                    </span>
                  </span>
                </h3>
                <Link
                  to="/banking-finance"
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  {t('home.bankingExplore')}
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {financialToolsList.map((tool) => (
                  <Link
                    key={tool.id}
                    to={tool.path}
                    className="group relative overflow-hidden pq-card pq-card-hover hover:border-[#10B981] p-6 flex flex-col justify-between text-start"
                  >
                    <div
                      className="absolute top-0 inset-x-0 h-1 bg-[#10B981] opacity-80 group-hover:opacity-100 transition-opacity"
                      aria-hidden="true"
                    />
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-4 pt-1">
                        <ToolIcon name={tool.iconName} size="lg" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#047857]">
                          {tool.categoryLabel}
                        </span>
                      </div>
                      <h4 className="text-lg font-bold text-[#0F172A] group-hover:text-[#047857] transition-colors mb-2">
                        {tool.name}
                      </h4>
                      <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                        {tool.shortDescription}
                      </p>
                    </div>
                    <div className="pt-5 mt-5 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold text-[#047857]">
                      <span>{t('home.launchTool')}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform" />
                    </div>
                  </Link>
                ))}

                {/* Deep Navy Private Architecture Callout Card */}
                <div className="bg-gradient-to-br from-[#0F172A] to-[#102A56] text-white rounded-2xl p-6 flex flex-col justify-between border border-[#1E3A8A]/40 shadow-[0_12px_28px_rgba(15,23,42,0.14)] text-start">
                  <div>
                    <div className="w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-[#34D399] flex items-center justify-center mb-4">
                      <Lock className="w-5 h-5" />
                    </div>
                    <h4 className="text-lg font-bold text-white mb-2">
                      {t('home.privateCardTitle')}
                    </h4>
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {t('home.privateCardDesc')}
                    </p>
                  </div>
                  <Link
                    to="/about"
                    className="pt-5 mt-5 border-t border-white/15 flex items-center justify-between text-xs font-semibold text-[#38BDF8] hover:text-white transition-colors"
                  >
                    <span>{t('home.privateCardCta')}</span>
                    <ArrowRight className="w-4 h-4 rtl:rotate-180" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : visibleTools.length === 0 && matchedBankingServices.length === 0 ? (
          <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-10 text-center max-w-lg mx-auto">
            <EmptySearchIllustration className="mb-4" />
            <p className="text-sm text-[#64748B] mb-4">{t('tools.noResults')}</p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveCategory('all');
              }}
              className="px-5 min-h-[40px] text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-xl transition-colors cursor-pointer"
            >
              {t('tools.searchClear')}
            </button>
          </div>
        ) : (
          <div className="space-y-10">
            {visibleTools.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleTools.map((tool) => {
                  const tone = getToolAccentTone(tool.iconName);
                  const toneStyle = TONE_STYLES[tone];
                  const localized = getLocalizedToolMeta(tool, t);
                  const categoryLabel = t(`tools.cat.${tool.category}`);
                  return (
                    <Link
                      key={tool.id}
                      to={tool.path}
                      className={`group relative overflow-hidden pq-card pq-card-hover ${toneStyle.borderHover} p-6 flex flex-col justify-between text-start`}
                    >
                      <div
                        className={`absolute top-0 inset-x-0 h-1 ${toneStyle.topStripe} opacity-80 group-hover:opacity-100 transition-opacity`}
                        aria-hidden="true"
                      />
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-4 pt-1">
                          <ToolIcon name={tool.iconName} size="lg" />
                          <span
                            className={`text-[11px] font-bold uppercase tracking-wider ${toneStyle.categoryText}`}
                          >
                            {categoryLabel}
                          </span>
                        </div>

                        <h3 className="text-lg font-bold text-[#0F172A] group-hover:text-[#2563EB] transition-colors mb-2">
                          {localized.name}
                        </h3>

                        <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                          {localized.shortDescription}
                        </p>
                      </div>

                      <div
                        className={`pt-5 mt-5 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold ${toneStyle.linkText}`}
                      >
                        <span>{t('home.launchTool')}</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1 transition-transform" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}

            {matchedBankingServices.length > 0 && (
              <div className="border-t border-[#E2E8F0] pt-8">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div className="flex items-center gap-2">
                    <Landmark className="w-4 h-4 text-[#10B981]" />
                    <h3 className="text-xs font-bold text-[#0F172A] uppercase tracking-wider">
                      {t('tools.cat.bankingTab')}
                    </h3>
                  </div>
                  <Link
                    to="/banking-finance"
                    className="text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    {t('home.bankingExplore')}
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {matchedBankingServices.map((service) => {
                    const isGuide = service.linkedToolIds.length > 0;
                    return (
                      <Link
                        key={service.id}
                        to={service.primaryPath}
                        className="bg-[#F8FAFC] hover:bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-xl p-4 transition-all flex items-start justify-between gap-4 text-start"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-bold text-[#0F172A]">
                              {service.name}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold ${
                                isGuide
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              }`}
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              {isGuide ? t('banking.guideBadge') : t('banking.statusActive')}
                            </span>
                          </div>
                          <p className="text-xs text-[#64748B] leading-relaxed">
                            {service.shortDescription}
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-[#2563EB] shrink-0 mt-1 rtl:rotate-180" />
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Direct Answer & High-Intent Workflow Links (AEO / GEO) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-2xl p-4 sm:p-5 text-start flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="max-w-3xl">
            <h2 className="text-sm sm:text-base font-bold text-[#0F172A] mb-1">
              {hp ? hp.aeoHeading : isAr ? 'كيف يعالج PDFQuick ملفاتك؟' : 'How PDFQuick Works'}
            </h2>
            <p className="text-xs sm:text-sm text-[#475569] leading-relaxed">
              {hp
                ? hp.aeoDirectAnswer
                : isAr
                  ? `${SITE_COUNTS.totalTools} أداة (${SITE_COUNTS.coreTools} أساسية + مسارا عمل ماليان) تعمل داخل ذاكرة متصفحك عبر pdf-lib وPDF.js وTesseract.js وqpdf WASM دون رفع لأي خادم.`
                  : `${SITE_COUNTS.totalTools} browser-native tools (${SITE_COUNTS.coreTools} Core + ${SITE_COUNTS.financialWorkflows} Financial) powered by pdf-lib, PDF.js, Tesseract.js & qpdf WASM—so files stay strictly in local device RAM.`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold shrink-0">
            <Link to="/compress-pdf" className="text-[#2563EB] hover:underline">
              {isAr ? `${t('nav.compress')} ←` : language === 'en' ? 'Compress PDF →' : `${t('nav.compress')} →`}
            </Link>
            <Link to="/ocr-pdf" className="text-[#2563EB] hover:underline">
              {isAr ? `${t('nav.ocrPdf')} ←` : language === 'en' ? 'OCR PDF →' : `${t('nav.ocrPdf')} →`}
            </Link>
            <Link to="/unlock-pdf" className="text-[#2563EB] hover:underline">
              {isAr ? `${t('nav.unlockPdf')} ←` : language === 'en' ? 'Unlock PDF →' : `${t('nav.unlockPdf')} →`}
            </Link>
            <Link to="/redact-pdf" className="text-[#7C3AED] hover:underline">
              {isAr ? `${t('nav.redactPdf')} ←` : language === 'en' ? 'Redact PDF →' : `${t('nav.redactPdf')} →`}
            </Link>
          </div>
        </div>
      </section>

      {/* 4-Card Illustrated Workflow Capabilities Showcase */}
      <section className="pq-cv-auto py-14 bg-[#F8FAFC] border-t border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10 text-start">
            <span className="text-xs font-bold uppercase tracking-wider text-[#7C3AED] block mb-1.5">
              {t('home.capabilitiesEyebrow')}
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mb-2">
              {t('home.capabilitiesTitle')}
            </h2>
            <p className="text-sm text-[#64748B]">
              {t('home.capabilitiesSubtitle')}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="pq-card p-5 text-start flex flex-col justify-between">
              <div>
                <div className="mb-4 rounded-xl overflow-hidden border border-[#DBEAFE]">
                  <DocumentsOrganizeIllustration />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mb-1.5">
                  {t('home.cap1Title')}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t('home.cap1Desc')}
                </p>
              </div>
              <Link
                to="/merge-pdf"
                className="mt-4 pt-3 border-t border-[#E2E8F0] inline-flex items-center justify-between text-xs font-semibold text-[#2563EB] hover:underline"
              >
                <span>{t('nav.merge')}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            <div className="pq-card p-5 text-start flex flex-col justify-between">
              <div>
                <div className="mb-4 rounded-xl overflow-hidden border border-[#EDE9FE]">
                  <EditingFormattingIllustration />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mb-1.5">
                  {t('home.cap2Title')}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t('home.cap2Desc')}
                </p>
              </div>
              <Link
                to="/watermark-pdf"
                className="mt-4 pt-3 border-t border-[#E2E8F0] inline-flex items-center justify-between text-xs font-semibold text-[#7C3AED] hover:underline"
              >
                <span>{t('nav.watermark')}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            <div className="pq-card p-5 text-start flex flex-col justify-between">
              <div>
                <div className="mb-4 rounded-xl overflow-hidden border border-[#D1FAE5] bg-[#ECFDF5] p-3 flex items-center justify-center min-h-[128px]">
                  <div className="flex items-center gap-3">
                    <ToolIcon name="Minimize2" size="lg" />
                    <ToolIcon name="PrivacyRedact" size="lg" />
                  </div>
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mb-1.5">
                  {t('home.cap3Title')}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t('home.cap3Desc')}
                </p>
              </div>
              <Link
                to="/compress-pdf"
                className="mt-4 pt-3 border-t border-[#E2E8F0] inline-flex items-center justify-between text-xs font-semibold text-[#047857] hover:underline"
              >
                <span>{t('nav.compress')}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            <div className="pq-card p-5 text-start flex flex-col justify-between">
              <div>
                <div className="mb-4 rounded-xl overflow-hidden border border-[#FEF3C7]">
                  <ConversionEngineIllustration />
                </div>
                <h3 className="text-base font-bold text-[#0F172A] mb-1.5">
                  {t('home.cap4Title')}
                </h3>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {t('home.cap4Desc')}
                </p>
              </div>
              <Link
                to="/images-to-pdf"
                className="mt-4 pt-3 border-t border-[#E2E8F0] inline-flex items-center justify-between text-xs font-semibold text-[#B45309] hover:underline"
              >
                <span>{t('nav.imagesToPdf')}</span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Banking & Finance Expansion Showcase */}
      <section className="pq-cv-auto py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#0F172A] to-[#102A56] text-white rounded-2xl p-6 sm:p-10 border border-[#1E3A8A]/50 shadow-[0_14px_34px_rgba(15,23,42,0.14)]">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8 text-start">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-1.5 text-[#34D399] text-xs font-semibold mb-2">
                <Landmark className="w-3.5 h-3.5" />
                <span>{t('banking.badge')}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-2">
                {t('banking.title')}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {t('banking.subtitle')}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                to="/banking-finance"
                className="inline-flex items-center gap-2 px-5 min-h-[42px] text-xs sm:text-sm font-semibold bg-[#2563EB] hover:bg-[#3B82F6] text-white rounded-xl transition-colors"
              >
                <span>{t('home.bankingExplore')}</span>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Link>
              <Link
                to="/banking/us-banks"
                className="inline-flex items-center gap-2 px-4 min-h-[42px] text-xs sm:text-sm font-medium bg-white/10 hover:bg-white/15 text-white border border-white/15 rounded-xl transition-colors"
              >
                <span>
                  {hp
                    ? t('footer.usBankGuide')
                    : isAr
                      ? 'أدلة البنوك الأمريكية'
                      : 'US Bank Guides'}
                </span>
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-start">
            <div className="bg-white/5 border border-white/10 rounded-xl p-5">
              <div className="flex items-center gap-2 text-[#34D399] font-bold mb-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {hp
                    ? t('tools.cat.bankingTab')
                    : isAr
                      ? `مسارا عمل ماليان + ${SITE_COUNTS.bankingGuides} أدلة إرشادية`
                      : `${SITE_COUNTS.financialWorkflows} Financial Workflows + ${SITE_COUNTS.bankingGuides} Guides`}
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed mb-3">
                {hp
                  ? hp.bankingOverviewDesc
                  : isAr
                    ? 'ادمج كشوف الحسابات، قسّم الملفات، اضغط مسوحات الشيكات، ورقّم أو اختم نسخ البنوك محلياً.'
                    : 'Merge monthly statements, split annual PDFs, shrink check scans, paginate binders, and watermark copies locally.'}
              </p>
              <Link
                to="/banking-finance"
                className="text-[#38BDF8] hover:text-white font-semibold inline-flex items-center gap-1"
              >
                <span>
                  {hp
                    ? t('home.bankingExplore')
                    : isAr
                      ? `استعرض مسارَي العمل والأدلة الإرشادية الـ ${SITE_COUNTS.bankingGuides}`
                      : `Explore ${SITE_COUNTS.financialWorkflows} financial tools & ${SITE_COUNTS.bankingGuides} guides`}
                </span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-5">
              <div className="flex items-center gap-2 text-[#38BDF8] font-bold mb-2">
                <Landmark className="w-4 h-4" />
                <span>
                  {hp
                    ? t('footer.usBankGuide')
                    : isAr
                      ? `${SITE_COUNTS.usBankGuides} أدلة لكشوف البنوك الأمريكية`
                      : `${SITE_COUNTS.usBankGuides} US Bank Statement Guides`}
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed mb-3">
                {hp
                  ? t('banking.subtitle')
                  : isAr
                    ? `إرشادات مستقلة لكشوف ${US_BANK_GUIDES.map((b) => b.bankName).join(' و')} دون تسجيل دخول.`
                    : `Independent guides for PDFs from ${US_BANK_GUIDES.map((b) => b.bankName).join(', ')}—no logins or affiliation.`}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {US_BANK_GUIDES.map((bank) => (
                  <Link
                    key={bank.slug}
                    to={bank.path}
                    className="px-2.5 py-1 bg-[#1A3C75] hover:bg-[#2563EB] border border-white/15 rounded-md text-[11px] text-white font-medium transition-colors"
                  >
                    {bank.bankName}
                  </Link>
                ))}
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-xl p-5">
              <div className="flex items-center gap-2 text-[#34D399] font-bold mb-2">
                <FileSpreadsheet className="w-4 h-4" />
                <span>
                  {hp
                    ? `${t('banking.formFillerTitle')} · ${t('nav.redactPdf')}`
                    : isAr
                      ? 'تعبئة النماذج والحجب الفعلي'
                      : 'Form Filler & True Redaction'}
                </span>
              </div>
              <p className="text-slate-300 leading-relaxed mb-3">
                {hp
                  ? t('banking.privacyDesc')
                  : isAr
                    ? `أنشئ ${SITE_COUNTS.financialTemplates} نماذج بمقاس US Letter وA4، أو اطمس الحقول الحساسة وامسح XMP دون إنترنت.`
                    : `Build ${SITE_COUNTS.financialTemplates} printable US Letter/A4 worksheets or redact sensitive boxes and XMP metadata offline.`}
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/banking/financial-pdf-form-filler"
                  className="text-[#38BDF8] hover:text-white font-semibold inline-flex items-center gap-1"
                >
                  <span>
                    {hp ? t('banking.formFillerTitle') : isAr ? 'تعبئة النماذج' : 'Form Filler'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
                <Link
                  to="/redact-pdf"
                  className="text-[#38BDF8] hover:text-white font-semibold inline-flex items-center gap-1"
                >
                  <span>
                    {hp ? t('nav.redactPdf') : isAr ? 'حجب البيانات' : 'Privacy Redaction'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Security Architecture & Why Choose PDFQuick */}
      <section className="pq-cv-auto py-16 bg-[#F8FAFC] border-t border-b border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center mb-12">
            <div className="lg:col-span-6 text-start">
              <span className="text-xs font-bold uppercase tracking-wider text-[#2563EB] block mb-1.5">
                {hp ? hp.specsBadge : isAr ? 'بنية أصلية داخل المتصفح' : 'Browser-Native Architecture'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight mb-3">
                {t('home.whyTitle')}
              </h2>
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                {t('home.whySubtitle')}
              </p>
            </div>
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-2 shadow-xs">
                <LocalSecurityIllustration />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-start">
            <div className="pq-card p-6">
              <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center mb-4">
                <HardDrive className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-2">
                {hp?.whyCards?.[0]?.title || (isAr ? 'دون أي رفع سحابي' : 'Zero Cloud Uploads')}
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                {hp?.whyCards?.[0]?.desc ||
                  (isAr
                    ? 'يعالج PDFQuick كل بايت في ذاكرة متصفحك دون إرسال ملفاتك إلى أي خادم خارجي.'
                    : 'PDFQuick processes every byte inside your browser RAM without uploading files to external servers.')}
              </p>
            </div>

            <div className="pq-card p-6">
              <div className="w-10 h-10 rounded-xl bg-[#F5F3FF] border border-[#EDE9FE] text-[#7C3AED] flex items-center justify-center mb-4">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-2">
                {hp?.whyCards?.[1]?.title || (isAr ? 'تنفيذ فوري داخل المتصفح' : 'Fast In-Browser Execution')}
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                {hp?.whyCards?.[1]?.desc ||
                  (isAr
                    ? 'تنفيذ فوري عبر WebAssembly وWeb Workers وCanvas دون انتظار رفع أو طوابير.'
                    : 'WebAssembly, Web Workers, and HTML5 Canvas finish jobs directly on your device with no upload delay.')}
              </p>
            </div>

            <div className="pq-card p-6">
              <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] border border-[#D1FAE5] text-[#10B981] flex items-center justify-center mb-4">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-[#0F172A] mb-2">
                {hp?.whyCards?.[2]?.title || (isAr ? 'نتائج صادقة وشفافة' : 'Honest, Real Results')}
              </h3>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed">
                {hp?.whyCards?.[2]?.desc ||
                  (isAr
                    ? 'بلا وعود مضللة؛ نعرض مقارنات الأحجام الفعلية وحدود الجهاز بكل وضوح.'
                    : 'No inflated compression promises—only real byte comparisons and transparent device limits.')}
              </p>
            </div>
          </div>

          {/* International Paper Standards & Regional Document Workflows (US / UK / CA / AU) */}
          <div className="mt-8 pq-card p-6 text-start">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#0F172A]">
                  {hp?.regionalStandardsTitle ||
                    (isAr
                      ? 'متوافق مع مقاسات A4 وUS Letter ومعايير البوابات العالمية'
                      : 'US, UK, Canada & Australia Paper Standards')}
                </h3>
                <p className="text-xs sm:text-sm text-[#64748B]">
                  {hp?.aeoOutputDesc ||
                    (isAr
                      ? 'دعم ISO A4 وUS Letter وLegal للمستندات الضريبية والبنكية محلياً.'
                      : 'Local US Letter (8.5 × 11 in), Legal, and ISO A4 workflows with zero uploads.')}
                </p>
              </div>
              <Link
                to="/redact-pdf"
                className="text-xs font-semibold text-[#7C3AED] hover:underline shrink-0 inline-flex items-center gap-1"
              >
                <span>
                  {hp
                    ? t('nav.redactPdf')
                    : isAr
                      ? 'حجب المعلومات الحساسة في PDF'
                      : 'Redact Sensitive Information in PDF'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
              </Link>
            </div>

            {hp?.regionalStandards?.length ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                {hp.regionalStandards.map((item, idx) => {
                  const badgeStyles = [
                    'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]',
                    'bg-[#F5F3FF] text-[#6D28D9] border-[#DDD6FE]',
                    'bg-[#FEF2F2] text-[#B91C1C] border-[#FECACA]',
                    'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]',
                  ];
                  return (
                    <div key={item.title} className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded border mb-2 ${
                          badgeStyles[idx % badgeStyles.length]
                        }`}
                      >
                        {item.badge}
                      </span>
                      <p className="font-bold text-[#0F172A] mb-1">{item.title}</p>
                      <p className="text-[#64748B] leading-relaxed">{item.desc}</p>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] mb-2">
                    {isAr ? 'الولايات المتحدة' : 'United States'}
                  </span>
                  <p className="font-bold text-[#0F172A] mb-1">
                    {isAr ? 'ملفات US Letter والضرائب والتمويل' : 'US Letter, IRS & Mortgage Packets'}
                  </p>
                  <p className="text-[#64748B] leading-relaxed">
                    {isAr
                      ? 'دمج الكشوف، تحويل الإيصالات إلى 8.5 × 11 إنش، وطمس SSN محلياً.'
                      : 'Merge bank statements, convert photos to 8.5 × 11 in PDFs, and redact SSNs offline.'}
                  </p>
                </div>

                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-[#F5F3FF] text-[#6D28D9] border border-[#DDD6FE] mb-2">
                    {isAr ? 'المملكة المتحدة' : 'United Kingdom'}
                  </span>
                  <p className="font-bold text-[#0F172A] mb-1">
                    {isAr ? 'مقاس UK A4 والمستندات القانونية' : 'UK A4, HMRC & Solicitor Bundles'}
                  </p>
                  <p className="text-[#64748B] leading-relaxed">
                    {isAr
                      ? 'ترقيم حزم A4، إضافة علامة مائية، وضغط الملفات لحدود الرفع.'
                      : 'Paginate A4 court bundles, stamp watermarks, and compress files for UK portals.'}
                  </p>
                </div>

                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-[#FEF2F2] text-[#B91C1C] border border-[#FECACA] mb-2">
                    {isAr ? 'كندا' : 'Canada'}
                  </span>
                  <p className="font-bold text-[#0F172A] mb-1">
                    {isAr ? 'بوابات الضرائب والهجرة (IRCC)' : 'CRA, IRCC & Bilingual Docs'}
                  </p>
                  <p className="text-[#64748B] leading-relaxed">
                    {isAr
                      ? 'ضغط المسوحات لحدود بوابات IRCC وCRA وفك تشفير الإشعارات الضريبية محلياً.'
                      : 'Shrink scans for IRCC/CRA upload limits and decrypt locked tax slips locally.'}
                  </p>
                </div>

                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl">
                  <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-[#ECFDF5] text-[#047857] border border-[#A7F3D0] mb-2">
                    {isAr ? 'أستراليا' : 'Australia'}
                  </span>
                  <p className="font-bold text-[#0F172A] mb-1">
                    {isAr ? 'ملفات ATO والتأشيرات بصيغة A4' : 'ATO, myGov & Visa Applications'}
                  </p>
                  <p className="text-[#64748B] leading-relaxed">
                    {isAr
                      ? 'دمج مستندات A4، استخراج النصوص بـ OCR، ومسح البيانات الوصفية محلياً.'
                      : 'Merge A4 ID packets, run OCR on scans, and scrub PDF metadata locally.'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Honest Limits Notice */}
      <section className="pq-cv-auto py-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-start">
        <div className="pq-card p-6 sm:p-8">
          <h2 className="text-lg sm:text-xl font-bold text-[#0F172A] mb-3">
            {t('home.limitsTitle')}
          </h2>
          {hp ? (
            <>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed mb-4">
                {hp.specsSubtitle}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm text-[#64748B]">
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2">
                  <h3 className="font-bold text-[#0F172A]">{hp.limitsDesktopTitle}</h3>
                  <ul className="space-y-2">
                    {hp.limitsDesktopLines.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="p-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl space-y-2">
                  <h3 className="font-bold text-[#0F172A]">{hp.limitsMobileTitle}</h3>
                  <ul className="space-y-2">
                    {hp.limitsMobileLines.map((line) => (
                      <li key={line} className="flex items-start gap-2">
                        <CheckCircle className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="mt-4 text-xs">
                <Link to="/unlock-pdf" className="text-[#2563EB] hover:underline font-semibold">
                  {t('nav.unlockPdf')} →
                </Link>
              </div>
            </>
          ) : (
            <>
              <p className="text-xs sm:text-sm text-[#64748B] leading-relaxed mb-4">
                {isAr
                  ? 'يعتمد الأداء داخل المتصفح على معالج جهازك وسعة الذاكرة (RAM):'
                  : 'Because everything runs inside your browser sandbox, capacity scales with your device RAM:'}
              </p>
              <ul className="space-y-3 text-xs sm:text-sm text-[#64748B]">
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0F172A]">
                      {isAr ? 'حدود حجم موحدة (حارس الذاكرة 4×):' : 'Device-aware file size limits (4× memory guard):'}
                    </strong>{' '}
                    {isAr
                      ? 'حتى 150–250 MB على الحاسوب (600–1000 MB RAM عند 4×) و40–80 MB على الهاتف (160–320 MB RAM عند 4×) مطابقة تماماً لما يظهر في منطقة الإفلات لحماية استقرار التبويب.'
                      : 'Up to 150–250 MB on desktop (600–1000 MB RAM @ 4×) and 40–80 MB on mobile (160–320 MB RAM @ 4×), enforced identically in DropZone validation and pre-processing workers.'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0F172A]">
                      {isAr ? 'الصيغ المدعومة:' : 'Standard formats:'}
                    </strong>{' '}
                    {isAr
                      ? 'يعمل مع مستندات PDF القياسية (1.3 إلى 2.0) وصور JPG وPNG وWebP بمقاسات ISO A4 وUS Letter وLegal.'
                      : 'Works with standard PDF specifications (1.3 through 2.0), JPG, PNG, and WebP raster imagery across US Letter, Legal, and ISO A4 paper geometries.'}
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-[#7C3AED] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[#0F172A]">
                      {isAr ? 'الملفات المشفرة:' : 'Encrypted files:'}
                    </strong>{' '}
                    {isAr ? 'يمكن فك تشفير ملفات PDF المحمية محلياً عبر ' : 'Password-locked PDFs can be decrypted locally in your browser using '}
                    <Link to="/unlock-pdf" className="text-[#2563EB] hover:underline font-semibold">
                      {t('nav.unlockPdf')}
                    </Link>
                    {isAr
                      ? ' بإدخال كلمة المرور الصحيحة قبل المعالجة.'
                      : ' with your valid password before processing.'}
                  </span>
                </li>
              </ul>
            </>
          )}
        </div>
      </section>

      {/* Landing Page Frequently Asked Questions */}
      <FrequentlyAskedQuestions
        faqs={displayFaqs}
        title={t('home.faqsTitle')}
        idPrefix="home-faq"
        resetKey={`home-${language}`}
        className="pb-16 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8"
      />
    </div>
  );
};
