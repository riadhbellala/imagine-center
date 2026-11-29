'use client';

import { useId, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import type { AppLocale } from '@/i18n/routing';
import { getDirection } from '@/i18n/routing';
import { DURATION, EASE_OUT, SPRING } from '@/lib/config/motion';
import type { ScheduleDay } from '@/lib/data';
import { cn } from '@/lib/utils/cn';

interface WeekScheduleProps {
  days: ScheduleDay[];
  today: string;
  className?: string;
}

/**
 * Dark-calendar widget (ref f1d054ac): ink header with the Sat → Thu strip, the selected day as a
 * raised white pill gliding between days; a white panel nested with a concentric radius lists
 * that day's sessions and slides in from the side of travel.
 */
export function WeekSchedule({ days, today, className }: WeekScheduleProps) {
  const t = useTranslations('dashboard.overview.schedule');
  const tl = useTranslations('home.languageNames');
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const reduce = useReducedMotion() ?? false;
  const uid = useId();
  const initial = Math.max(
    0,
    days.findIndex((day) => day.date === today),
  );
  const [selected, setSelected] = useState(initial);
  const [direction, setDirection] = useState(1);
  const intl = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  const weekday = new Intl.DateTimeFormat(intl, { weekday: 'short' });
  const dayNum = new Intl.DateTimeFormat(intl, { day: 'numeric' });
  const longDate = new Intl.DateTimeFormat(intl, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const day = days[selected];

  function choose(index: number) {
    setDirection(index >= selected ? 1 : -1);
    setSelected(index);
  }

  const sign = rtl ? -1 : 1;

  return (
    <section
      aria-label={t('title')}
      className={cn('flex flex-col rounded-tile tile-dark p-2', className)}
    >
      <header className="flex flex-col gap-5 px-4 pt-4 pb-5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="text-h4">{t('title')}</h3>
          {day ? (
            <span className="text-small text-surface/60 capitalize">
              {longDate.format(new Date(`${day.date}T12:00:00Z`))}
            </span>
          ) : null}
        </div>
        <div role="tablist" aria-label={t('title')} className="grid grid-cols-6 gap-1">
          {days.map((entry, index) => {
            const active = index === selected;
            const date = new Date(`${entry.date}T12:00:00Z`);
            return (
              <button
                key={entry.date}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => choose(index)}
                className={cn(
                  'relative isolate flex flex-col items-center gap-1 rounded-card py-2 focus-ring transition-colors duration-ui outline-none active:scale-[0.97]',
                  active ? 'text-ink-900' : 'text-surface/75 hover:text-surface',
                )}
              >
                {active ? (
                  <m.span
                    layoutId={`${uid}-day`}
                    transition={SPRING.snappy}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-card bg-surface shadow-[inset_0_-2px_0_var(--color-ink-200),0_8px_20px_-8px_rgb(0_0_0/0.5)]"
                  />
                ) : null}
                <span className="text-caption capitalize">{weekday.format(date)}</span>
                <span className="text-h4 tabular-nums">{dayNum.format(date)}</span>
                <span className="flex h-1.5 items-center gap-0.5" aria-hidden="true">
                  {entry.sessions.slice(0, 4).map((session) => (
                    <span
                      key={`${session.groupId}-${session.start}`}
                      className={cn('size-1 rounded-pill', active ? 'bg-brand' : 'bg-surface/50')}
                    />
                  ))}
                </span>
                {entry.date === today ? <span className="sr-only">{t('today')}</span> : null}
              </button>
            );
          })}
        </div>
      </header>

      <div
        role="tabpanel"
        className="relative min-h-64 overflow-hidden rounded-card bg-surface text-ink-900"
      >
        <AnimatePresence mode="popLayout" custom={direction} initial={false}>
          <m.ul
            key={day?.date}
            custom={direction}
            initial={
              reduce
                ? { opacity: 0 }
                : { opacity: 0, x: 40 * direction * sign, filter: 'blur(4px)' }
            }
            animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
            exit={
              reduce
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: -40 * direction * sign,
                    filter: 'blur(4px)',
                    transition: { duration: DURATION.micro },
                  }
            }
            transition={{ duration: DURATION.ui + 0.08, ease: EASE_OUT }}
            className="flex flex-col"
          >
            {day && day.sessions.length > 0 ? (
              day.sessions.map((session) => (
                <li
                  key={`${session.groupId}-${session.start}`}
                  className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-b-0"
                >
                  <span className="w-12 shrink-0 text-small font-medium tabular-nums" dir="ltr">
                    {session.start}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body font-medium">
                      {tl(session.languageId)} {session.level}
                    </span>
                    <span className="truncate text-small text-ink-600">
                      {t('with', { teacher: session.teacher })}
                      <span className="mx-2 text-ink-300" aria-hidden="true">
                        /
                      </span>
                      {session.room}
                    </span>
                  </span>
                  <ChevronRight
                    className="size-4 shrink-0 text-ink-400 rtl:-scale-x-100"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </li>
              ))
            ) : (
              <li className="px-5 py-10 text-small text-ink-600">{t('empty')}</li>
            )}
          </m.ul>
        </AnimatePresence>
      </div>
    </section>
  );
}
