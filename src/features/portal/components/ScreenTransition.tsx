'use client';

import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useLocale } from 'next-intl';

import { getDirection } from '@/i18n/routing';
import { SPRING } from '@/lib/config/motion';

interface ScreenTransitionProps {
  /** +1 moving to a tab further along the bar, −1 back, 0 first paint. */
  direction: number;
  children: ReactNode;
}

/**
 * Direction-aware tab entrance: content slides in from the side of the tab you came towards
 * (mirrored in RTL). Keyed by the parent per screen, so a new tap simply restarts the spring.
 */
export function ScreenTransition({ direction, children }: ScreenTransitionProps) {
  const reduce = useReducedMotion();
  const rtl = getDirection(useLocale()) === 'rtl';
  const x = reduce || direction === 0 ? 0 : direction * (rtl ? -32 : 32);

  return (
    <m.div
      initial={{ opacity: 0, x }}
      animate={{ opacity: 1, x: 0 }}
      transition={reduce ? { duration: 0.15 } : { ...SPRING.snappy, opacity: { duration: 0.2 } }}
    >
      {children}
    </m.div>
  );
}
