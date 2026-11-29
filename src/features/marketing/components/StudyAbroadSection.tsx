import { Phone } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { FocusGroup } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { Container } from '@/components/shared/Container';
import { PageSheet } from '@/components/shared/PageSheet';
import { sectionIds } from '@/lib/config/site';
import type { Branch, Destination, StudyAbroadStep } from '@/lib/types';

import { BoardingPassCard } from './BoardingPassCard';
import { StepsList } from './StepsList';

interface StudyAbroadSectionProps {
  destinations: Destination[];
  steps: StudyAbroadStep[];
  branch: Branch | undefined;
}

/** 04 — Ink sheet (pattern break): scroll-driven steps, four boarding passes, blue CTA bar. */
export function StudyAbroadSection({ destinations, steps, branch }: StudyAbroadSectionProps) {
  const t = useTranslations('home.studyAbroad');
  const tc = useTranslations('home.countries');
  const tp = useTranslations('home.programs');
  const ti = useTranslations('home.images');
  const tb = useTranslations('home.booking.branch');
  const id = sectionIds.studyAbroad;

  return (
    <PageSheet
      id={id}
      tone="dark"
      aria-labelledby={`${id}-title`}
      curve={{ variant: 'c', className: '-start-[12%] top-[3%] h-[34%] w-[125%]' }}
    >
      <Container className="flex flex-col gap-10 md:gap-14">
        <div className="flex flex-col items-start gap-5">
          <RevealHeading id={`${id}-title`} tone="dark" muted={t('muted')} strong={t('strong')} />
        </div>

        <div className="grid gap-3 xl:grid-cols-12">
          <Reveal className="xl:col-span-5 xl:row-span-2">
            <div className="flex h-full flex-col gap-10 rounded-tile bg-surface/[0.05] p-6 md:p-8">
              <h3 className="text-h3">{t('howTitle')}</h3>
              <StepsList
                steps={steps.map((step) => ({
                  id: step.id,
                  title: t(`steps.${step.id}.title`),
                  text: t(`steps.${step.id}.text`),
                }))}
              />
            </div>
          </Reveal>

          <FocusGroup as="ul" className="grid gap-3 sm:grid-cols-2 xl:col-span-7">
            {destinations.map((destination, index) => {
              const country = tc(destination.id);
              return (
                <li key={destination.id}>
                  <BoardingPassCard
                    index={index}
                    country={country}
                    route={destination.route}
                    routeLabel={t('routeLabel', { city: country })}
                    programs={destination.programs.map((program) => tp(program))}
                    image={destination.image}
                    imageAlt={country}
                    fallbackLabel={ti('placeholder')}
                  />
                </li>
              );
            })}
          </FocusGroup>

          <Reveal delay={0.2} className="xl:col-span-7">
            <div className="flex h-full flex-col gap-6 rounded-tile tile-blue p-6 md:flex-row md:items-center md:justify-between md:p-8">
              <div className="flex flex-col gap-2">
                <h3 className="text-h3">{t('ctaTitle')}</h3>
                <p className="text-body text-surface/80">{t('ctaText')}</p>
              </div>
              <div className="flex flex-wrap items-center gap-4">
                <FillButton href={`/#${sectionIds.contact}`} variant="light">
                  {t('cta')}
                </FillButton>
                {branch ? (
                  <a
                    href={`tel:${branch.phone.e164}`}
                    dir="ltr"
                    className="inline-flex items-center gap-2 rounded-pill text-body font-medium tabular-nums focus-ring outline-none hover:text-surface/80"
                  >
                    <Phone className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    {branch.phone.display}
                    <span className="sr-only"> — {tb('call')}</span>
                  </a>
                ) : null}
              </div>
            </div>
          </Reveal>
        </div>
      </Container>
    </PageSheet>
  );
}
