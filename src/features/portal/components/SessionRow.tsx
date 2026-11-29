'use client';

import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import type { AppLocale } from '@/i18n/routing';
import type { StudentSession } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import { dayMonth } from '../lib/dates';

const STATUS_VARIANT = { present: 'success', absent: 'danger', late: 'warning' } as const;

interface SessionRowProps {
  session: StudentSession;
  today: string;
  groupLabel: string;
  teacherName: string;
}

/** One session: day, time, group, room, teacher; today in sky, past with its attendance. */
export function SessionRow({ session, today, groupLabel, teacherName }: SessionRowProps) {
  const t = useTranslations('portal');
  const locale = useLocale() as AppLocale;
  const isToday = session.date === today;

  return (
    <article
      className={cn(
        'flex flex-col gap-3 rounded-card p-4',
        isToday ? 'bg-sky' : 'bg-surface shadow-soft',
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-small font-medium text-ink-900 first-letter:uppercase">
          {dayMonth(session.date, locale)}
        </h3>
        {isToday ? <Badge variant="brand">{t('today')}</Badge> : null}
        {session.status ? (
          <Badge variant={STATUS_VARIANT[session.status]}>
            {t(`courses.statuses.${session.status}`)}
          </Badge>
        ) : null}
      </div>
      <div className="flex items-center gap-4">
        <span className="text-h4 text-ink-900 tabular-nums" dir="ltr">
          {session.start}
          <span className="block text-caption text-ink-600">{session.end}</span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col border-s border-line ps-4">
          <span className="truncate text-body font-medium text-ink-900">{groupLabel}</span>
          <span className="truncate text-small text-ink-600">
            {session.room}
            <span className="px-2 text-ink-300" aria-hidden="true">
              /
            </span>
            {teacherName}
          </span>
        </span>
      </div>
    </article>
  );
}
