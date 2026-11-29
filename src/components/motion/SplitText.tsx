'use client';

import * as m from 'motion/react-m';
import { useReducedMotion, type Variants } from 'motion/react';

import { DURATION, EASE_OUT, STAGGER, VIEWPORT } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface SplitTextProps {
  text: string;
  /** "mount" plays on load (hero); "inView" plays once when scrolled into view. */
  trigger?: 'mount' | 'inView';
  /** Seconds before the first word. */
  delay?: number;
  stagger?: number;
  duration?: number;
  className?: string;
  /** Classes for the last word (e.g. the page's one serif accent). */
  lastWordClassName?: string;
}

/**
 * Splits text into words; each rises out of an overflow-hidden mask (y 110% → 0).
 * Splits on spaces, so Arabic keeps its letter joining and RTL order.
 */
export function SplitText({
  text,
  trigger = 'inView',
  delay = 0,
  stagger = STAGGER,
  duration = DURATION.hero,
  className,
  lastWordClassName,
}: SplitTextProps) {
  const reduce = useReducedMotion();
  const words = text.split(' ').filter(Boolean);

  const word: Variants = {
    hidden: reduce ? { opacity: 0 } : { y: '110%' },
    shown: (index: number) => ({
      opacity: 1,
      y: '0%',
      transition: { duration, delay: delay + index * stagger, ease: EASE_OUT },
    }),
  };

  const play =
    trigger === 'mount'
      ? { initial: 'hidden', animate: 'shown' }
      : { initial: 'hidden', whileInView: 'shown', viewport: VIEWPORT };

  return (
    <m.span className={cn('inline', className)} {...play}>
      {words.map((value, index) => (
        <span
          key={`${value}-${index}`}
          className="-mb-[0.1em] inline-block overflow-hidden pb-[0.1em] align-top"
        >
          <m.span
            custom={index}
            variants={word}
            className={cn('inline-block', index === words.length - 1 && lastWordClassName)}
          >
            {value}
          </m.span>
          {index < words.length - 1 ? ' ' : null}
        </span>
      ))}
    </m.span>
  );
}
