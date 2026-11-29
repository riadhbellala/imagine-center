import * as React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';

import { cn } from '@/lib/utils/cn';

/**
 * Pill button — DESIGN.md › Components.
 * - `default` (primary): Imagine Blue / white. Max ONE per view.
 * - `dark`: ink-900 / white.
 * - `secondary`: white + shadow-soft.
 * - `ghost`: text only.
 * Sizes: `lg` = 48px (public), `default` = 40px (dashboard).
 */
const buttonVariants = cva(
  'group/button inline-flex shrink-0 pressable items-center justify-center gap-2 rounded-pill font-medium whitespace-nowrap focus-ring outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-5',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary-hover',
        dark: 'bg-ink-900 text-surface hover:bg-ink-800',
        secondary: 'bg-surface text-ink-900 shadow-soft hover:bg-surface-inset',
        ghost: 'text-ink-900 hover:bg-surface-inset aria-expanded:bg-surface-inset',
        /** White pill with ink text — primary action on blue or ink surfaces. */
        inverse: 'bg-surface text-ink-900 hover:bg-surface-inset',
        /** Hairline white outline — secondary action on blue or ink surfaces. */
        inverseOutline:
          'border border-surface/30 text-surface hover:border-surface/60 hover:bg-surface/10',
        destructive: 'bg-danger-tint text-danger-ink hover:bg-danger-tint/70',
        link: 'h-auto px-0 text-primary underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-10 px-5 text-small',
        sm: 'h-9 px-4 text-small',
        lg: 'h-12 px-6 text-body',
        icon: 'size-10',
        'icon-sm': 'size-9',
        'icon-lg': 'size-12',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

interface ButtonProps extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

function Button({
  className,
  variant = 'default',
  size = 'default',
  asChild = false,
  ...props
}: ButtonProps) {
  const Comp = asChild ? Slot.Root : 'button';

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
