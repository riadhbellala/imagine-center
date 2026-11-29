import { useTranslations } from 'next-intl';
import Image from 'next/image';

import { FillButton } from '@/components/motion/FillButton';
import { Reveal } from '@/components/motion/Reveal';
import { PageSheet } from '@/components/shared/PageSheet';
import { sectionIds } from '@/lib/config/site';
import type { ImageAsset } from '@/lib/types';

import { heroGreetings } from '../../lib/hero-greetings';
import { HeroStage, type HeroGreetingView } from './HeroStage';

interface HeroSectionProps {
  photo: ImageAsset | null;
  students: ImageAsset | null;
}

/**
 * 01 — "The portal" (max 6 elements): eyebrow, flag selector, giant greeting, blue portal with
 * the students, one sentence (the h1), actions. HeroStage is the single client orchestrator.
 */
export function HeroSection({ photo, students }: HeroSectionProps) {
  const t = useTranslations('home.hero');
  const tn = useTranslations('home.languageNames');
  const ts = useTranslations('home.stats');
  const ti = useTranslations('home.images');
  const id = sectionIds.hero;

  const greetings: HeroGreetingView[] = heroGreetings.map((greeting) => ({
    ...greeting,
    name: tn(greeting.id),
    lower: t(`langLower.${greeting.id}`),
    cta: t(`ctaCourses.${greeting.id}`),
    announce: t('announceGreeting', {
      word: greeting.word,
      language: t(`langLower.${greeting.id}`),
    }),
  }));

  return (
    <>
      <PageSheet id={id} aria-labelledby={`${id}-title`} className="overflow-clip p-0!">
        <HeroStage
          greetings={greetings}
          photo={photo}
          students={students}
          labels={{
            eyebrow: t('eyebrowSchool'),
            sayIn: t('sayIn'),
            pickGroup: t('pickLabel'),
            sentence: t('sentence'),
            sentenceId: `${id}-title`,
            test: t('ctaPrimary'),
            coursesHref: `/#${sectionIds.languages}`,
            chipGroups: t('chipGroups'),
            chipLevels: ts('levelsValue'),
            photoAlt: ti('hero'),
            studentsAlt: ti('heroStudents'),
            captionMuted: t('muted'),
            captionStrong: t('strong'),
            captionSub: t('captionSub'),
            discover: t('discover'),
            discoverHref: `/#${sectionIds.whyImagine}`,
          }}
        />
      </PageSheet>

      {/* Without the pin (phones, tablets, short screens, reduced motion): the photo as a card. */}
      {photo ? (
        <Reveal className="pin:hidden">
          <div className="relative aspect-[4/3] overflow-hidden rounded-sheet sm:aspect-[16/9]">
            <Image src={photo.src} alt={ti('hero')} fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-linear-to-t from-ink-900/70 via-transparent to-transparent" />
            <div className="absolute start-6 bottom-6 flex max-w-lg flex-col items-start gap-3 text-surface md:start-10 md:bottom-10">
              <p className="text-h3 tracking-[-0.02em]">
                <span className="text-surface/55">{t('muted')}</span> {t('strong')}
              </p>
              <p className="text-body text-surface/80">{t('captionSub')}</p>
              <FillButton href={`/#${sectionIds.whyImagine}`} variant="light" size="md" arrow>
                {t('discover')}
              </FillButton>
            </div>
          </div>
        </Reveal>
      ) : null}
    </>
  );
}
