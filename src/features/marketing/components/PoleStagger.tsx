import type { CSSProperties, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

interface PoleStaggerProps {
  /** Position in the sequence (60ms apart after a 140ms lead). */
  index: number;
  children: ReactNode;
  className?: string;
}

/**
 * Content of an expanded pole flies in from the side the card grows toward (--from-x on the
 * card) with 16px rise and blur 6px → 0. Driven by the card's data-active with CSS transitions,
 * so crossing quickly between cards reverses smoothly from the current value.
 */
export function PoleStagger({ index, children, className }: PoleStaggerProps) {
  const style = { '--i': index } as CSSProperties;
  return (
    <div
      style={style}
      className={cn(
        '[translate:var(--from-x)_16px] opacity-0 blur-[6px] transition-[opacity,translate,filter] duration-ui ease-out',
        'group-data-[active=true]/pole:[translate:0_0] group-data-[active=true]/pole:opacity-100 group-data-[active=true]/pole:blur-none group-data-[active=true]/pole:delay-[calc(140ms+var(--i)*60ms)]',
        className,
      )}
    >
      {children}
    </div>
  );
}
