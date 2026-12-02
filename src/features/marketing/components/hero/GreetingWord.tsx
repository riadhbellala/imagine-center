'use client';

import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';

import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

/** Desktop size of the giant word (the hero measures words at this size too). */
export const GREETING_DESKTOP_SIZE = 'text-[clamp(6rem,14vw,14rem)]';

interface GreetingWordProps {
  word: string;
  /** Seconds before the letters roll. */
  delay: number;
  reduce: boolean;
  /** Font size + colour. */
  className?: string;
  /** Colour of the full stop (brand on white, white on the blue panel). */
  dotClassName?: string;
  /** Which edge of the (zero-width) box the word grows from: start (LTR) or end (RTL page). */
  align?: 'start' | 'end';
}

/**
 * The giant greeting: one shared size, fixed-height zone, letters rolling through masks (40ms,
 * left → right — the word's own direction), the full stop is a real period in the same text run
 * (normal punctuation spacing) that settles after the last letter. Deterministic timing, so two copies (the colour split) stay in sync.
 */
export function GreetingWord({
  word,
  delay,
  reduce,
  className,
  dotClassName = 'text-brand',
  align = 'start',
}: GreetingWordProps) {
  const letters = [...word];
  const settle = delay + letters.length * 0.04 + 0.12;

  return (
    <div
      aria-hidden="true"
      dir="ltr"
      className={cn(
        'relative h-[0.98em] leading-[0.9] font-semibold tracking-[-0.05em] whitespace-nowrap',
        className,
      )}
    >
      <AnimatePresence initial={!reduce} mode="popLayout">
        <m.span
          key={word}
          className={cn('absolute bottom-0 flex items-end', align === 'end' ? 'end-0' : 'start-0')}
        >
          {letters.map((letter, i) => (
            <span
              key={i}
              className="-mt-[0.12em] inline-block overflow-hidden pt-[0.12em] pb-[0.06em]"
            >
              <m.span
                className="inline-block"
                initial={reduce ? { opacity: 0 } : { y: '105%' }}
                animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
                exit={
                  reduce
                    ? { opacity: 0, transition: { duration: 0.15 } }
                    : {
                        y: '-135%',
                        opacity: 0,
                        filter: 'blur(8px)',
                        transition: { duration: 0.38, delay: i * 0.03, ease: [0.4, 0, 1, 1] },
                      }
                }
                transition={
                  reduce ? { duration: 0.2 } : { ...SPRING.smooth, delay: delay + i * 0.04 }
                }
              >
                {letter}
              </m.span>
            </span>
          ))}
          <m.span
            className={cn('inline-block pb-[0.06em]', dotClassName)}
            initial={reduce ? { opacity: 0 } : { scale: 0, y: '-60%' }}
            animate={{ scale: 1, y: '0%', opacity: 1 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
            transition={
              reduce
                ? { duration: 0.2 }
                : { type: 'spring', stiffness: 260, damping: 30, delay: settle }
            }
          >
            .
          </m.span>
        </m.span>
      </AnimatePresence>
    </div>
  );
}
