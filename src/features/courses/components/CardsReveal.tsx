'use client';

import type { ReactNode } from 'react';
import * as m from 'motion/react-m';

import { cn } from '@/lib/utils/cn';

interface CardsRevealProps {
  children: ReactNode;
  className?: string;
}

/** Drives the Landmark cards' entrance (variants) when the list enters the view — all at once. */
export function CardsReveal({ children, className }: CardsRevealProps) {
  return (
    <m.div
      className={cn(className)}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.1 }}
    >
      {children}
    </m.div>
  );
}
