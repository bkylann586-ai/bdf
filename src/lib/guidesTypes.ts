import type { FaqSchemaItem } from './faqSchema';

export type GuideBatch1Slug =
  | 'merge-pdf-without-uploading'
  | 'compress-pdf-keep-text'
  | 'jpg-to-pdf-step-by-step'
  | 'password-protect-pdf-limits'
  | 'redact-pdf-what-happens'
  | 'local-vs-cloud-pdf-tools';

export type GuideBatch2Slug =
  | 'financial-documents-privacy'
  | 'split-large-pdf'
  | 'repair-damaged-pdf'
  | 'extract-pages-from-pdf'
  | 'rotate-reorder-pdf-pages'
  | 'arabic-ocr-pdf-limits';

export type GuideSlug = GuideBatch1Slug | GuideBatch2Slug;

export interface GuideSectionImage {
  /** Filename inside public/guides/{slug}/{filename} */
  filename: string;
  /** Descriptive localized alt text */
  alt: string;
  /** Optional localized caption under the screenshot */
  caption?: string;
  /** Optional intrinsic dimensions to avoid layout shift */
  width?: number;
  height?: number;
}

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  image?: GuideSectionImage;
  toolLink?: {
    label: string;
    to: string;
  };
}

export interface GuideManualTestedSection {
  heading: string;
  summary: string;
  steps: string[];
}

export interface GuideLocalizedArticle {
  title: string;
  description: string;
  h1: string;
  categoryLabel: string;
  openingOutcome: string[];
  /** Concise answer-first summary shown immediately below the guide H1. */
  directAnswer: string;
  sections: GuideSection[];
  cannotDoHeading: string;
  cannotDoItems: string[];
  testedHeading: string;
  testedSummary: string;
  testedSteps: string[];
  /** Optional manual hands-on test findings added ONLY when provided by reviewer */
  manualTested?: GuideManualTestedSection;
  faqs: FaqSchemaItem[];
}

export interface GuideRelatedTool {
  path: string;
  labelEn: string;
  labelAr: string;
}

export interface GuideSpec {
  id: number;
  slug: GuideSlug;
  batch: 1 | 2;
  /** Editorial sign-off flag (defaults to false; must be manually set to true to publish & index) */
  reviewed: boolean;
  publishedAt: string;
  updatedAt: string;
  authorEn: string;
  authorAr: string;
  /**
   * Any unresolved screenshot/benchmark requirement formatted as `TODO: ...`.
   * Never rendered to visitors; triggers `noindex, nofollow`, excludes the guide
   * from sitemaps, `/guides` index, and footer links, and emits in the build report.
   */
  pendingTodos: string[];
  relatedTools: GuideRelatedTool[];
  en: GuideLocalizedArticle;
  ar: GuideLocalizedArticle;
}

export interface GuideBuildReportEntry {
  id: number;
  slug: GuideSlug;
  reviewed: boolean;
  status: 'published' | 'pending_review' | 'pending_todo';
  noindex: boolean;
  wordCountEn: number;
  wordCountAr: number;
  missingItems: string[];
}

export interface GuidesBuildReport {
  generatedAt: string;
  totalGuides: number;
  publishedCount: number;
  pendingCount: number;
  publishedSlugs: GuideSlug[];
  pendingGuides: GuideBuildReportEntry[];
}
