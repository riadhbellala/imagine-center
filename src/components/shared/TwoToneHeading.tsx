import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils/cn';

const headingVariants = cva('', {
  variants: {
    size: {
      display: 'text-display',
      h1: 'text-h1',
      h2: 'text-h2',
      h3: 'text-h3',
    },
  },
  defaultVariants: { size: 'h2' },
});

/** An optional accent: either ONE brand-blue word or ONE serif-italic phrase — never both. */
type HeadingAccent = { text: string; style: 'brand' } | { text: string; style: 'serif' };

interface TwoToneHeadingProps extends VariantProps<typeof headingVariants> {
  /** First part, set in ink-400. Only used at ≥24px (all sizes here are ≥24px). */
  muted: string;
  /** Second part, set in ink-900. */
  strong: string;
  accent?: HeadingAccent;
  /** Break the two parts onto separate lines. */
  stacked?: boolean;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  tone?: 'light' | 'dark';
  className?: string;
}

/** Two-tone headline: "Votre rêve, / notre inspiration." */
export function TwoToneHeading({
  muted,
  strong,
  accent,
  stacked = true,
  size,
  as: Heading = 'h2',
  id,
  tone = 'light',
  className,
}: TwoToneHeadingProps) {
  const onDark = tone === 'dark';

  return (
    <Heading id={id} className={cn(headingVariants({ size }), className)}>
      <span className={cn(onDark ? 'text-surface/55' : 'text-ink-400', stacked && 'block')}>
        {muted}
      </span>{' '}
      <span className={onDark ? 'text-surface' : 'text-ink-900'}>
        {strong}
        {accent ? (
          <>
            {' '}
            <span
              className={
                accent.style === 'brand' ? 'text-brand' : 'font-accent-italic text-current'
              }
            >
              {accent.text}
            </span>
          </>
        ) : null}
      </span>
    </Heading>
  );
}
