'use client';

import { useLocale, useTranslations } from 'next-intl';

import { CountUp } from '@/components/motion/CountUp';
import type { AppLocale } from '@/i18n/routing';
import type { StudentSession } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { INTL_LOCALE, formatDate } from '@/lib/utils/format';

const DOT = {
  present: 'bg-success',
  late: 'bg-warning',
  absent: 'bg-danger',
} as const;

interface PresenceCardProps {
  rate: number;
  recent: StudentSession[];
}

/** White card: attendance rate (count-up) and the last 8 sessions as dots. */
export function PresenceCard({ rate, recent }: PresenceCardProps) {
  const t = useTranslations('portal');
  const locale = useLocale() as AppLocale;

  return (
    <section className="flex h-full flex-col justify-between gap-4 rounded-card bg-surface p-4 shadow-soft">
      <h2 className="text-small text-ink-600">{t('home.presence.title')}</h2>
      <p className="text-h1 text-ink-900 tabular-nums">
        <CountUp
          value={rate}
          suffix={locale === 'ar' ? '%' : ' %'}
          intlLocale={INTL_LOCALE[locale]}
        />
      </p>
      <div className="flex flex-col gap-2">
        <ol className="flex items-center gap-1.5" aria-label={t('home.presence.sub')}>
          {recent.map((session) => (
            <li
              key={session.date}
              className={cn(
                'size-2.5 rounded-pill',
                session.status ? DOT[session.status] : 'bg-ink-200',
              )}
            >
              <span className="sr-only">
                {formatDate(session.date, locale, 'medium')}:{' '}
                {session.status ? t(`courses.statuses.${session.status}`) : '—'}
              </span>
            </li>
          ))}
        </ol>
        <span className="text-caption text-ink-600">{t('home.presence.sub')}</span>
      </div>
    </section>
  );
}
