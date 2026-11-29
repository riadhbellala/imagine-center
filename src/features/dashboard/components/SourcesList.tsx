'use client';

import { DoorOpen, MessagesSquare, MonitorCheck, type LucideIcon } from 'lucide-react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { SocialIcon } from '@/components/shared/SocialIcon';
import type { AppLocale } from '@/i18n/routing';
import { getDirection } from '@/i18n/routing';
import { EASE_OUT, VIEWPORT } from '@/lib/config/motion';
import type { SourceShare } from '@/lib/data';
import type { StudentSource } from '@/lib/types';
import { formatPercent } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashCard } from './DashCard';

const ICONS: Partial<Record<StudentSource, LucideIcon>> = {
  wordOfMouth: MessagesSquare,
  walkIn: DoorOpen,
  onlineTest: MonitorCheck,
};

interface SourcesListProps {
  sources: SourceShare[];
  className?: string;
  /** Render without the card (inside a Disclosure). */
  bare?: boolean;
}

/** Ranked horizontal bars (not a pie): the top source in brand, the rest neutral, plus a takeaway. */
export function SourcesList({ sources, className, bare = false }: SourcesListProps) {
  const t = useTranslations('dashboard.overview.sources');
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const reduce = useReducedMotion() ?? false;
  const max = Math.max(...sources.map((source) => source.percent), 1);
  const top = sources[0];

  return (
    <DashCard
      title={bare ? undefined : t('title')}
      className={cn(bare && 'bg-transparent p-0 shadow-none md:p-0', className)}
    >
      <ol className="flex flex-col gap-4">
        {sources.map((source, index) => {
          const leader = index === 0;
          return (
            <li key={source.source} className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3 text-small">
                <span
                  className={cn(
                    'flex items-center gap-2',
                    leader ? 'text-ink-900' : 'text-ink-600',
                  )}
                >
                  {source.source === 'instagram' || source.source === 'facebook' ? (
                    <SocialIcon network={source.source} className="size-4 shrink-0" />
                  ) : (
                    (() => {
                      const Icon = ICONS[source.source] ?? MessagesSquare;
                      return (
                        <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                      );
                    })()
                  )}
                  {t(`names.${source.source}`)}
                </span>
                <span className="text-ink-900 tabular-nums">
                  {formatPercent(source.percent, locale)}
                  <span className="ms-2 text-ink-600">{source.count}</span>
                </span>
              </div>
              <div aria-hidden="true" className="h-2 overflow-hidden rounded-pill bg-surface-inset">
                <m.div
                  className={cn('h-full rounded-pill', leader ? 'bg-brand' : 'bg-ink-300')}
                  style={{
                    width: `${(source.percent / max) * 100}%`,
                    transformOrigin: rtl ? 'right' : 'left',
                  }}
                  initial={reduce ? false : { scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={VIEWPORT}
                  transition={{ duration: 0.7, delay: 0.15 + index * 0.08, ease: EASE_OUT }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      {top ? (
        <p className="mt-auto text-small text-ink-900">
          {t('takeaway', {
            source: t(`names.${top.source}`),
            percent: formatPercent(top.percent, locale),
          })}
        </p>
      ) : null}
    </DashCard>
  );
}
