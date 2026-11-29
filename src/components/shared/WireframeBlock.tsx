import type { CSSProperties, ReactNode } from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/utils/cn';

const wireframeVariants = cva('flex flex-col gap-6 rounded-card border border-dashed p-6', {
  variants: {
    tone: {
      light: 'border-ink-200 bg-surface-inset text-ink-900',
      dark: 'border-surface/20 bg-ink-900 text-surface',
    },
  },
  defaultVariants: { tone: 'light' },
});

interface WireframeBlockProps extends VariantProps<typeof wireframeVariants> {
  /** @deprecated Numbered labels were removed from the design; kept for call-site compatibility. */
  number?: string;
  /** Section name (translated). */
  name: string;
  /** One-line purpose (translated). */
  purpose: string;
  /** Optional status line, e.g. the record count coming from lib/data. */
  meta?: string;
  /** Minimum block height in px. */
  minHeight?: number;
  /** Heading level for the section name (one h1 per page). */
  as?: 'h1' | 'h2' | 'h3';
  headingId?: string;
  /** Optional inner sketch. */
  children?: ReactNode;
  className?: string;
}

/**
 * Step-1 placeholder for a screen section. Later steps replace the inside of each feature
 * section component; page structure stays the same.
 */
export function WireframeBlock({
  name,
  purpose,
  meta,
  minHeight = 160,
  as: Heading = 'h2',
  headingId,
  tone,
  children,
  className,
}: WireframeBlockProps) {
  const t = useTranslations('common.wireframe');
  const onDark = tone === 'dark';
  const style: CSSProperties = { minBlockSize: minHeight };

  return (
    <div data-wireframe="" className={cn(wireframeVariants({ tone }), className)} style={style}>
      <div className="flex flex-col items-start gap-3">
        <span className={cn('text-caption', onDark ? 'text-ink-300' : 'text-ink-600')}>
          {t('label')}
        </span>
        <Heading id={headingId} className="text-h3">
          {name}
        </Heading>
        <p className={cn('measure text-small', onDark ? 'text-ink-200' : 'text-ink-600')}>
          {purpose}
        </p>
        {meta ? (
          <p className={cn('text-caption tabular-nums', onDark ? 'text-ink-200' : 'text-ink-600')}>
            {meta}
          </p>
        ) : null}
      </div>
      {children ? <div className="flex-1">{children}</div> : null}
    </div>
  );
}
