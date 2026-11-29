'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import type { AppLocale } from '@/i18n/routing';
import { SPRING } from '@/lib/config/motion';
import type { ISODate } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import { dayNumber, weekday } from '../lib/dates';

interface WeekStripProps {
  days: ISODate[];
  /** Days with at least one session (dot under the number). */
  classDays: ReadonlySet<ISODate>;
  today: ISODate;
  selected: ISODate;
  onSelect: (day: ISODate) => void;
}

/** White card, Sat → Thu; the selected day sits in an inset raised square (layoutId). */
export function WeekStrip({ days, classDays, today, selected, onSelect }: WeekStripProps) {
  const t = useTranslations('portal');
  const locale = useLocale() as AppLocale;
  const uid = useId();

  return (
    <div
      role="tablist"
      aria-label={t('home.weekLabel')}
      className="grid grid-cols-6 gap-1 rounded-card bg-surface p-2 shadow-soft"
    >
      {days.map((day) => {
        const active = day === selected;
        const isToday = day === today;
        const hasClass = classDays.has(day);
        return (
          <button
            key={day}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onSelect(day)}
            className={cn(
              'relative isolate flex h-[4.5rem] flex-col items-center justify-center gap-1 rounded-input focus-ring transition-[color,scale] duration-ui outline-none active:scale-95',
              active ? 'text-ink-900' : 'text-ink-400 hover:text-ink-900',
            )}
          >
            {active ? (
              <m.span
                layoutId={`${uid}-day`}
                transition={SPRING.snappy}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-input bg-surface-inset shadow-[inset_0_0_0_1px_var(--color-ink-200)]"
              />
            ) : null}
            <span className="text-caption capitalize">{weekday(day, locale, 'short')}</span>
            <span className={cn('text-h4 tabular-nums', isToday && !active && 'text-brand')}>
              {dayNumber(day, locale)}
            </span>
            <span
              aria-hidden="true"
              className={cn('size-1 rounded-pill', hasClass ? 'bg-brand' : 'bg-transparent')}
            />
            <span className="sr-only">
              {isToday ? `, ${t('today')}` : ''}
              {hasClass ? `, ${t('home.hasClass')}` : ''}
            </span>
          </button>
        );
      })}
    </div>
  );
}
