import { CalendarClock, ChartLine, GraduationCap, Users } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { CountUp } from '@/components/motion/CountUp';
import { FOCUS_ITEM, FocusGroup } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { Container } from '@/components/shared/Container';
import { MediaImage } from '@/components/shared/MediaImage';
import { PageSheet } from '@/components/shared/PageSheet';
import { sectionIds } from '@/lib/config/site';
import type { HomeStat, ImageAsset } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import { TILT, WhyCell } from './WhyCell';

interface WhyImagineSectionProps {
  instagram: HomeStat | undefined;
  groupImage: ImageAsset | null;
  teacherImage: ImageAsset | null;
}

/** Diagonal stagger: delay grows from top-start to bottom-end (row + column). */
const diag = (row: number, col: number) => (row + col) * 0.08;

const PHOTO_IMG =
  'transition-[scale,filter] duration-reveal ease-out group-hover/photo:scale-105 group-hover/photo:brightness-105';

/** 05 — Tactile bento. "école." carries the area's one serif-italic moment. */
export function WhyImagineSection({ instagram, groupImage, teacherImage }: WhyImagineSectionProps) {
  const t = useTranslations('home.why');
  const ti = useTranslations('home.images');
  const locale = useLocale();
  const id = sectionIds.whyImagine;
  const intlLocale = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';

  return (
    <PageSheet
      id={id}
      aria-labelledby={`${id}-title`}
      curve={{ variant: 'b', className: '-end-[10%] top-0 h-[34%] w-[88%]' }}
    >
      <Container className="flex flex-col gap-10 md:gap-14">
        <div className="flex flex-col items-start gap-5">
          <RevealHeading
            id={`${id}-title`}
            muted={t('muted')}
            strong={t('strong')}
            accent={t('accent')}
          />
        </div>

        <FocusGroup className="grid gap-3 sm:grid-cols-2 xl:grid-cols-12 xl:grid-rows-[17rem_17rem]">
          <Reveal delay={diag(0, 0)} className="min-h-64 xl:col-span-5 xl:min-h-0">
            <div
              className={cn(
                FOCUS_ITEM,
                TILT,
                'group/photo relative h-full overflow-hidden rounded-tile',
              )}
            >
              <MediaImage
                image={groupImage}
                alt={ti('whyGroup')}
                fallbackLabel={ti('placeholder')}
                sizes="(min-width: 1280px) 460px, (min-width: 640px) 50vw, 100vw"
                className="absolute inset-0"
                imageClassName={PHOTO_IMG}
              />
            </div>
          </Reveal>

          <WhyCell
            delay={diag(0, 1)}
            icon={Users}
            title={t('cells.smallGroups.title')}
            text={t('cells.smallGroups.text')}
            surface="bg-sky text-ink-900"
            muted="text-ink-600"
            spot="light"
            className="xl:col-span-3"
          />
          <WhyCell
            delay={diag(0, 2)}
            icon={GraduationCap}
            title={t('cells.teachers.title')}
            text={t('cells.teachers.text')}
            surface="tile-dark"
            muted="text-surface/70"
            spot="dark"
            className="xl:col-span-4"
          />
          <WhyCell
            delay={diag(1, 1)}
            icon={CalendarClock}
            title={t('cells.schedule.title')}
            text={t('cells.schedule.text')}
            surface="bg-surface text-ink-900 border border-line"
            muted="text-ink-600"
            spot="light"
            className="xl:col-span-3 xl:col-start-4 xl:row-start-2"
          />
          <WhyCell
            delay={diag(1, 0)}
            icon={ChartLine}
            title={t('cells.progress.title')}
            text={t('cells.progress.text')}
            surface="bg-sky text-ink-900"
            muted="text-ink-600"
            spot="light"
            className="xl:col-span-3 xl:col-start-1 xl:row-start-2"
          />

          <Reveal
            delay={diag(1, 2)}
            className="min-h-64 xl:col-span-3 xl:col-start-7 xl:row-start-2 xl:min-h-0"
          >
            <div
              className={cn(
                FOCUS_ITEM,
                TILT,
                'group/photo relative h-full overflow-hidden rounded-tile',
              )}
            >
              <MediaImage
                image={teacherImage}
                alt={ti('whyTeacher')}
                fallbackLabel={ti('placeholder')}
                sizes="(min-width: 1280px) 280px, (min-width: 640px) 50vw, 100vw"
                className="absolute inset-0"
                imageClassName={cn('object-[70%_40%]', PHOTO_IMG)}
              />
            </div>
          </Reveal>

          {instagram?.value != null ? (
            <Reveal
              delay={diag(1, 3)}
              className="min-h-56 xl:col-span-3 xl:col-start-10 xl:row-start-2 xl:min-h-0"
            >
              <SpotlightCard
                tone="dark"
                className={cn(
                  FOCUS_ITEM,
                  TILT,
                  'flex h-full flex-col justify-between gap-6 rounded-tile tile-blue p-6',
                )}
              >
                <CountUp
                  value={instagram.value}
                  decimals={instagram.decimals}
                  suffix={instagram.suffix}
                  intlLocale={intlLocale}
                  className="text-display tabular-nums"
                />
                <p className="text-body text-surface/80">{t('statText')}</p>
              </SpotlightCard>
            </Reveal>
          ) : null}
        </FocusGroup>
      </Container>
    </PageSheet>
  );
}
