'use client';

import { useRef, useState } from 'react';
import * as m from 'motion/react-m';
import { useMotionValueEvent, useReducedMotion, useScroll, useSpring } from 'motion/react';

import { cn } from '@/lib/utils/cn';

interface Step {
  id: string;
  title: string;
  text: string;
}

interface StepsListProps {
  steps: Step[];
}

/**
 * Numbered steps on ink. The connector draws with scroll progress (not just on enter) and the
 * step nearest the viewport centre is fully opaque while the others rest at 50%.
 */
export function StepsList({ steps }: StepsListProps) {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.7', 'end 0.45'] });
  const line = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const [active, setActive] = useState(0);

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    setActive(Math.min(steps.length - 1, Math.max(0, Math.floor(value * steps.length))));
  });

  return (
    <ol ref={ref} className="relative flex flex-col gap-8">
      <span aria-hidden="true" className="absolute start-5 top-5 bottom-5 w-px bg-surface/15" />
      <m.span
        aria-hidden="true"
        className="absolute start-5 top-5 bottom-5 w-px origin-top bg-surface"
        style={{ scaleY: reduce ? 1 : line }}
      />
      {steps.map((step, index) => {
        const current = index === active;
        const reached = index <= active;
        return (
          <li
            key={step.id}
            aria-current={current ? 'step' : undefined}
            className={cn(
              'relative flex gap-5 transition-opacity duration-ui ease-out',
              current ? 'opacity-100' : 'opacity-50',
            )}
          >
            <span
              className={cn(
                'inline-flex size-10 shrink-0 items-center justify-center rounded-pill text-small tabular-nums transition-colors duration-ui',
                reached
                  ? 'bg-surface text-ink-900'
                  : 'bg-ink-800 text-surface ring-1 ring-surface/20',
              )}
            >
              {index + 1}
            </span>
            <div className="flex flex-col gap-1 pt-1.5">
              <span className="text-h4">{step.title}</span>
              <span className="text-small text-surface/70">{step.text}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
