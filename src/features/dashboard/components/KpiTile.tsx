'use client';

import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

import { FOCUS_ITEM } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

interface TileProps {
  href: string;
  tone: 'dark' | 'white' | 'sky';
  label: string;
  value: ReactNode;
  foot: ReactNode;
  extra?: ReactNode;
  delay: number;
}

/** One KPI tile; the whole tile opens its page and the arrow nudges on hover. */
export function KpiTile({ href, tone, label, value, foot, extra, delay }: TileProps) {
  const dark = tone === 'dark';
  return (
    <Reveal delay={delay} className="h-full">
      <SpotlightCard
        tone={dark ? 'dark' : 'light'}
        className={cn(
          FOCUS_ITEM,
          'group/kpi h-full rounded-card',
          dark
            ? 'tile-dark'
            : tone === 'sky'
              ? 'bg-sky text-ink-900'
              : 'bg-surface text-ink-900 shadow-soft',
        )}
      >
        <Link
          href={href}
          className="relative z-[2] flex h-full flex-col justify-between gap-5 rounded-card p-5 focus-ring outline-none md:p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <span className={cn('text-small', dark ? 'text-surface/70' : 'text-ink-600')}>
              {label}
            </span>
            <ArrowUpRight
              aria-hidden="true"
              strokeWidth={1.75}
              className={cn(
                'size-4 transition-[translate] duration-ui ease-out group-hover/kpi:translate-x-0.5 group-hover/kpi:-translate-y-0.5 rtl:-scale-x-100 rtl:group-hover/kpi:-translate-x-0.5',
                dark ? 'text-surface/60' : 'text-ink-400',
              )}
            />
          </div>
          <div className="flex flex-col gap-3">
            <div className="text-h2 tabular-nums">{value}</div>
            <div className="flex items-end justify-between gap-3">
              {foot}
              {extra}
            </div>
          </div>
        </Link>
      </SpotlightCard>
    </Reveal>
  );
}
