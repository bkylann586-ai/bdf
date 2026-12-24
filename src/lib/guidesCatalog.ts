import { GUIDES_BATCH_1 } from './guidesBatch1.ts';
import { GUIDES_BATCH_2 } from './guidesBatch2.ts';
import type {
  GuideBuildReportEntry,
  GuideLocalizedArticle,
  GuideSlug,
  GuideSpec,
  GuidesBuildReport,
} from './guidesTypes.ts';

export const ALL_GUIDES: GuideSpec[] = [...GUIDES_BATCH_1, ...GUIDES_BATCH_2];

export const FORBIDDEN_GUIDE_CLAIM_PATTERNS: RegExp[] = [
  /\bbest\b/i,
  /\bfastest\b/i,
  /100\s*%/i,
  /\bguaranteed?\b/i,
  /\bunlimited\b/i,
  /\bunbreakable\b/i,
  /\bcompletely\s+(safe|secure|private|removed|gone|destroyed)\b/i,
  /\btotally\s+(safe|secure|private|removed|gone|destroyed)\b/i,
  /\bzero\s+risk\b/i,
  /\bnever\s+fails\b/i,
  /\bevery\s+byte\b/i,
  /\bliterally\s+cease\b/i,
  /\bimpossible\s+to\b/i,
  /\bfoolproof\b/i,
  /\bnothing\s+(remains|is\s+left)\b/i,
  /\balways\s+(works|keeps|hides|protects|clears|preserves|removes)\b/i,
  /الأفضل/,
  /الافضل/,
  /الأسرع/,
  /الاسرع/,
  /مضمون(?:ة)?/,
  /بلا\s*حدود/,
  /آمن\s+تمام(?:اً|ا)/,
  /أمان\s+مطلق/,
  /حماية\s+مطلقة/,
  /(?<![\p{L}\p{N}])جذري(?:اً|ا)(?![\p{L}\p{N}])/u,
  /كل\s+بايت/,
  /لا\s+يبقى\s+شيء/,
  /(?<![\p{L}\p{N}])دائم(?:اً|ا)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])كلي(?:اً|ا)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])مطلق(?:اً|ا)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])تمام(?:اً|ا)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])نهائي(?:اً|ا)(?![\p{L}\p{N}])/u,
  /(?<![\p{L}\p{N}])يستحيل(?![\p{L}\p{N}])/u,
  /بلا\s+أي\s+خطأ/,
  /لا\s+يغادر\s+(?:أبداً|ابدا)/,
];

export function hasUnresolvedGuideTodo(guide: GuideSpec): boolean {
  if (guide.pendingTodos.length > 0) return true;
  const serialized = JSON.stringify({
    en: guide.en,
    ar: guide.ar,
  });
  return /\bTODO\b/i.test(serialized);
}

export function isGuidePublishable(guide: GuideSpec): boolean {
  return guide.reviewed === true && !hasUnresolvedGuideTodo(guide);
}

export function resolveGuideImageSrc(slug: GuideSlug, filename: string): string {
  const cleanName = filename.trim().replace(/^\/+/, '');
  return `/guides/${slug}/${cleanName}`;
}

export const PUBLISHED_GUIDES: GuideSpec[] = ALL_GUIDES.filter((g) => isGuidePublishable(g));
export const PENDING_GUIDES: GuideSpec[] = ALL_GUIDES.filter((g) => !isGuidePublishable(g));

export function getGuideBySlug(slug: string): GuideSpec | undefined {
  return ALL_GUIDES.find((g) => g.slug === slug);
}

export function getGuidePublishedPaths(): string[] {
  return PUBLISHED_GUIDES.map((g) => `/guides/${g.slug}`);
}

export function getGuidePendingPaths(): string[] {
  return PENDING_GUIDES.map((g) => `/guides/${g.slug}`);
}

export function collectGuideArticleText(article: GuideLocalizedArticle): string {
  const parts: string[] = [
    article.h1,
    article.directAnswer,
    ...article.openingOutcome,
    ...article.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.bullets || []),
      ...(s.image?.caption ? [s.image.caption] : []),
    ]),
    article.cannotDoHeading,
    ...article.cannotDoItems,
    article.testedHeading,
    article.testedSummary,
    ...article.testedSteps,
    ...(article.manualTested
      ? [
          article.manualTested.heading,
          article.manualTested.summary,
          ...article.manualTested.steps,
        ]
      : []),
    ...article.faqs.flatMap((f) => [f.question, f.answer]),
  ];
  return parts.join(' ').replace(/\s+/g, ' ').trim();
}

export function countGuideWords(article: GuideLocalizedArticle): number {
  const text = collectGuideArticleText(article);
  if (!text) return 0;
  return text.split(/\s+/).filter(Boolean).length;
}

export function getGuidesBuildReport(generatedAt = new Date().toISOString().slice(0, 10)): GuidesBuildReport {
  const pendingGuides: GuideBuildReportEntry[] = PENDING_GUIDES.map((guide) => {
    const hasTodos = hasUnresolvedGuideTodo(guide);
    const missingItems = [
      ...(!guide.reviewed ? ['Editorial review required (reviewed: false -> true)'] : []),
      ...guide.pendingTodos,
    ];
    return {
      id: guide.id,
      slug: guide.slug,
      reviewed: guide.reviewed,
      status: hasTodos ? 'pending_todo' : 'pending_review',
      noindex: true,
      wordCountEn: countGuideWords(guide.en),
      wordCountAr: countGuideWords(guide.ar),
      missingItems,
    };
  });

  return {
    generatedAt,
    totalGuides: ALL_GUIDES.length,
    publishedCount: PUBLISHED_GUIDES.length,
    pendingCount: PENDING_GUIDES.length,
    publishedSlugs: PUBLISHED_GUIDES.map((g) => g.slug),
    pendingGuides,
  };
}

export function findForbiddenClaimMatches(text: string): string[] {
  const hits: string[] = [];
  for (const pattern of FORBIDDEN_GUIDE_CLAIM_PATTERNS) {
    const match = text.match(pattern);
    if (match) hits.push(match[0]);
  }
  return hits;
}

export type { GuideSpec, GuideSlug, GuideLocalizedArticle };
