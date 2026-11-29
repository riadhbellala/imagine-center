import type { LucideIcon } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

const tileVariants = cva(
  'relative flex aspect-[4/5] flex-col justify-between rounded-tile p-5 text-start',
  {
    variants: {
      tone: {
        dark: 'tile-dark',
        blue: 'tile-blue',
      },
    },
    defaultVariants: { tone: 'dark' },
  },
);

interface TactileTileProps extends VariantProps<typeof tileVariants> {
  icon: LucideIcon;
  /** Two-line label, bottom-start. */
  label: string;
  /** When set, the whole tile is a link (pressable). */
  href?: string;
  className?: string;
}

/**
 * Tactile tile — dark (ink gradient) or blue (ONE per page). Icon top-start,
 * label bottom-start, aspect ~4/5, r-tile 28.
 */
export function TactileTile({ tone, icon: Icon, label, href, className }: TactileTileProps) {
  const content = (
    <>
      <Icon className="size-6" strokeWidth={1.75} aria-hidden="true" />
      <span className="max-w-[12ch] text-h4">{label}</span>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={cn(tileVariants({ tone }), 'pressable focus-ring outline-none', className)}
      >
        {content}
      </Link>
    );
  }

  return <div className={cn(tileVariants({ tone }), className)}>{content}</div>;
}
