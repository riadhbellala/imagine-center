'use client';

import type { PointerEvent, ReactNode } from 'react';
import * as m from 'motion/react-m';
import { useMotionValue, useReducedMotion, useSpring } from 'motion/react';

import { SPRING_CONFIG } from '@/lib/config/motion';

import { useFinePointer } from './useFinePointer';

interface MagneticProps {
  children: ReactNode;
  /** Max pull in px. */
  strength?: number;
  className?: string;
}

/** Pulls its child up to `strength` px toward the cursor (float spring). Fine pointers only. */
export function Magnetic({ children, strength = 6, className }: MagneticProps) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const x = useSpring(useMotionValue(0), SPRING_CONFIG.float);
  const y = useSpring(useMotionValue(0), SPRING_CONFIG.float);
  const active = fine && !reduce;

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!active) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
    x.set(Math.max(-1, Math.min(1, dx)) * strength);
    y.set(Math.max(-1, Math.min(1, dy)) * strength);
  }

  return (
    <m.div
      className={className}
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </m.div>
  );
}
