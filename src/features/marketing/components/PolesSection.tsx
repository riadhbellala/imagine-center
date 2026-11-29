import { useLocale, useTranslations } from 'next-intl';

import { RevealHeading } from '@/components/motion/RevealHeading';
import { Reveal } from '@/components/motion/Reveal';
import { Container } from '@/components/shared/Container';
import { PageSheet } from '@/components/shared/PageSheet';
import { sectionIds } from '@/lib/config/site';
import type { Destination, HomeStat, ImageAsset, LanguageProgram } from '@/lib/types';
import { INTL_LOCALE } from '@/lib/utils/format';
import type { AppLocale } from '@/i18n/routing';

import { PolesCards } from './PolesCards';
import { StatsRow } from './StatsRow';

interface PolesSectionProps {
  languages: LanguageProgram[];
  destinations: Destination[];
  languagesImage: ImageAsset | null;
  abroadImage: ImageAsset | null;
  /** True figures, moved here from the hero as a quiet row. */
  stats: HomeStat[];
}

/** 02 — Two poles as an expanding pair (signature interaction). Split heading layout. */
export function PolesSection({
  languages,
  destinations,
  languagesImage,
  abroadImage,
  stats,
}: PolesSectionProps) {
  const ts = useTranslations('home.stats');
  const locale = useLocale() as AppLocale;
  const t = useTranslations('home.poles');
  const tl = useTranslations('home.languageNames');
  const tc = useTranslations('home.countries');
  const ti = useTranslations('home.images');
  const id = sectionIds.poles;

  return (
    <PageSheet
      id={id}
      aria-labelledby={`${id}-title`}
      curve={{ variant: 'b', className: '-start-[8%] top-[1%] h-[34%] w-[82%]' }}
    >
      <Container className="flex flex-col gap-10 md:gap-14">
        <Reveal>
          <div className="border-b border-line pb-8">
            <StatsRow
              intlLocale={INTL_LOCALE[locale]}
              stats={(['instagram', 'languages', 'levels', 'poles'] as const).flatMap((key) =>
                stats
                  .filter((stat) => stat.id === key)
                  .map((stat) => ({
                    id: stat.id,
                    value: stat.value,
                    decimals: stat.decimals,
                    suffix: stat.suffix,
                    fallback: ts('levelsValue'),
                    label: ts(stat.id),
                  })),
              )}
            />
          </div>
        </Reveal>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col items-start gap-5">
            <RevealHeading id={`${id}-title`} muted={t('muted')} strong={t('strong')} />
          </div>
          <Reveal delay={0.2}>
            <p className="max-w-[28ch] text-body text-ink-600 md:pb-2 md:text-end">{t('helper')}</p>
          </Reveal>
        </div>

        <PolesCards
          expandLabel={t('expand')}
          fallbackLabel={ti('placeholder')}
          languages={{
            title: t('languages.title'),
            teaser: t('languages.teaser'),
            description: t('languages.description'),
            facts: [
              t('languages.facts.smallGroups'),
              t('languages.facts.audience'),
              t('languages.facts.onsite'),
            ],
            languages: languages.map((language) => ({
              id: language.id,
              name: tl(language.id),
              image: language.image,
            })),
            cta: { label: t('languages.cta'), href: `/#${sectionIds.languages}` },
            image: languagesImage,
            imageAlt: ti('poleLanguages'),
          }}
          abroad={{
            title: t('abroad.title'),
            teaser: t('abroad.teaser'),
            description: t('abroad.description'),
            from: destinations[0]?.route.from ?? 'ALG',
            destinations: destinations.map((destination) => ({
              id: destination.id,
              name: tc(destination.id),
              code: destination.route.to,
              image: destination.image,
            })),
            stepsLabel: t('abroad.stepsLabel'),
            steps: [
              t('abroad.steps.orientation'),
              t('abroad.steps.file'),
              t('abroad.steps.applications'),
              t('abroad.steps.visa'),
            ],
            cta: { label: t('abroad.cta'), href: `/#${sectionIds.contact}` },
            image: abroadImage,
            imageAlt: ti('poleAbroad'),
          }}
        />
      </Container>
    </PageSheet>
  );
}
