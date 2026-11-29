'use client';

import type { ComponentPropsWithoutRef, PointerEvent } from 'react';

import { cn } from '@/lib/utils/cn';

interface SpotlightCardProps extends ComponentPropsWithoutRef<'div'> {
  /** `dark` = white 7% highlight (ink/blue cards) · `light` = brand 6% (sky/white cards). */
  tone?: 'dark' | 'light';
}

/**
 * Tracks the pointer in CSS variables (--mx/--my); globals.css renders a soft radial
 * highlight plus a 1px border highlight near the cursor. Fine pointers only.
 */
export function SpotlightCard({
  tone = 'light',
  className,
  onPointerMove,
  ...props
}: SpotlightCardProps) {
  function move(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - rect.top}px`);
    onPointerMove?.(event);
  }

  return (
    <div
      {...props}
      onPointerMove={move}
      className={cn('spotlight', tone === 'dark' ? 'spotlight-dark' : 'spotlight-light', className)}
    />
  );
}
