import { ArrowUpRight } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { UnderlineBar, underlineLink } from '@/components/motion/AnimatedUnderline';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { Container } from '@/components/shared/Container';
import { PageSheet } from '@/components/shared/PageSheet';
import { sectionIds } from '@/lib/config/site';
import type { LanguageProgram } from '@/lib/types';

import { LanguagesCarousel } from './LanguagesCarousel';
import { useLandmarkCards } from '@/features/courses/lib/useLandmarkCards';

interface LanguagesCatalogSectionProps {
  languages: LanguageProgram[];
}

/** 03 — Languages carousel of poster cards (the landmark is the subject). The sheet clips x. */
export function LanguagesCatalogSection({ languages }: LanguagesCatalogSectionProps) {
  const t = useTranslations('home.catalog');
  const tb = useTranslations('common.brand');
  const tci = useTranslations('courses.index');
  const id = sectionIds.languages;

  const items = useLandmarkCards(languages);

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
              <div className="flex flex-col items-start gap-3 md:items-end">
                <p className="max-w-[30ch] text-body-lg text-ink-600 md:text-end">
                  {tb('tagline')}
                </p>
                <Link
                  href="/cours"
                  className={cn(
                    underlineLink,
                    'rounded-pill text-small font-medium text-ink-900 focus-ring outline-none',
                  )}
                >
                  {tci('seeAll')}
                  <ArrowUpRight
                    className="size-4 rtl:-scale-x-100"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <UnderlineBar />
                </Link>
              </div>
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
        />
      </Container>
    </PageSheet>
  );
}
