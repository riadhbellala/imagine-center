import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

interface RollingLabelProps {
  children: ReactNode;
  className?: string;
}

/**
 * Label duplicated vertically: on hover/focus of the nearest `group/roll` ancestor the first copy
 * slides up and the second slides in. CSS transitions → interruptible mid-way.
 */
export function RollingLabel({ children, className }: RollingLabelProps) {
  const line =
    'block transition-transform duration-[450ms] ease-out group-hover/roll:-translate-y-full group-focus-visible/roll:-translate-y-full';
  return (
    <span className={cn('relative inline-flex overflow-hidden', className)}>
      <span className={line}>{children}</span>
      <span aria-hidden="true" className={cn(line, 'absolute inset-x-0 top-full')}>
        {children}
      </span>
    </span>
  );
}
