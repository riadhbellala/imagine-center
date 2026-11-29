'use client';

import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';

import { DURATION, EASE_OUT } from '@/lib/config/motion';

interface SectionIndicatorProps {
  number: string;
  label: string;
  ariaLabel: string;
  onOpen: () => void;
}

/**
 * White pill naming the current section ("02 Langues"). The label rolls vertically when the
 * section changes (out up + blur, in from below). Not announced on scroll; opens the menu.
 */
export function SectionIndicator({ number, label, ariaLabel, onOpen }: SectionIndicatorProps) {
  const reduce = useReducedMotion();
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={ariaLabel}
      className="inline-flex h-11 items-center gap-2.5 overflow-hidden rounded-pill bg-surface ps-2 pe-4 text-small text-ink-900 shadow-soft focus-ring transition-[box-shadow,scale] duration-ui outline-none hover:shadow-float active:scale-[0.97]"
    >
      <span className="relative inline-grid h-7 overflow-hidden">
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={number}
            className="inline-flex h-7 items-center gap-2.5 whitespace-nowrap"
            initial={reduce ? { opacity: 0 } : { y: '100%', opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={reduce ? { opacity: 0 } : { y: '-100%', opacity: 0, filter: 'blur(4px)' }}
            transition={reduce ? { duration: 0 } : { duration: DURATION.ui + 0.08, ease: EASE_OUT }}
          >
            <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-pill bg-ink-900 px-2 text-caption text-surface tabular-nums">
              {number}
            </span>
            <span className="font-medium">{label}</span>
          </m.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
