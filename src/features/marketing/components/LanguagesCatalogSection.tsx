import { useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { Container } from '@/components/shared/Container';
import { PageSheet } from '@/components/shared/PageSheet';
import { sectionIds } from '@/lib/config/site';
import type { LanguageProgram } from '@/lib/types';

import { LanguagesCarousel } from './LanguagesCarousel';
import type { LanguagePosterData } from './LanguagePosterCard';

interface LanguagesCatalogSectionProps {
  languages: LanguageProgram[];
}

/** 03 — Languages carousel of poster cards (the landmark is the subject). The sheet clips x. */
export function LanguagesCatalogSection({ languages }: LanguagesCatalogSectionProps) {
  const t = useTranslations('home.catalog');
  const tn = useTranslations('home.languageNames');
  const tb = useTranslations('common.brand');
  const id = sectionIds.languages;

  const items: LanguagePosterData[] = languages.map((language) => ({
    id: language.id,
    label: t('cardLabel', {
      language: t(`nameLower.${language.id}`),
      from: language.levels.from,
      to: language.levels.to,
    }),
    name: tn(language.id),
    light: t('light'),
    nativeName: language.nativeName,
    description: t(`descriptions.${language.id}`),
    levels: `${language.levels.from} → ${language.levels.to}`,
    formats: language.formats.map((format) => t(`formats.${format}`)),
    schedule: t(`schedules.${language.id}`),
    flags: language.countryCodes,
    landmark: language.landmark,
    landmarkAlt: t(`landmarks.${language.id}`),
    skyline: language.skyline,
    featured: Boolean(language.featured),
  }));

  return (
    <PageSheet
      id={id}
      aria-labelledby={`${id}-title`}
      className="overflow-x-clip"
      curve={{ variant: 'a', className: 'start-[25%] -top-[3%] h-[40%] w-[90%]' }}
    >
      <Container>
        <LanguagesCarousel
          heading={<RevealHeading id={`${id}-title`} muted={t('muted')} strong={t('strong')} />}
          aside={
            <Reveal delay={0.2}>
              <p className="max-w-[30ch] text-body-lg text-ink-600 md:text-end">{tb('tagline')}</p>
            </Reveal>
          }
          items={items}
          slideLabels={languages.map((_, index) =>
            t('slideLabel', { index: index + 1, total: languages.length }),
          )}
          labels={{
            carousel: t('carouselLabel'),
            prev: t('prev'),
            next: t('next'),
            drag: t('drag'),
            cta: t('cta'),
            featured: t('featured'),
            schedule: t('scheduleLabel'),
          }}
          ctaHref={`/#${sectionIds.contact}`}
        />
      </Container>
    </PageSheet>
  );
}
