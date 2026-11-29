'use client';

import { useRef } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion, useScroll, useTransform } from 'motion/react';

import { DURATION, EASE_OUT } from '@/lib/config/motion';

interface GiantWordmarkProps {
  text: string;
}

/** Full-width wordmark at 10% white: rises from a mask on enter, drifts sideways with scroll. */
export function GiantWordmark({ text }: GiantWordmarkProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const x = useTransform(scrollYProgress, [0, 1], ['-6%', '0%']);

  return (
    <div ref={ref} aria-hidden="true" className="overflow-hidden" dir="ltr">
      <m.div style={reduce ? undefined : { x }}>
        <m.p
          initial={reduce ? { opacity: 0 } : { y: '100%' }}
          whileInView={reduce ? { opacity: 1 } : { y: '0%' }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: DURATION.hero, ease: EASE_OUT }}
          className="text-center text-[18vw] leading-[0.78] font-semibold tracking-[-0.05em] whitespace-nowrap text-surface/10 select-none"
        >
          {text}
        </m.p>
      </m.div>
    </div>
  );
}
