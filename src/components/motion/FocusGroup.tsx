import type { ComponentPropsWithoutRef, ElementType } from 'react';

import { cn } from '@/lib/utils/cn';

interface FocusGroupProps extends ComponentPropsWithoutRef<'div'> {
  as?: ElementType;
}

/**
 * Signature "attention" hover: when one `.focus-item` inside is hovered (or keyboard-focused),
 * its siblings dim to 55%, shrink to 0.985 and blur 2px, while it lifts 6px. Pure CSS
 * (globals.css › FocusGroup) so it is interruptible and costs no JS.
 */
export function FocusGroup({ as: Comp = 'div', className, ...props }: FocusGroupProps) {
  return <Comp className={cn('focus-group', className)} {...props} />;
}

/** Class to put on each item of a FocusGroup. */
export const FOCUS_ITEM = 'focus-item';
