'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';
import type { ISODate } from '@/lib/types';

import { usePortal } from '../lib/portal-context';
import { useAnnouncements } from '../lib/useAnnouncements';
import { useGroupLabel } from '../lib/useGroupLabel';
import { AnnouncementsPreview } from './AnnouncementsPreview';
import { AnnouncementsSheet } from './AnnouncementsSheet';
import { GreetingHeader } from './GreetingHeader';
import { LevelCard } from './LevelCard';
import { NextClassCard } from './NextClassCard';
import { NotificationButton } from './NotificationButton';
import { PaymentCard } from './PaymentCard';
import { PresenceCard } from './PresenceCard';
import { WeekStrip } from './WeekStrip';

/** Yasmine's home: greeting, week strip → class card, level + presence, payment, announcements. */
export function LanguagesHome() {
  const t = useTranslations('portal.home');
  const { data, href } = usePortal();
  const groupLabel = useGroupLabel();
  const lang = data.languages;
  const news = useAnnouncements();

  const days = Array.from(new Set(lang.thisWeek.map((s) => s.date)));
  const week = weekDays(data.today);
  const [selected, setSelected] = useState<{ day: ISODate; direction: number }>({
    day: data.today,
    direction: 0,
  });

  const all = [...lang.thisWeek, ...lang.nextWeek];
  const session = all.find((s) => s.date === selected.day) ?? null;
  const upcoming = all.find((s) => s.date > selected.day) ?? null;
  const current = lang.payments[0];

  return (
    <div className="flex flex-col gap-3">
      <GreetingHeader
        firstName={lang.student.firstName}
        lastName={lang.student.lastName}
        greeting={t('greeting', { name: lang.student.firstName })}
        line={t('languagesLine')}
        action={<NotificationButton unread={news.unread.size} onOpen={news.show} />}
      />
      {/* Phones: one column. Desktop: today (week, next class, news) beside progress and account. */}
      <div className="grid gap-3 px-4 pt-2 lg:grid-cols-12 lg:grid-rows-[auto_auto_1fr] lg:gap-5 lg:pt-4">
        <Reveal delay={0.05} blur={6} className="lg:col-span-7">
          <WeekStrip
            days={week}
            classDays={new Set(days)}
            today={data.today}
            selected={selected.day}
            onSelect={(day) =>
              setSelected((prev) => ({
                day,
                direction: day > prev.day ? 1 : day < prev.day ? -1 : 0,
              }))
            }
          />
        </Reveal>
        <Reveal delay={0.11} blur={6} className="lg:col-span-7">
          <NextClassCard
            selected={selected.day}
            direction={selected.direction}
            session={session}
            upcoming={upcoming}
            today={data.today}
            time={data.time}
            groupLabel={groupLabel(lang.group)}
            teacher={lang.teacher}
          />
        </Reveal>
        <div className="contents lg:col-span-5 lg:col-start-8 lg:row-span-3 lg:row-start-1 lg:flex lg:flex-col lg:gap-5">
          <div className="grid grid-cols-2 gap-3 lg:gap-5">
            <Reveal delay={0.17} blur={6} className="h-full">
              <LevelCard
                level={lang.group.level}
                done={lang.group.sessionsDone}
                total={lang.group.totalSessions}
              />
            </Reveal>
            <Reveal delay={0.21} blur={6} className="h-full">
              <PresenceCard rate={lang.attendance.rate} recent={lang.attendance.recent} />
            </Reveal>
          </div>
          {current ? (
            <Reveal delay={0.25} blur={6}>
              <PaymentCard
                payment={current}
                today={data.today}
                detailsHref={href('/portal/payments')}
              />
            </Reveal>
          ) : null}
        </div>
        <Reveal delay={0.29} blur={6} className="lg:col-span-7 lg:row-start-3 lg:self-start">
          <AnnouncementsPreview
            announcements={data.announcements}
            unread={news.unread}
            today={data.today}
            onSeeAll={news.show}
          />
        </Reveal>
      </div>
      <AnnouncementsSheet
        open={news.open}
        onOpenChange={news.setOpen}
        announcements={data.announcements}
        unread={news.snapshot}
        today={data.today}
        originRef={news.originRef}
      />
    </div>
  );
}

/** The six days (Sat → Thu) of the week containing `today`. */
function weekDays(today: ISODate): ISODate[] {
  const base = new Date(`${today}T12:00:00Z`);
  const offset = (base.getUTCDay() - 6 + 7) % 7;
  base.setUTCDate(base.getUTCDate() - offset);
  return Array.from({ length: 6 }, (_, i) => {
    const d = new Date(base);
    d.setUTCDate(base.getUTCDate() + i);
    return d.toISOString().slice(0, 10);
  });
}
