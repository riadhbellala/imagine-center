'use client';

import { useId } from 'react';
import { Check, MessageCircle } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import type { AppLocale } from '@/i18n/routing';
import { demoNow } from '@/lib/config/demo';
import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';
import { formatRelativeDate } from '@/lib/utils/format';

import type { RiskEntry } from '../../lib/attendance';
import { StudentAvatar } from '@/components/shared/StudentAvatar';

interface AtRiskCardProps {
  entries: Array<RiskEntry & { groupLabel: string; whatsapp: string }>;
  scope: 'group' | 'all';
  onScope: (scope: 'group' | 'all') => void;
  contacted: string[];
  onContact: (entry: RiskEntry) => void;
}

/** "À contacter" — first on the page because retention matters most. */
export function AtRiskCard({ entries, scope, onScope, contacted, onContact }: AtRiskCardProps) {
  const t = useTranslations('dashboard.attendance.atRisk');
  const locale = useLocale() as AppLocale;
  const uid = useId();
  const now = demoNow();
  const open = entries.filter((entry) => !contacted.includes(entry.student.id)).length;

  return (
    <section
      aria-labelledby={`${uid}-title`}
      className="flex flex-col gap-5 rounded-card bg-sky p-5 md:p-6"
    >
      <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id={`${uid}-title`} className="text-h4">
            {t('title')}
          </h2>
          <p className="text-small text-ink-600">{t('description', { count: open })}</p>
        </div>
        <div
          role="radiogroup"
          className="inline-flex h-10 w-fit gap-0.5 rounded-pill bg-surface p-1"
        >
          {(['group', 'all'] as const).map((value) => {
            const on = value === scope;
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => onScope(value)}
                className={cn(
                  'relative isolate inline-flex h-full items-center rounded-pill px-3.5 text-small focus-ring transition-colors duration-ui outline-none',
                  on ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
                )}
              >
                {on ? (
                  <m.span
                    layoutId={`${uid}-scope`}
                    transition={SPRING.snappy}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
                  />
                ) : null}
                {value === 'group' ? t('thisGroup') : t('allGroups')}
              </button>
            );
          })}
        </div>
      </header>

      {entries.length === 0 ? (
        <p className="rounded-input bg-surface p-4 text-small text-ink-900">{t('empty')}</p>
      ) : (
        <ul className="flex flex-col gap-2">
          <AnimatePresence initial={false}>
            {entries.map((entry) => {
              const done = contacted.includes(entry.student.id);
              const name = `${entry.student.firstName} ${entry.student.lastName}`;
              return (
                <m.li
                  key={entry.student.id}
                  layout
                  transition={SPRING.smooth}
                  className={cn(
                    'flex flex-wrap items-center gap-4 rounded-input bg-surface p-3 ps-4 transition-opacity duration-ui',
                    done && 'opacity-60',
                  )}
                >
                  <StudentAvatar
                    firstName={entry.student.firstName}
                    lastName={entry.student.lastName}
                  />
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-body font-medium">{name}</span>
                    <span className="truncate text-small text-ink-600">
                      {scope === 'all' ? `${entry.groupLabel} — ` : ''}
                      <span className="text-warning-ink tabular-nums">
                        {t('absences', { count: entry.absences })}
                      </span>
                      {' — '}
                      {entry.lastPresent
                        ? t('lastSeen', {
                            when: formatRelativeDate(entry.lastPresent, locale, now),
                          })
                        : t('never')}
                    </span>
                  </span>
                  <span className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
                    <FillButton
                      className="max-sm:flex-1"
                      href={entry.whatsapp}
                      external
                      size="md"
                      variant="dark"
                      icon={
                        <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
                      }
                    >
                      {t('whatsapp')}
                    </FillButton>
                    {done ? (
                      <m.span
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={SPRING.snappy}
                        className="inline-flex h-10 items-center justify-center gap-1.5 rounded-pill bg-success-tint px-3 text-small text-success-ink max-sm:flex-1"
                      >
                        <Check className="size-4" strokeWidth={2} aria-hidden="true" />
                        {t('contacted')}
                      </m.span>
                    ) : (
                      <FillButton
                        size="md"
                        variant="outline"
                        className="max-sm:w-full"
                        onClick={() => onContact(entry)}
                      >
                        {t('markContacted')}
                      </FillButton>
                    )}
                  </span>
                </m.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </section>
  );
}
