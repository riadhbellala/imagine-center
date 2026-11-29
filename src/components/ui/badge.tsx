import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';

import { cn } from '@/lib/utils/cn';

/** Status pill — 10% tint background + AA-contrast same-hue text (DESIGN.md › Color). */
const badgeVariants = cva(
  'group/badge inline-flex h-6 w-fit shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-pill px-2.5 text-caption whitespace-nowrap tabular-nums focus-ring [&>svg]:pointer-events-none [&>svg]:size-3.5!',
  {
    variants: {
      variant: {
        default: 'bg-surface-inset text-ink-600',
        brand: 'bg-brand-50 text-brand',
        dark: 'bg-ink-900 text-surface',
        success: 'bg-success-tint text-success-ink',
        warning: 'bg-warning-tint text-warning-ink',
        danger: 'bg-danger-tint text-danger-ink',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

interface BadgeProps extends React.ComponentProps<'span'>, VariantProps<typeof badgeVariants> {
  asChild?: boolean;
}

function Badge({ className, variant = 'default', asChild = false, ...props }: BadgeProps) {
  const Comp = asChild ? Slot.Root : 'span';

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  );
}

export { Badge, badgeVariants };
export type { BadgeProps };
