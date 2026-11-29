import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

interface ContainerProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  as?: ElementType;
  children: ReactNode;
}

/** Content column inside a sheet: max 1120px, centered, 12-column grid lives inside. */
export function Container({ as: Comp = 'div', className, children, ...props }: ContainerProps) {
  return (
    <Comp className={cn('container-content', className)} {...props}>
      {children}
    </Comp>
  );
}
