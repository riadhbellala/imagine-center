import Image from 'next/image';
import { cva, type VariantProps } from 'class-variance-authority';

import { siteConfig } from '@/lib/config/site';
import { cn } from '@/lib/utils/cn';

// TODO: replace with official logo (drop /public/logo.svg and pass `src`).

const logoVariants = cva('inline-flex items-center gap-2.5', {
  variants: {
    variant: {
      dark: 'text-ink-900',
      light: 'text-surface',
    },
  },
  defaultVariants: { variant: 'dark' },
});

interface LogoProps extends VariantProps<typeof logoVariants> {
  /** Official logo file (e.g. "/logo.svg"). When set, replaces the temporary mark + wordmark. */
  src?: string;
  width?: number;
  height?: number;
  /** Collapse the wordmark to the mark only (width animates). */
  collapsed?: boolean;
  className?: string;
}

/** Temporary geometric mark: a mortarboard built from a rhombus, a cup and a tassel. */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="currentColor">
      <path d="M16 5 30 12.2 16 19.4 2 12.2Z" />
      <path d="M8 16.4 16 20.5 24 16.4V22c0 2.2-3.6 4-8 4s-8-1.8-8-4Z" />
      <rect x="28.4" y="12.6" width="1.6" height="8.2" rx="0.8" />
      <circle cx="29.2" cy="22.2" r="1.8" />
    </svg>
  );
}

/** Mark + stacked wordmark "IMAGINE / CENTER". Variants: dark (ink) and light (white). */
export function Logo({
  variant,
  src,
  width = 140,
  height = 36,
  collapsed = false,
  className,
}: LogoProps) {
  if (src) {
    return (
      <Image
        src={src}
        width={width}
        height={height}
        alt={siteConfig.name}
        className={cn('h-9 w-auto', className)}
      />
    );
  }

  return (
    <span
      className={cn(
        logoVariants({ variant }),
        collapsed && 'gap-0',
        'transition-[gap] duration-slow ease-out',
        className,
      )}
      dir="ltr"
    >
      <LogoMark className="size-8 shrink-0" />
      <span
        className={cn(
          'grid transition-[grid-template-columns,opacity] duration-slow ease-out',
          collapsed ? 'grid-cols-[0fr] opacity-0' : 'grid-cols-[1fr] opacity-100',
        )}
      >
        <span className="flex min-w-0 flex-col overflow-hidden font-[family-name:var(--font-instrument-sans)] leading-none">
          <span className="text-[1.0625rem] font-semibold tracking-[-0.01em]">IMAGINE</span>
          <span className="mt-1 text-[0.53rem] font-medium tracking-[0.35em]">CENTER</span>
        </span>
      </span>
      <span className="sr-only">{siteConfig.name}</span>
    </span>
  );
}
