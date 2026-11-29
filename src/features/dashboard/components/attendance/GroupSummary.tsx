'use client';

import { CalendarClock } from 'lucide-react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import { CountUp } from '@/components/motion/CountUp';
import { FOCUS_ITEM, FocusGroup } from '@/components/motion/FocusGroup';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { getDirection } from '@/i18n/routing';
import { EASE_OUT, SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

import { StudentAvatar } from '@/components/shared/StudentAvatar';

interface GroupSummaryProps {
  rate: number;
  sessionsDone: number;
  totalSessions: number;
  teacher: { firstName: string; lastName: string };
  next: { label: string; time: string; room: string } | null;
}

const R = 26;
const C = 2 * Math.PI * R;

/** Rate (ring) · sessions (bar) · teacher · next session — compact cards, FocusGroup hover. */
export function GroupSummary({
  rate,
  sessionsDone,
  totalSessions,
  teacher,
  next,
}: GroupSummaryProps) {
  const t = useTranslations('dashboard.attendance.summary');
  const locale = useLocale();
  const rtl = getDirection(locale as 'fr' | 'ar') === 'rtl';
  const intl = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  const card = cn(
    FOCUS_ITEM,
    'flex h-full items-center gap-4 rounded-card bg-surface p-5 shadow-soft',
  );

  return (
    <FocusGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <SpotlightCard className={card}>
        <svg viewBox="0 0 64 64" className="size-16 shrink-0 -rotate-90" aria-hidden="true">
          <circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke="var(--color-surface-inset)"
            strokeWidth="7"
          />
          <m.circle
            cx="32"
            cy="32"
            r={R}
            fill="none"
            stroke="var(--color-brand)"
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={C}
            initial={false}
            animate={{ strokeDashoffset: C * (1 - rate / 100) }}
            transition={SPRING.smooth}
          />
        </svg>
        <div className="relative z-[2] flex flex-col gap-0.5">
          <span className="text-small text-ink-600">{t('rate')}</span>
          <span className="text-h3 tabular-nums">
            <CountUp value={rate} suffix=" %" intlLocale={intl} />
          </span>
        </div>
      </SpotlightCard>
      <SpotlightCard className={cn(card, 'flex-col items-stretch justify-center gap-2')}>
        <span className="relative z-[2] text-small text-ink-600">{t('sessions')}</span>
        <span className="relative z-[2] text-h3 tabular-nums" dir="ltr">
          {t('sessionsValue', { done: sessionsDone, total: totalSessions })}
        </span>
        <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-pill bg-surface-inset">
          <m.span
            className="block h-full rounded-pill bg-brand"
            style={{ transformOrigin: rtl ? 'right' : 'left' }}
            initial={{ scaleX: 0 }}
            animate={{ scaleX: sessionsDone / totalSessions }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          />
        </span>
      </SpotlightCard>
      <SpotlightCard className={card}>
        <StudentAvatar firstName={teacher.firstName} lastName={teacher.lastName} />
        <div className="relative z-[2] flex flex-col gap-0.5">
          <span className="text-small text-ink-600">{t('teacher')}</span>
          <span className="text-body font-medium">{`${teacher.firstName} ${teacher.lastName}`}</span>
        </div>
      </SpotlightCard>
      <SpotlightCard className={card}>
        <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-pill bg-sky text-brand">
          <CalendarClock className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
        <div className="relative z-[2] flex flex-col gap-0.5">
          <span className="text-small text-ink-600">{t('next')}</span>
          {next ? (
            <>
              <span className="text-body font-medium capitalize">
                {t('nextValue', { day: next.label, time: next.time })}
              </span>
              <span className="text-caption text-ink-600">{next.room}</span>
            </>
          ) : (
            <span className="text-body">—</span>
          )}
        </div>
      </SpotlightCard>
    </FocusGroup>
  );
}
