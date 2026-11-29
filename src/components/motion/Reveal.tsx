'use client';

import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useLocale } from 'next-intl';

import { getDirection } from '@/i18n/routing';
import { DURATION, EASE_OUT, VIEWPORT } from '@/lib/config/motion';

interface RevealProps {
  children: ReactNode;
  /** Seconds. */
  delay?: number;
  /** "up" rises 24px; "end"/"start" slide in from that inline side (mirrored in RTL). */
  from?: 'up' | 'end' | 'start';
  duration?: number;
  /** Blur radius at rest (px). */
  blur?: number;
  className?: string;
}

/** Entrance once in view: fade + rise/slide + blur → sharp. Reduced motion → fade only. */
export function Reveal({
  children,
  delay = 0,
  from = 'up',
  duration = DURATION.reveal,
  blur = 8,
  className,
}: RevealProps) {
  const reduce = useReducedMotion();
  const rtl = getDirection(useLocale()) === 'rtl';
  const side = from === 'end' ? 1 : -1;

  const offset = reduce ? {} : from === 'up' ? { y: 24 } : { x: (rtl ? -48 : 48) * side };

  return (
    <m.div
      className={className}
      initial={{ opacity: 0, filter: reduce ? 'none' : `blur(${blur}px)`, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0, filter: 'blur(0px)' }}
      viewport={VIEWPORT}
      transition={{ duration, delay, ease: EASE_OUT }}
    >
      {children}
    </m.div>
  );
}
