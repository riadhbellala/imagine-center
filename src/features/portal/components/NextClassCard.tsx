'use client';

import { Clock, MapPin } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import { StudentAvatar } from '@/components/shared/StudentAvatar';
import { getDirection, type AppLocale } from '@/i18n/routing';
import { DURATION, EASE_OUT } from '@/lib/config/motion';
import type { ISODate, StudentSession, Teacher } from '@/lib/types';

import { minutesBetween, weekday } from '../lib/dates';
import { Countdown } from './Countdown';

interface NextClassCardProps {
  selected: ISODate;
  /** +1 when the selected day moved later, −1 earlier. */
  direction: number;
  session: StudentSession | null;
  /** First session after the selected day (shown when that day has none). */
  upcoming: StudentSession | null;
  today: ISODate;
  time: string;
  groupLabel: string;
  teacher: Teacher;
}

const SLIDE = {
  enter: (x: number) => ({ opacity: 0, x }),
  center: { opacity: 1, x: 0 },
  exit: (x: number) => ({ opacity: 0, x: -x }),
};

const STATUS_VARIANT = { present: 'success', absent: 'danger', late: 'warning' } as const;

/** Tactile dark tile with the class of the selected day; crossfades direction-aware. */
export function NextClassCard({
  selected,
  direction,
  session,
  upcoming,
  today,
  time,
  groupLabel,
  teacher,
}: NextClassCardProps) {
  const t = useTranslations('portal');
  const locale = useLocale() as AppLocale;
  const reduce = useReducedMotion();
  const rtl = getDirection(locale) === 'rtl';
  const x = reduce ? 0 : direction * (rtl ? -24 : 24);

  const isToday = selected === today;
  const left = session && isToday ? minutesBetween(time, session.start) : 0;
  const heading = isToday
    ? t('home.nextClass')
    : t('home.classOn', { day: weekday(selected, locale) });

  return (
    <section
      aria-live="polite"
      className="relative min-h-[12.5rem] overflow-hidden rounded-tile tile-dark p-5"
    >
      <AnimatePresence mode="popLayout" initial={false} custom={x}>
        <m.div
          key={selected}
          className="flex h-full flex-col gap-5"
          custom={x}
          variants={SLIDE}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: DURATION.ui + 0.08, ease: EASE_OUT }}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-small text-surface/60 first-letter:uppercase">{heading}</h2>
            {session && isToday && left > 0 ? <Countdown minutes={left} /> : null}
            {session?.status ? (
              <Badge variant={STATUS_VARIANT[session.status]}>
                {t(`courses.statuses.${session.status}`)}
              </Badge>
            ) : null}
          </div>

          {session ? (
            <>
              <div className="flex flex-col gap-1">
                <p className="text-h2 lg:text-[2.25rem]">{groupLabel}</p>
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-small text-surface/70">
                  <span className="inline-flex items-center gap-1.5 tabular-nums" dir="ltr">
                    <Clock className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    {session.start} – {session.end}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    {session.room}
                  </span>
                </p>
              </div>
              <div className="mt-auto flex items-center gap-3 border-t border-surface/10 pt-4">
                <StudentAvatar
                  firstName={teacher.firstName}
                  lastName={teacher.lastName}
                  size="sm"
                  className="bg-surface/10 text-surface"
                />
                <span className="flex flex-col">
                  <span className="text-caption text-surface/60">{t('home.teacher')}</span>
                  <span className="text-small font-medium">{`${teacher.firstName} ${teacher.lastName}`}</span>
                </span>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-2">
              <p className="text-h3">{t('home.noClass')}</p>
              {upcoming ? (
                <p className="text-small text-surface/70">
                  {t('home.nextOn', { day: weekday(upcoming.date, locale), time: upcoming.start })}
                </p>
              ) : null}
            </div>
          )}
        </m.div>
      </AnimatePresence>
    </section>
  );
}
