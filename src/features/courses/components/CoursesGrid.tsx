'use client';

import { useState } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';

import { FocusGroup } from '@/components/motion/FocusGroup';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { SPRING } from '@/lib/config/motion';
import type { GroupAudience } from '@/lib/types';

import { CardsReveal } from './CardsReveal';
import { LandmarkCard, type LandmarkCardData } from './LandmarkCard';

type Filter = GroupAudience | 'all';

interface CoursesGridProps {
  cards: Array<LandmarkCardData & { audiences: GroupAudience[] }>;
  labels: { cta: string; featured: string; schedule: string };
}

/** /cours: audience filter + a grid of Landmark cards (each opens its course with the morph). */
export function CoursesGrid({ cards, labels }: CoursesGridProps) {
  const t = useTranslations('courses.index');
  const [filter, setFilter] = useState<Filter>('all');
  const visible = cards.filter((card) => filter === 'all' || card.audiences.includes(filter));

  return (
    <div className="flex flex-col gap-6">
      <SegmentedControl<Filter>
        label={t('filterLabel')}
        value={filter}
        onChange={setFilter}
        className="w-fit"
        options={[
          { value: 'all', label: t('filters.all') },
          { value: 'adults', label: t('filters.adults') },
          { value: 'teens', label: t('filters.teens') },
        ]}
      />
      <CardsReveal>
        <FocusGroup className="grid gap-x-5 gap-y-8 pt-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map((card, index) => (
              <m.div
                key={card.id}
                layout
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.15 } }}
                transition={SPRING.smooth}
              >
                <LandmarkCard item={card} index={index} labels={labels} />
              </m.div>
            ))}
          </AnimatePresence>
        </FocusGroup>
      </CardsReveal>
      {visible.length === 0 ? <p className="text-body text-ink-600">{t('empty')}</p> : null}
    </div>
  );
}
