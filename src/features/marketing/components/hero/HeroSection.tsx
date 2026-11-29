import { useTranslations } from 'next-intl';
import { useLocale } from 'next-intl';
import Image from 'next/image';

import { SplitText } from '@/components/motion/SplitText';
import { Reveal } from '@/components/motion/Reveal';
import { FillButton } from '@/components/motion/FillButton';
import { PageSheet } from '@/components/shared/PageSheet';
import type { AppLocale } from '@/i18n/routing';
import { sectionIds } from '@/lib/config/site';
import type { HomeStat, ImageAsset } from '@/lib/types';

import { heroPairs } from '../../lib/hero-pairs';
import { HeroStage, type HeroPairView } from './HeroStage';
import { HeroStats } from './HeroStats';

interface HeroSectionProps {
  stats: HomeStat[];
  photo: ImageAsset | null;
}

/**
 * 01 — "From the dream to the center". Static copy is rendered here; HeroStage (the one client
 * orchestrator) runs the board, the arch, the flight and the scroll morph.
 */
export function HeroSection({ stats, photo }: HeroSectionProps) {
  const t = useTranslations('home.hero');
  const tn = useTranslations('home.languageNames');
  const tc = useTranslations('home.catalog');
  const ts = useTranslations('home.stats');
  const ti = useTranslations('home.images');
  const locale = useLocale() as AppLocale;
  const id = sectionIds.hero;
  const mutedWords = t('muted').split(' ').length;

  const pairs: HeroPairView[] = heroPairs.map((pair) => ({
    ...pair,
    name: tn(pair.id),
    board: t(`pairs.${pair.id}.board`),
    city: t(`pairs.${pair.id}.city`),
    cta: t(`ctaCourses.${pair.id}`),
    announce: t('announce', {
      language: t(`pairs.${pair.id}.spoken`),
      city: t(`pairs.${pair.id}.cityName`),
    }),
    alt: tc(`landmarks.${pair.id}`),
  }));

  const headline = (
    <h1
      id={`${id}-title`}
      className="text-[clamp(3rem,6.2vw,6.25rem)] leading-[0.92] font-medium tracking-[-0.045em] text-ink-900 rtl:tracking-normal"
    >
      <span className="sr-only">
        {t('muted')} {t('strong')}
      </span>
      <span aria-hidden="true" className="block text-ink-400">
        <SplitText text={t('muted')} trigger="mount" delay={0.1} />
      </span>
      <span aria-hidden="true" className="block">
        <SplitText text={t('strong')} trigger="mount" delay={0.1 + mutedWords * 0.06 + 0.08} />
      </span>
    </h1>
  );

  return (
    <PageSheet
      id={id}
      aria-labelledby={`${id}-title`}
      className="overflow-clip pt-28! md:pt-32! pin:pt-0!"
    >
      <HeroStage
        headline={headline}
        paragraph={t('text')}
        pairs={pairs}
        photo={photo}
        labels={{
          learn: t('board.learn'),
          go: t('board.go'),
          pick: t('pick'),
          pickGroup: t('pickLabel'),
          test: t('ctaPrimary'),
          coursesHref: `/#${sectionIds.languages}`,
          batna: t('batna'),
          photoAlt: ti('hero'),
          caption: t('caption'),
          discover: t('discover'),
          discoverHref: `/#${sectionIds.whyImagine}`,
          level: t('level'),
          groups: t('groups'),
          levels: ts('levelsValue'),
        }}
      />

      <div className="mt-16 flex flex-col gap-10 pin:mt-12">
        <HeroStats
          locale={locale}
          stats={stats.map((stat) => ({
            id: stat.id,
            value: stat.value,
            decimals: stat.decimals,
            suffix: stat.suffix,
            fallback: ts('levelsValue'),
            label: ts(stat.id),
          }))}
        />

        {/* Without the pin (phones, tablets, reduced motion) the photo is its own card. */}
        {photo ? (
          <Reveal className="pin:hidden">
            <div className="relative aspect-[4/3] overflow-hidden rounded-tile sm:aspect-[16/9]">
              <Image src={photo.src} alt={ti('hero')} fill sizes="100vw" className="object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-ink-900/65 via-transparent to-transparent" />
              <div className="absolute start-5 bottom-5 flex max-w-md flex-col items-start gap-3 text-surface md:start-8 md:bottom-8">
                <p className="text-h3 tracking-[-0.02em]">{t('caption')}</p>
                <FillButton href={`/#${sectionIds.whyImagine}`} variant="light" size="md" arrow>
                  {t('discover')}
                </FillButton>
              </div>
            </div>
          </Reveal>
        ) : null}
      </div>
    </PageSheet>
  );
}
