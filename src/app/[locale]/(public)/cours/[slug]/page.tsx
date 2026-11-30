import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getTranslations } from 'next-intl/server';

import { CourseView } from '@/features/courses/components/CourseView';
import { loadCourse } from '@/features/courses/lib/load-course';
import { ALL_SLUGS } from '@/features/courses/lib/slugs';

/** The header must arrive with the navigation (no fallback) for the card to morph into it. */
export const instant = false;

export function generateStaticParams() {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/[locale]/cours/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const data = await loadCourse(slug);
  if (!data) return {};
  const t = await getTranslations('courses');
  const tc = await getTranslations('home.catalog');
  const language = tc(`nameLower.${data.course.languageId}`);
  return { title: t('meta.title', { language }), description: t('meta.description', { language }) };
}

/** Direct visit / refresh / shared link: the same course view as a full page (no morph). */
export default async function CoursePage({ params }: PageProps<'/[locale]/cours/[slug]'>) {
  const { slug } = await params;
  const data = await loadCourse(slug);
  if (!data) notFound();
  return <CourseView {...data} />;
}
