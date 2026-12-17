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

export interface GuideSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  toolLink?: {
    label: string;
    to: string;
  };
}

export interface GuideLocalizedArticle {
  title: string;
  description: string;
  h1: string;
  categoryLabel: string;
  openingOutcome: string[];
  sections: GuideSection[];
  cannotDoHeading: string;
  cannotDoItems: string[];
  testedHeading: string;
  testedSummary: string;
  testedSteps: string[];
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
  status: 'published' | 'pending_todo';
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
