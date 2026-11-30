import { Suspense } from 'react';
import { useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';
import { PageSheet } from '@/components/shared/PageSheet';
import { PlacementTestBand } from '@/features/marketing/components/PlacementTestBand';
import type { CourseGroup, CourseInfo, ImageAsset, LanguageProgram, Teacher } from '@/lib/types';

import { useLandmarkCards } from '../lib/useLandmarkCards';
import { CardsReveal } from './CardsReveal';
import { CourseExplorer } from './CourseExplorer';
import { CourseFaq } from './CourseFaq';
import { CourseHeader } from './CourseHeader';
import { IncludedBento } from './IncludedBento';
import { KeyFacts } from './KeyFacts';
import { LandmarkCard } from './LandmarkCard';

export interface CourseViewData {
  course: CourseInfo;
  groups: CourseGroup[];
  teachers: Teacher[];
  languages: LanguageProgram[];
  testImage: ImageAsset | null;
}

/**
 * The course page: header (the expanded card — the morph target) → essentials, level path,
 * groups → test band → included + FAQ → the other languages.
 */
export function CourseView({ course, groups, teachers, languages, testImage }: CourseViewData) {
  const t = useTranslations('courses');
  const tc = useTranslations('home.catalog');
  const tn = useTranslations('home.languageNames');
  const id = course.languageId;
  const name = tn(id);
  const others = useLandmarkCards(languages.filter((l) => l.id !== id));

  return (
    <>
      <CourseHeader
        course={course}
        labels={{
          back: t('back'),
          name,
          light: tc('light'),
          intro: t(`intro.${id}`),
          seeGroups: t('seeGroups'),
          test: t('testLink', { language: tc(`nameLower.${id}`) }),
          landmarkAlt: tc(`landmarks.${id}`),
        }}
      />

      {/* Fades up once the card → header morph has landed. */}
      <Reveal delay={1.05} duration={0.9} blur={0}>
        <PageSheet aria-label={t('facts.title')}>
          <div className="container-content flex flex-col gap-14">
            <KeyFacts course={course} />
            <Suspense>
              <CourseExplorer groups={groups} teachers={teachers} languageName={name} />
            </Suspense>
          </div>
        </PageSheet>
      </Reveal>

      <PlacementTestBand image={testImage} anchorId={`test-${course.slug}`} />

      <PageSheet aria-label={t('included.title')}>
        <div className="container-content flex flex-col gap-16">
          <IncludedBento />
          <CourseFaq />
        </div>
      </PageSheet>

      <PageSheet aria-label={t('others')} className="overflow-x-clip">
        <div className="container-content flex flex-col gap-8">
          <h2 className="text-h2 text-ink-900">{t('others')}</h2>
          <CardsReveal className="grid gap-x-5 gap-y-8 pt-16 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((card, index) => (
              <LandmarkCard
                key={card.id}
                item={card}
                index={index}
                labels={{ cta: tc('cta'), featured: tc('featured'), schedule: tc('scheduleLabel') }}
              />
            ))}
          </CardsReveal>
        </div>
      </PageSheet>
    </>
  );
}
