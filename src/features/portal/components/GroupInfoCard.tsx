'use client';

import { CalendarDays, GraduationCap, Users } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import type { AppLocale } from '@/i18n/routing';
import type { Group, Teacher } from '@/lib/types';

import { weekday } from '../lib/dates';

interface GroupInfoCardProps {
  group: Group;
  teacher: Teacher;
  classmates: number;
  /** One date per slot weekday, to name the days. */
  slotDates: string[];
}

/** Teacher, schedule, classmates, and the level's three objectives. */
export function GroupInfoCard({ group, teacher, classmates, slotDates }: GroupInfoCardProps) {
  const t = useTranslations('portal.courses');
  const locale = useLocale() as AppLocale;
  const objectives = t.raw('objectives') as string[];
  const slot = group.slots[0];
  const days = slotDates.map((d) => weekday(d, locale)).join(locale === 'ar' ? ' و' : ' et ');

  const rows = [
    {
      icon: GraduationCap,
      label: t('group.teacher'),
      value: `${teacher.firstName} ${teacher.lastName}`,
    },
    {
      icon: CalendarDays,
      label: t('group.schedule'),
      value: slot ? `${days}, ${slot.start} – ${slot.end}` : '',
    },
    { icon: Users, label: t('group.title'), value: t('group.classmates', { count: classmates }) },
  ];

  return (
    <section className="flex flex-col gap-5 rounded-card bg-surface p-5 shadow-soft">
      <h2 className="text-h4 text-ink-900">{t('group.title')}</h2>
      <dl className="flex flex-col gap-3">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-center gap-3">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-pill bg-surface-inset text-ink-900">
              <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="flex min-w-0 flex-col">
              <dt className="text-caption text-ink-600">{label}</dt>
              <dd className="text-small font-medium text-ink-900 first-letter:uppercase">
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-3 border-t border-line pt-4">
        <h3 className="text-small font-medium text-ink-900">
          {t('group.objectives', { level: group.level })}
        </h3>
        <ol className="flex flex-col gap-2.5">
          {objectives.map((objective, index) => (
            <li key={objective} className="flex items-start gap-3 text-small text-ink-600">
              <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-pill bg-sky text-caption font-medium text-brand tabular-nums">
                {index + 1}
              </span>
              {objective}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
