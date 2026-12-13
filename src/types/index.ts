import type { AllLanguageCode } from '../lib/i18nConfig';

export type ToolId =
  | 'merge-pdf'
  | 'split-pdf'
  | 'compress-pdf'
  | 'images-to-pdf'
  | 'pdf-to-images'
  | 'rotate-pdf'
  | 'delete-pdf-pages'
  | 'reorder-pdf-pages'
  | 'add-page-numbers'
  | 'watermark-pdf'
  | 'ocr-pdf'
  | 'edit-pdf-metadata'
  | 'unlock-pdf'
  | 'protect-pdf'
  | 'sign-pdf'
  | 'extract-pdf-pages'
  | 'crop-pdf'
  | 'header-footer-pdf'
  | 'fill-pdf-form'
  | 'compare-pdfs'
  | 'repair-pdf'
  | 'markdown-to-pdf'
  | 'edit-pdf';

export type ToolCategory = 'organize' | 'optimize' | 'convert' | 'edit';

export interface ToolMeta {
  id: ToolId;
  name: string;
  seoH1?: string;
  primaryKeyword?: string;
  shortDescription: string;
  tagline: string;
  iconName: string;
  path: string;
  category: ToolCategory;
  badge?: string;
  acceptTypes: string;
  supportsMultiple: boolean;
  metaTitle: string;
  metaDescription: string;
  schemaType: 'WebApplication' | 'SoftwareApplication';
  keywords: string[];
}

export interface ProcessingFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  pageCount?: number;
  previewUrl?: string;
  width?: number;
  height?: number;
  rotation?: number;
  error?: string;
}

export type ProcessingStatus = 'idle' | 'processing' | 'success' | 'error';

export interface ProcessingResult {
  blob: Blob;
  downloadName: string;
  fileSize: number;
  originalSize?: number;
  pageCount?: number;
  itemCount?: number;
  previewUrl?: string;
  message?: string;
  alreadyCompressed?: boolean;
}

export interface BatchProgressItem {
  id: string;
  name: string;
  size?: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  progress?: number; // 0-100
  detail?: string;
}

export type SplitMode = 'range' | 'all' | 'chunk';

export interface SplitOptions {
  mode: SplitMode;
  pageRange: string; // e.g. "1-3, 5"
  chunkSize: number; // e.g. every 2 pages
}

export type CompressLevel = 'recommended' | 'extreme' | 'lossless' | 'flatten';

export interface CompressOptions {
  level: CompressLevel;
  language?: AllLanguageCode;
}

export type PageSizeOption = 'a4' | 'letter' | 'fit';
export type PageOrientationOption = 'portrait' | 'landscape' | 'auto';
export type MarginOption = 'none' | 'small' | 'large';

export interface ImagesToPdfOptions {
  pageSize: PageSizeOption;
  orientation: PageOrientationOption;
  margin: MarginOption;
}

export type ImageFormatOption = 'image/png' | 'image/jpeg';

export interface PdfToImagesOptions {
  format: ImageFormatOption;
  scale: number; // 1.5, 2.0, 3.0
  quality: number; // 0.8 to 1.0 for jpeg
  pageSelection: 'all' | 'range';
  pageRange: string;
}

export type RotateAngle = 90 | 180 | 270;

export interface RotateOptions {
  angle: RotateAngle;
  pageSelection: 'all' | 'range';
  pageRange: string;
}

export interface DeletePagesOptions {
  pageRange: string;
}

export type ExtractOutputMode = 'single-pdf' | 'separate-zip';

export interface ExtractPagesOptions {
  pageRange: string;
  outputMode: ExtractOutputMode;
}

export type CropUnit = 'pt' | 'percent';

export interface CropPdfOptions {
  unit: CropUnit;
  top: number;
  right: number;
  bottom: number;
  left: number;
  pageSelection: 'all' | 'range';
  pageRange: string;
  language?: AllLanguageCode;
}

export interface ReorderPagesOptions {
  pageOrder: number[]; // 1-based original page numbers in desired output order
}

export type PageNumberPosition =
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'
  | 'top-center'
  | 'top-right'
  | 'top-left';

export type PageNumberFormat = 'number' | 'page_n' | 'page_n_of_total';

export interface AddPageNumbersOptions {
  position: PageNumberPosition;
  format: PageNumberFormat;
  startNumber: number;
  skipFirstPage: boolean;
  fontSize: number;
  language?: AllLanguageCode;
}

export interface HeaderFooterPdfOptions {
  headerLeft: string;
  headerCenter: string;
  headerRight: string;
  footerLeft: string;
  footerCenter: string;
  footerRight: string;
  fontSize: number;
  margin: number;
  skipFirstPage: boolean;
  pageSelection: 'all' | 'range';
  pageRange: string;
  dateText?: string;
  language?: AllLanguageCode;
}

export type WatermarkPosition = 'diagonal' | 'center' | 'tiled';
export type WatermarkColor = 'slate' | 'red' | 'blue';

export interface WatermarkOptions {
  text: string;
  opacity: number; // 0.15 to 0.65
  fontSize: number; // 28 to 64
  position: WatermarkPosition;
  color: WatermarkColor;
  pageSelection: 'all' | 'range';
  pageRange: string;
  language?: AllLanguageCode;
}

export type BankingServiceStatus = 'active';

export interface BankingServiceMeta {
  id: string;
  number: number;
  name: string;
  shortDescription: string;
  status: BankingServiceStatus;
  primaryPath: string;
  linkedToolIds: ToolId[];
  secondaryLinks?: { label: string; path: string }[];
  usUseCases: string[];
  keywords: string[];
}

export type UsBankSlug = 'chase' | 'bank-of-america' | 'wells-fargo' | 'citi' | 'us-bank';

export interface UsBankGuide {
  slug: UsBankSlug;
  path: string;
  bankName: string;
  legalEntityNote: string;
  headline: string;
  metaTitle: string;
  metaDescription: string;
  overview: string;
  commonStatementTasks: string[];
  recommendedWorkflows: {
    title: string;
    description: string;
    toolPath: string;
    toolLabel: string;
  }[];
  viewerUnlockTip: string;
  faqs: { question: string; answer: string }[];
}

export type FinancialTemplateId =
  | 'personal-financial-information'
  | 'income-and-expense-statement'
  | 'monthly-budget'
  | 'business-financial-information'
  | 'beneficiary-information';

export interface FinancialTemplateField {
  key: string;
  label: string;
  type: 'text' | 'currency' | 'number' | 'date' | 'select' | 'textarea' | 'percentage';
  required: boolean;
  examplePlaceholder: string;
  sensitivity: 'standard' | 'pii-caution';
  options?: string[];
  validationNote?: string;
}

export interface FinancialTemplateSection {
  id: string;
  title: string;
  description: string;
  fields: FinancialTemplateField[];
}

export interface FinancialTemplateMeta {
  id: FinancialTemplateId;
  name: string;
  shortSummary: string;
  targetAudience: string;
  paperStandard: string;
  recommendedCompanionTools: { label: string; path: string }[];
  sections: FinancialTemplateSection[];
  disclaimer: string;
}

export type OcrLanguageCode =
  | 'eng'
  | 'ara'
  | 'spa'
  | 'fra'
  | 'deu'
  | 'eng+ara'
  | 'eng+spa'
  | 'eng+fra';

export type OcrMode = 'hybrid' | 'force-ocr';

export interface OcrWordBox {
  text: string;
  xPct: number;
  yPct: number;
  widthPct: number;
  heightPct: number;
  confidence: number;
}

export interface OcrPageResult {
  pageNumber: number;
  source: 'ocr' | 'embedded-text';
  text: string;
  confidence: number | null;
  wordCount: number;
  characterCount: number;
  words: OcrWordBox[];
  widthPt: number;
  heightPt: number;
}

export interface OcrPdfOptions {
  language: OcrLanguageCode;
  mode: OcrMode;
  scale: number; // 1.5 or 2.0
  pageSelection: 'all' | 'range';
  pageRange: string;
}

export interface OcrPdfResult {
  pages: OcrPageResult[];
  combinedText: string;
  searchablePdfBlob: Blob;
  searchablePdfFilename: string;
  textFilename: string;
  totalProcessedPages: number;
  ocrPageCount: number;
  embeddedTextPageCount: number;
  averageConfidence: number | null;
  totalWords: number;
  totalCharacters: number;
  durationMs: number;
}

export interface PdfMetadataValues {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string; // YYYY-MM-DDTHH:mm local datetime or ''
  modificationDate: string; // YYYY-MM-DDTHH:mm local datetime or ''
  hasXmpStream: boolean;
  pageCount: number;
}

export interface EditPdfMetadataOptions {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  creationDate: string; // YYYY-MM-DDTHH:mm local datetime or ''
  modificationDate: string; // YYYY-MM-DDTHH:mm local datetime or ''
  updateModificationToNow: boolean;
  stripXmpMetadata: boolean;
  showTitleInWindowBar: boolean;
}

export type PdfEncryptionStatus = 'password-required' | 'owner-locked' | 'unencrypted';

export interface UnlockPdfInspection {
  status: PdfEncryptionStatus;
  encrypted: boolean;
  requiresPassword: boolean;
  pdfVersion?: string;
  pageCount?: number;
}

export interface ProtectPdfOptions {
  userPassword: string;
  ownerPassword?: string;
  allowPrint: boolean;
  allowExtract: boolean;
  language?: AllLanguageCode;
}

export interface SignaturePlacement {
  id: string;
  pageNumber: number;
  xRatio: number;
  yRatio: number;
  widthRatio: number;
  heightRatio: number;
}

export interface SignPdfOptions {
  signatureDataUrl: string;
  placements: SignaturePlacement[];
  language?: AllLanguageCode;
}

export type PdfFormFieldKind = 'text' | 'checkbox' | 'dropdown' | 'option-list' | 'radio';

export interface InspectedPdfFormField {
  name: string;
  kind: PdfFormFieldKind;
  value: string;
  checked: boolean;
  options: string[];
  multiline: boolean;
  readOnly: boolean;
}

export interface FillPdfFormOptions {
  values: Record<string, string | boolean | string[]>;
  flattenForm: boolean;
  language?: AllLanguageCode;
}

export interface ComparePdfOptions {
  language?: AllLanguageCode;
}

export interface CompareDiffLine {
  type: 'same' | 'added' | 'removed';
  text: string;
}

export interface ComparePageDiffResult {
  pageNumber: number;
  status: 'identical' | 'modified' | 'added-in-b' | 'removed-in-a';
  addedLines: number;
  removedLines: number;
  lines: CompareDiffLine[];
}

export interface ComparePdfReport {
  pageCountA: number;
  pageCountB: number;
  maxPages: number;
  modifiedPages: number;
  identicalPages: number;
  totalAddedLines: number;
  totalRemovedLines: number;
  pages: ComparePageDiffResult[];
}

export type RepairPdfMode = 'qpdf-recover' | 'qpdf-linearize' | 'pdflib-rebuild';

export interface RepairPdfOptions {
  mode: RepairPdfMode;
  language?: AllLanguageCode;
}

export interface RepairPdfDiagnosticReport {
  mode: RepairPdfMode;
  exitCode: number;
  warningsCount: number;
  warnings: string[];
  pdfVersion?: string;
}

export type TextPdfInputFormat = 'markdown' | 'html' | 'plain';
export type TextPdfPaperSize = 'letter' | 'a4';
export type TextPdfMarginPreset = 'normal' | 'compact' | 'wide';

export interface MarkdownToPdfOptions {
  content: string;
  inputFormat: TextPdfInputFormat;
  paperSize: TextPdfPaperSize;
  marginPreset: TextPdfMarginPreset;
  fontSize: number;
  documentTitle?: string;
  includePageNumbers: boolean;
  language?: AllLanguageCode;
}

export type EditPdfLayerKind =
  | 'text'
  | 'highlight'
  | 'rect'
  | 'circle'
  | 'line'
  | 'draw'
  | 'image';

export interface EditPdfPointRatio {
  xRatio: number;
  yRatio: number;
}

export interface EditPdfOverlayLayer {
  id: string;
  kind: EditPdfLayerKind;
  pageNumber: number;
  xRatio: number;
  yRatio: number;
  widthRatio: number;
  heightRatio: number;
  color: string;
  opacity?: number;
  strokeWidth?: number;
  filled?: boolean;
  text?: string;
  fontSize?: number;
  points?: EditPdfPointRatio[];
  imageDataUrl?: string;
  label?: string;
}

export interface EditPdfOptions {
  layers: EditPdfOverlayLayer[];
  language?: AllLanguageCode;
}

