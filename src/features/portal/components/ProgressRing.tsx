'use client';

import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';

import { EASE_OUT } from '@/lib/config/motion';

interface ProgressRingProps {
  /** 0 → 1. */
  value: number;
  size?: number;
  stroke?: number;
  children?: ReactNode;
}

/** Brand ring on an inset track; draws on enter. */
export function ProgressRing({ value, size = 96, stroke = 8, children }: ProgressRingProps) {
  const reduce = useReducedMotion();
  const r = (size - stroke) / 2;
  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
      dir="ltr"
    >
      <svg
        viewBox={`0 0 ${size} ${size}`}
        className="absolute inset-0 -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-surface-inset)"
          strokeWidth={stroke}
        />
        <m.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth={stroke}
          strokeLinecap="round"
          initial={{ pathLength: reduce ? Math.max(0.001, value) : 0 }}
          whileInView={{ pathLength: Math.max(0.001, value) }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, delay: 0.2, ease: EASE_OUT }}
        />
      </svg>
      {children}
    </div>
  );
}
