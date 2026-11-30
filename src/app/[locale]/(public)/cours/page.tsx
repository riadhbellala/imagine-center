import type { Metadata } from 'next';
import { useTranslations } from 'next-intl';
import { getTranslations } from 'next-intl/server';

import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { FillButton } from '@/components/motion/FillButton';
import { Container } from '@/components/shared/Container';
import { PageSheet } from '@/components/shared/PageSheet';
import { CoursesGrid } from '@/features/courses/components/CoursesGrid';
import { useLandmarkCards } from '@/features/courses/lib/useLandmarkCards';
import { PlacementTestBand } from '@/features/marketing/components/PlacementTestBand';
import { getCourses, getHomeImages } from '@/lib/data';
import { sectionIds } from '@/lib/config/site';
import type { CourseInfo, ImageAsset } from '@/lib/types';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('courses.index');
  return { title: t('metaTitle'), description: t('metaDescription') };
}

/** /cours — every language as a Landmark card (each opens its course with the morph). */
export default async function CoursesPage() {
  const [courses, images] = await Promise.all([getCourses(), getHomeImages()]);
  return <CoursesIndex courses={courses} testImage={images.test} />;
}

function CoursesIndex({
  courses,
  testImage,
}: {
  courses: CourseInfo[];
  testImage: ImageAsset | null;
}) {
  const t = useTranslations('courses.index');
  const tb = useTranslations('common.brand');
  const tc = useTranslations('home.catalog');
  const cards = useLandmarkCards(courses.map((c) => c.program)).map((card, index) => ({
    ...card,
    audiences: courses[index]?.audiences ?? [],
  }));

  return (
    <>
      <PageSheet aria-labelledby="cours-title" className="mt-16 overflow-x-clip md:mt-20">
        <Container className="flex flex-col gap-12">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <RevealHeading as="h1" id="cours-title" muted={t('muted')} strong={t('strong')} />
            <Reveal delay={0.2}>
              <p className="max-w-[30ch] text-body-lg text-ink-600 md:text-end">{tb('tagline')}</p>
            </Reveal>
          </div>
          <CoursesGrid
            cards={cards}
            labels={{ cta: tc('cta'), featured: tc('featured'), schedule: tc('scheduleLabel') }}
          />
        </Container>
      </PageSheet>
      <PlacementTestBand image={testImage} />
      <PageSheet aria-label={t('booking')}>
        <Container className="flex justify-center">
          <FillButton href={`/#${sectionIds.contact}`} variant="outline" arrow>
            {t('booking')}
          </FillButton>
        </Container>
      </PageSheet>
    </>
  );
}
