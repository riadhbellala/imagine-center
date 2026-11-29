import type { ComponentPropsWithoutRef } from 'react';

import { cn } from '@/lib/utils/cn';

/**
 * Underline drawn from the inline-start edge on hover, retracting toward the end edge on leave.
 * Put on an <a> or Link via `className={underlineLink}` + render <UnderlineBar /> inside.
 */
export const underlineLink = 'group/underline relative inline-flex items-center gap-2 pb-1';

export function UnderlineBar({ className, ...props }: ComponentPropsWithoutRef<'span'>) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-x-0 bottom-0 h-px scale-x-0 bg-current transition-[scale] duration-ui ease-out',
        'origin-right group-hover/underline:origin-left group-hover/underline:scale-x-100 group-focus-visible/underline:origin-left group-focus-visible/underline:scale-x-100',
        'rtl:origin-left rtl:group-hover/underline:origin-right rtl:group-focus-visible/underline:origin-right',
        className,
      )}
      {...props}
    />
  );
}
