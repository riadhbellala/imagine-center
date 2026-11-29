'use client';

import { useState, type ReactNode } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence, useMotionValue, useReducedMotion, useSpring } from 'motion/react';

import { SPRING, SPRING_CONFIG } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

import { useFinePointer } from './useFinePointer';

interface DragCursorProps {
  label: string;
  children: ReactNode;
  className?: string;
}

/**
 * Over its area (fine pointers only), a 72px ink circle with a label follows the cursor on the
 * float spring, scaling in/out on enter/leave and squeezing while pressed.
 */
export function DragCursor({ label, children, className }: DragCursorProps) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const [hovering, setHovering] = useState(false);
  const [pressed, setPressed] = useState(false);
  const x = useSpring(useMotionValue(0), SPRING_CONFIG.float);
  const y = useSpring(useMotionValue(0), SPRING_CONFIG.float);
  const enabled = fine && !reduce;

  return (
    <div
      className={cn('relative', enabled && 'cursor-none', className)}
      onPointerMove={(event) => {
        if (!enabled) return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.set(event.clientX - rect.left);
        y.set(event.clientY - rect.top);
      }}
      onPointerEnter={(event) => {
        if (!enabled) return;
        const rect = event.currentTarget.getBoundingClientRect();
        x.jump(event.clientX - rect.left);
        y.jump(event.clientY - rect.top);
        setHovering(true);
      }}
      onPointerLeave={() => setHovering(false)}
      onPointerDown={() => setPressed(true)}
      onPointerUp={() => setPressed(false)}
    >
      {children}
      <AnimatePresence>
        {enabled && hovering ? (
          <m.div
            aria-hidden="true"
            className="pointer-events-none absolute start-0 top-0 z-30 flex size-[72px] items-center justify-center rounded-pill bg-ink-900 text-caption text-surface shadow-float"
            style={{ x, y, translateX: '-50%', translateY: '-50%' }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: pressed ? 0.85 : 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={SPRING.snappy}
          >
            {label}
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
