'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';

import { SPRING } from '@/lib/config/motion';
import type { Period } from '@/lib/data';
import { cn } from '@/lib/utils/cn';

const PERIODS: Period[] = ['month', 'quarter', 'half'];

interface PeriodSwitchProps {
  value: Period;
  onChange: (period: Period) => void;
}

/** Segmented control (inset track + ink pill gliding on the snappy spring). */
export function PeriodSwitch({ value, onChange }: PeriodSwitchProps) {
  const t = useTranslations('dashboard.overview.period');
  const uid = useId();
  return (
    <div
      role="radiogroup"
      aria-label={t('label')}
      className="inline-flex h-10 items-center gap-0.5 rounded-pill bg-surface p-1 shadow-soft"
    >
      {PERIODS.map((period) => {
        const active = period === value;
        return (
          <button
            key={period}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(period)}
            className={cn(
              'relative isolate inline-flex h-full items-center rounded-pill px-3.5 text-small focus-ring transition-[color,scale] duration-ui outline-none active:scale-[0.97]',
              active ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
            )}
          >
            {active ? (
              <m.span
                layoutId={`${uid}-period`}
                transition={SPRING.snappy}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
              />
            ) : null}
            {t(period)}
          </button>
        );
      })}
    </div>
  );
}
