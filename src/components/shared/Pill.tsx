import type { ComponentPropsWithoutRef } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils/cn';

const pillVariants = cva('inline-flex w-fit items-center gap-2 rounded-pill whitespace-nowrap', {
  variants: {
    tone: {
      surface: 'bg-surface text-ink-900 shadow-soft',
      inset: 'bg-surface-inset text-ink-600',
      dark: 'bg-ink-900 text-surface',
      brand: 'bg-brand-50 text-brand',
    },
    size: {
      sm: 'h-8 px-3 text-caption',
      md: 'h-10 px-4 text-small',
    },
  },
  defaultVariants: { tone: 'inset', size: 'md' },
});

interface PillProps extends ComponentPropsWithoutRef<'span'>, VariantProps<typeof pillVariants> {}

/** Non-interactive pill (chips, proof line, meta). Interactive pills use Button. */
export function Pill({ tone, size, className, ...props }: PillProps) {
  return <span className={cn(pillVariants({ tone, size }), className)} {...props} />;
}

export { pillVariants };
