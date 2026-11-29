'use client';

import { useState } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { getDirection, type AppLocale } from '@/i18n/routing';
import { DURATION, EASE_OUT } from '@/lib/config/motion';

import { usePortal } from '../lib/portal-context';
import { useGroupLabel } from '../lib/useGroupLabel';
import { GroupInfoCard } from './GroupInfoCard';
import { ScreenTitle } from './ScreenTitle';
import { SessionRow } from './SessionRow';

type Week = 'this' | 'next';

/** This week / next week sessions, recent attendance, and the group card. */
export function CoursesScreen() {
  const t = useTranslations('portal.courses');
  const { data } = usePortal();
  const lang = data.languages;
  const groupLabel = useGroupLabel()(lang.group);
  const teacherName = `${lang.teacher.firstName} ${lang.teacher.lastName}`;
  const reduce = useReducedMotion();
  const rtl = getDirection(useLocale() as AppLocale) === 'rtl';
  const [week, setWeek] = useState<Week>('this');
  const sessions = week === 'this' ? lang.thisWeek : lang.nextWeek;
  const x = reduce ? 0 : (week === 'next' ? 1 : -1) * (rtl ? -24 : 24);
  const recent = lang.attendance.recent.slice(-3).reverse();

  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle muted={t('titleMuted')} strong={t('titleStrong')} />
      <div className="grid gap-3 px-4 pt-3 lg:grid-cols-12 lg:gap-x-5">
        <Reveal delay={0.05} blur={6} className="lg:col-span-7">
          <SegmentedControl<Week>
            label={t('weeks.label')}
            value={week}
            onChange={setWeek}
            options={[
              { value: 'this', label: t('weeks.this') },
              { value: 'next', label: t('weeks.next') },
            ]}
          />
        </Reveal>
        <AnimatePresence mode="popLayout" initial={false}>
          <m.ul
            key={week}
            className="flex flex-col gap-3 lg:col-span-7"
            initial={{ opacity: 0, x }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.ui + 0.08, ease: EASE_OUT }}
          >
            {sessions.length === 0 ? (
              <li className="rounded-card bg-surface p-6 text-center text-small text-ink-600 shadow-soft">
                {t('empty')}
              </li>
            ) : (
              sessions.map((session, index) => (
                <li key={`${session.date}${session.start}`}>
                  <Reveal delay={0.1 + index * 0.05} blur={6}>
                    <SessionRow
                      session={session}
                      today={data.today}
                      groupLabel={groupLabel}
                      teacherName={teacherName}
                    />
                  </Reveal>
                </li>
              ))
            )}
          </m.ul>
        </AnimatePresence>

        <Reveal delay={0.1} blur={6} className="lg:col-span-7">
          <section className="flex flex-col gap-3 pt-3">
            <h2 className="px-1 text-small text-ink-600">{t('recent')}</h2>
            <ul className="flex flex-col gap-3">
              {recent.map((session) => (
                <li key={session.date}>
                  <SessionRow
                    session={{ ...session, room: lang.group.room }}
                    today={data.today}
                    groupLabel={groupLabel}
                    teacherName={teacherName}
                  />
                </li>
              ))}
            </ul>
          </section>
        </Reveal>

        <Reveal
          delay={0.1}
          blur={6}
          className="pt-3 lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:pt-0"
        >
          <GroupInfoCard
            group={lang.group}
            teacher={lang.teacher}
            classmates={lang.classmates}
            slotDates={Array.from(new Set(lang.thisWeek.map((s) => s.date)))}
          />
        </Reveal>
      </div>
    </div>
  );
}
