import type { AllLanguageCode } from '../../i18nConfig';
import { getLocalizedSubPath } from '../../localizedSlugs';

export type PhaseZ2CanonicalPath =
  | '/jpg-to-pdf'
  | '/png-to-pdf'
  | '/image-to-pdf'
  | '/pdf-to-jpg'
  | '/pdf-to-png'
  | '/split-pdf'
  | '/merge-pdf';

export interface LocalizedSeoCopy {
  title: string;
  description: string;
}

export interface LocalizedSeoEntry extends LocalizedSeoCopy {
  slug: string;
}

export type LocalizedSeoTable = Record<PhaseZ2CanonicalPath, LocalizedSeoEntry>;

/**
 * Single source of truth for localized slugs: every entry reads its slug
 * directly from localizedSlugs.ts (getLocalizedSubPath) instead of duplicating
 * literal slug strings inside locales/seo/*.ts.
 */
export function buildLocalizedSeoTable(
  lang: AllLanguageCode,
  entries: Record<PhaseZ2CanonicalPath, LocalizedSeoCopy>
): LocalizedSeoTable {
  const result = {} as LocalizedSeoTable;
  for (const canonicalPath of Object.keys(entries) as PhaseZ2CanonicalPath[]) {
    result[canonicalPath] = {
      slug: getLocalizedSubPath(canonicalPath, lang).replace(/^\//, ''),
      title: entries[canonicalPath].title,
      description: entries[canonicalPath].description,
    };
  }
  return result;
}
