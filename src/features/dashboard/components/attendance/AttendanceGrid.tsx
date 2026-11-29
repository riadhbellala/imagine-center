'use client';

import { Check, Clock, X } from 'lucide-react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { DEMO_TODAY } from '@/lib/config/demo';
import { SPRING } from '@/lib/config/motion';
import type { AttendanceRecord, AttendanceSession, AttendanceStatus, Student } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import { rate, studentStatuses } from '../../lib/attendance';

const CELL: Record<AttendanceStatus, { icon: typeof Check; className: string }> = {
  present: { icon: Check, className: 'bg-success-tint text-success-ink' },
  absent: { icon: X, className: 'bg-danger-tint text-danger-ink' },
  late: { icon: Clock, className: 'bg-warning-tint text-warning-ink' },
};

interface AttendanceGridProps {
  students: Student[];
  sessions: AttendanceSession[];
  index: Map<string, AttendanceRecord>;
  riskIds: Set<string>;
  /** Session just added by a roll call — its column reveals with a stagger. */
  freshSessionId: string | null;
  onCycle: (session: AttendanceSession, student: Student, current: AttendanceStatus | null) => void;
}

/** Students × last 8 sessions + rate. Sticky first column and header; cells cycle on click. */
export function AttendanceGrid({
  students,
  sessions,
  index,
  riskIds,
  freshSessionId,
  onCycle,
}: AttendanceGridProps) {
  const t = useTranslations('dashboard.attendance.grid');
  const locale = useLocale();
  const intl = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  const headFormat = new Intl.DateTimeFormat(intl, { weekday: 'short', day: 'numeric' });
  const longFormat = new Intl.DateTimeFormat(intl, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  if (sessions.length === 0) {
    return (
      <p className="rounded-card bg-surface p-8 text-center text-small text-ink-600 shadow-soft">
        {t('empty')}
      </p>
    );
  }

  return (
    <section
      aria-label={t('title')}
      className="flex flex-col gap-4 rounded-card bg-surface p-5 shadow-soft md:p-6"
    >
      <h2 className="text-h4">{t('title')}</h2>
      <div className="relative -mx-2 overflow-x-auto [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-24px),transparent)] rtl:[mask-image:linear-gradient(to_left,transparent,black_12px,black_calc(100%-24px),transparent)]">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-small">
          <thead>
            <tr className="text-caption text-ink-600">
              <th
                scope="col"
                className="sticky start-0 z-10 bg-surface px-3 pb-3 text-start font-medium"
              >
                {t('student')}
              </th>
              {sessions.map((session) => {
                const today = session.date === DEMO_TODAY;
                return (
                  <th
                    key={session.id}
                    scope="col"
                    className={cn(
                      'px-1 pb-3 text-center font-medium capitalize',
                      today && 'rounded-t-input bg-sky text-ink-900',
                    )}
                  >
                    <span className="block pt-2">
                      {headFormat.format(new Date(`${session.date}T12:00:00Z`))}
                    </span>
                    {today ? <span className="sr-only"> ({t('today')})</span> : null}
                  </th>
                );
              })}
              <th scope="col" className="px-3 pb-3 text-end font-medium">
                {t('rate')}
              </th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const statuses = studentStatuses(sessions, index, student.id);
              const name = `${student.firstName} ${student.lastName}`;
              return (
                <tr key={student.id} className="group/row">
                  <th
                    scope="row"
                    className="sticky start-0 z-10 border-t border-line bg-surface px-3 py-2.5 text-start font-medium whitespace-nowrap group-hover/row:bg-surface-inset"
                  >
                    <span className="flex items-center gap-2">
                      {name}
                      {riskIds.has(student.id) ? (
                        <span className="size-2 rounded-pill bg-warning" title={t('streak')}>
                          <span className="sr-only">{t('streak')}</span>
                        </span>
                      ) : null}
                    </span>
                  </th>
                  {sessions.map((session, column) => {
                    const status = index.get(`${session.id}|${student.id}`)?.status ?? null;
                    const today = session.date === DEMO_TODAY;
                    const fresh = session.id === freshSessionId;
                    const Icon = status ? CELL[status].icon : null;
                    const label = t('cellLabel', {
                      name,
                      date: longFormat.format(new Date(`${session.date}T12:00:00Z`)),
                      status: status ? t(`statuses.${status}`) : '—',
                    });
                    return (
                      <td
                        key={session.id}
                        className={cn(
                          'border-t border-line px-1 py-2 text-center group-hover/row:bg-surface-inset',
                          today && 'bg-sky/60',
                        )}
                      >
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <m.button
                              type="button"
                              aria-label={label}
                              onClick={() => onCycle(session, student, status)}
                              whileTap={{ scale: 0.85 }}
                              initial={fresh ? { scale: 0.4, opacity: 0 } : false}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={
                                fresh
                                  ? {
                                      ...SPRING.snappy,
                                      delay: column * 0 + students.indexOf(student) * 0.03,
                                    }
                                  : SPRING.snappy
                              }
                              className={cn(
                                'inline-flex size-8 items-center justify-center rounded-input focus-ring transition-colors duration-ui outline-none',
                                status ? CELL[status].className : 'bg-surface-inset text-ink-300',
                              )}
                            >
                              {Icon ? (
                                <m.span
                                  key={status}
                                  initial={{ scale: 0.6 }}
                                  animate={{ scale: 1 }}
                                  transition={SPRING.snappy}
                                  className="inline-flex"
                                >
                                  <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
                                </m.span>
                              ) : (
                                '—'
                              )}
                            </m.button>
                          </TooltipTrigger>
                          <TooltipContent>{label}</TooltipContent>
                        </Tooltip>
                      </td>
                    );
                  })}
                  <td className="border-t border-line px-3 py-2 text-end font-medium tabular-nums group-hover/row:bg-surface-inset">
                    {rate(statuses)}&nbsp;%
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
