'use client';

import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';

import { EASE_OUT } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface HighlightWordProps {
  children: string;
  /** "onDark" = white pill + ink text (footer); "onLight" = ink pill + white text. */
  tone?: 'onDark' | 'onLight';
  delay?: number;
  className?: string;
}

/** One word set inside a pill that wipes in behind it (inline, sits on the text baseline). */
export function HighlightWord({
  children,
  tone = 'onDark',
  delay = 0.4,
  className,
}: HighlightWordProps) {
  const reduce = useReducedMotion();
  return (
    <span className={cn('relative isolate inline-block px-[0.28em]', className)}>
      <m.span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-0 top-[0.08em] bottom-[0.02em] -z-10 rounded-pill',
          tone === 'onDark' ? 'bg-surface' : 'bg-ink-900',
        )}
        style={{ originX: 0 }}
        initial={{ scaleX: reduce ? 1 : 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay, ease: EASE_OUT }}
      />
      <span className={tone === 'onDark' ? 'text-ink-900' : 'text-surface'}>{children}</span>
    </span>
  );
}
