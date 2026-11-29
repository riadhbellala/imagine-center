'use client';

import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';

import { CountUp } from '@/components/motion/CountUp';
import { SPRING } from '@/lib/config/motion';

interface LevelRingProps {
  level: string;
  scorePercent: number;
  intlLocale: string;
  /** Skip the choreography (user clicked, or reduced motion). */
  instant: boolean;
  /** "compact" = 112px ring without the % line (portal level card). */
  variant?: 'result' | 'compact';
}

const GEOMETRY = {
  result: { size: 208, stroke: 10 },
  compact: { size: 112, stroke: 8 },
} as const;

/** The peak moment: the ring draws to the score, the level lands like a stamp, the % counts up. */
export function LevelRing({
  level,
  scorePercent,
  intlLocale,
  instant,
  variant = 'result',
}: LevelRingProps) {
  const reduce = useReducedMotion() ?? false;
  const skip = instant || reduce;
  const compact = variant === 'compact';
  const { size: SIZE, stroke: STROKE } = GEOMETRY[variant];
  const R = (SIZE - STROKE) / 2;

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: SIZE, height: SIZE }}
      dir="ltr"
    >
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="var(--color-surface-inset)"
          strokeWidth={STROKE}
        />
        <m.circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          initial={{ pathLength: skip ? Math.max(0.001, scorePercent / 100) : 0 }}
          animate={{ pathLength: Math.max(0.001, scorePercent / 100) }}
          transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}
        />
      </svg>
      <div className="flex flex-col items-center">
        <m.span
          className={
            compact
              ? 'text-h2 leading-none font-medium tracking-[-0.04em] text-ink-900'
              : 'text-[4rem] leading-none font-medium tracking-[-0.04em] text-ink-900'
          }
          initial={
            skip ? { rotate: -4 } : { scale: 1.4, rotate: -8, opacity: 0, filter: 'blur(8px)' }
          }
          animate={{ scale: 1, rotate: -4, opacity: 1, filter: 'blur(0px)' }}
          transition={skip ? { duration: 0 } : { ...SPRING.snappy, delay: 0.55 }}
        >
          {level}
        </m.span>
        <span className={compact ? 'sr-only' : 'mt-2 text-small text-ink-600 tabular-nums'}>
          {skip ? (
            `${new Intl.NumberFormat(intlLocale).format(scorePercent)} %`
          ) : (
            <CountUp value={scorePercent} suffix=" %" intlLocale={intlLocale} />
          )}
        </span>
      </div>
    </div>
  );
}
