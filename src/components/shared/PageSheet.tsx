import type { ComponentPropsWithoutRef, ElementType, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';

import { BrandCurve, type BrandCurveVariant } from '@/components/motion/BrandCurve';
import { cn } from '@/lib/utils/cn';

const pageSheetVariants = cva('relative isolate rounded-sheet sheet-pad', {
  variants: {
    tone: {
      surface: 'bg-surface text-ink-900',
      dark: 'tile-dark',
      sky: 'bg-sky text-ink-900',
    },
  },
  defaultVariants: { tone: 'surface' },
});

/** Brand-line colour per surface: blue on light sheets, white on ink. */
const CURVE_TONE = {
  surface: 'text-brand/[0.13]',
  dark: 'text-surface/[0.12]',
  sky: 'text-brand/[0.2]',
} as const;

interface SheetCurve {
  variant: BrandCurveVariant;
  /** Position/size of the curve inside the sheet. */
  className: string;
  mode?: 'inView' | 'mount';
}

interface PageSheetProps
  extends
    Omit<ComponentPropsWithoutRef<'section'>, 'children'>,
    VariantProps<typeof pageSheetVariants> {
  as?: ElementType;
  /** The brand line drawn behind this sheet's writing. */
  curve?: SheetCurve;
  children: ReactNode;
}

/**
 * The "sheet section wrapper": a white / ink / sky r-sheet panel stacked on the gray canvas,
 * optionally carrying the brand line behind its content.
 */
export function PageSheet({
  as: Comp = 'section',
  tone,
  curve,
  className,
  children,
  ...props
}: PageSheetProps) {
  return (
    <Comp
      className={cn(pageSheetVariants({ tone }), curve && 'overflow-clip', className)}
      {...props}
    >
      {curve ? (
        <BrandCurve
          variant={curve.variant}
          mode={curve.mode}
          className={cn(curve.className, CURVE_TONE[tone ?? 'surface'])}
        />
      ) : null}
      {children}
    </Comp>
  );
}
