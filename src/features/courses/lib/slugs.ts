import type { LanguageProgram } from '@/lib/types';

type LanguageId = LanguageProgram['id'];

/** Course URL slugs (same in both locales). */
export const COURSE_SLUGS: Record<LanguageId, string> = {
  english: 'anglais',
  french: 'francais',
  german: 'allemand',
  spanish: 'espagnol',
  turkish: 'turc',
};

export const ALL_SLUGS = Object.values(COURSE_SLUGS);

export function slugFor(id: LanguageId): string {
  return COURSE_SLUGS[id];
}

export function languageForSlug(slug: string): LanguageId | null {
  const entry = Object.entries(COURSE_SLUGS).find(([, value]) => value === slug);
  return entry ? (entry[0] as LanguageId) : null;
}

export function courseHref(id: LanguageId): string {
  return `/cours/${COURSE_SLUGS[id]}`;
}
