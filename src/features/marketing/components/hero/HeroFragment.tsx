'use client';

import type { ReactNode } from 'react';
import * as m from 'motion/react-m';
import { useTransform, type MotionValue } from 'motion/react';

import { SPRING } from '@/lib/config/motion';

interface HeroFragmentProps {
  className: string;
  /** −1 = enters from the start edge, 1 = from the end edge. */
  from: -1 | 1;
  delay: number;
  floatDuration: number;
  spread: MotionValue<number>;
  opacity: MotionValue<number>;
  x: MotionValue<number>;
  y: MotionValue<number>;
  depth: number;
  reduce: boolean;
  rtl: boolean;
  children: ReactNode;
}

/** A floating white card: flies in from its edge, idles gently, follows the pointer. */
export function HeroFragment({
  className,
  from,
  delay,
  floatDuration,
  spread,
  opacity,
  x,
  y,
  depth,
  reduce,
  rtl,
  children,
}: HeroFragmentProps) {
  const side = from * (rtl ? -1 : 1);
  const driftX = useTransform([x, spread], (v: unknown[]) => {
    const [px, s] = v as [number, number];
    return px * depth + s * side;
  });
  const driftY = useTransform(y, (v) => v * depth);

  return (
    <m.div
      className={`pointer-events-auto absolute ${className}`}
      style={reduce ? { opacity } : { x: driftX, y: driftY, opacity }}
    >
      <m.div
        initial={
          reduce
            ? { opacity: 0 }
            : { opacity: 0, x: side * 40, rotate: side * 6, filter: 'blur(10px)' }
        }
        animate={{ opacity: 1, x: 0, rotate: side * 2, filter: 'blur(0px)' }}
        transition={reduce ? { duration: 0.3 } : { ...SPRING.smooth, delay }}
      >
        <m.div
          animate={reduce ? undefined : { y: [0, -4, 0] }}
          transition={
            reduce ? undefined : { duration: floatDuration, repeat: Infinity, ease: 'easeInOut' }
          }
        >
          {children}
        </m.div>
      </m.div>
    </m.div>
  );
}
