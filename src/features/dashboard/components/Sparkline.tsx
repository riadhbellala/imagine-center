'use client';

import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';

import { EASE_IN_OUT } from '@/lib/config/motion';

interface SparklineProps {
  values: number[];
  className?: string;
}

const W = 120;
const H = 36;

/** 6-month trend line (2px) with the last point marked. Colour = currentColor. */
export function Sparkline({ values, className }: SparklineProps) {
  const reduce = useReducedMotion();
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const points = values.map((value, index) => {
    const x = values.length === 1 ? W : (index / (values.length - 1)) * (W - 6) + 3;
    const y = H - 4 - ((value - min) / (max - min || 1)) * (H - 8);
    return [x, y] as const;
  });
  const d = points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const last = points[points.length - 1] ?? [W, H / 2];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className={className} fill="none">
      <m.path
        d={d}
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1, delay: 0.4, ease: EASE_IN_OUT }}
      />
      <circle cx={last[0]} cy={last[1]} r={4} fill="currentColor" />
    </svg>
  );
}
