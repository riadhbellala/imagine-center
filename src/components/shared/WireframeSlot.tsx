import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils/cn';

const slotVariants = cva('min-h-16 rounded-input', {
  variants: {
    tone: {
      surface: 'bg-surface',
      inset: 'bg-surface-inset',
      dark: 'tile-dark',
      blue: 'tile-blue',
      brand: 'bg-brand',
      ghost: 'border border-dashed border-ink-200',
    },
  },
  defaultVariants: { tone: 'surface' },
});

interface WireframeSlotProps extends VariantProps<typeof slotVariants> {
  className?: string;
}

/** Unlabeled inner placeholder used to sketch a block's internal layout. */
export function WireframeSlot({ tone, className }: WireframeSlotProps) {
  return <div aria-hidden="true" className={cn(slotVariants({ tone }), className)} />;
}
