'use client';

import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ArrowRight } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

import { RollingLabel } from './RollingLabel';

const fillButton = cva(
  'group/roll relative isolate inline-flex shrink-0 items-center justify-center gap-2 overflow-hidden rounded-pill font-medium whitespace-nowrap focus-ring transition-[scale,translate,box-shadow,color,border-color,background-color] duration-[450ms] ease-out outline-none select-none active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'bg-brand text-surface can-hover:hover:-translate-y-px can-hover:hover:shadow-float',
        dark: 'bg-ink-900 text-surface can-hover:hover:-translate-y-px can-hover:hover:shadow-float',
        light: 'bg-surface text-ink-900 hover:text-surface focus-visible:text-surface',
        outline:
          'border border-ink-900/15 text-ink-900 hover:border-ink-900 hover:text-surface focus-visible:text-surface',
        ghost: 'text-ink-600 hover:text-ink-900 focus-visible:text-ink-900',
        outlineLight:
          'border border-surface/25 text-surface hover:border-surface hover:text-ink-900 focus-visible:text-ink-900',
      },
      size: {
        lg: 'h-12 px-6 text-body',
        md: 'h-10 px-5 text-small',
        icon: 'size-10',
      },
    },
    defaultVariants: { variant: 'primary', size: 'lg' },
  },
);

/** The color of the origin-aware hover fill, per variant. */
const FILL: Record<NonNullable<VariantProps<typeof fillButton>['variant']>, string> = {
  primary: 'bg-ink-900',
  dark: 'bg-brand',
  light: 'bg-ink-900',
  outline: 'bg-ink-900',
  outlineLight: 'bg-surface',
  ghost: 'bg-surface-inset',
};

interface FillButtonProps extends VariantProps<typeof fillButton> {
  children?: ReactNode;
  /** Internal route (i18n Link) or external URL (`external`). Omit for a <button>. */
  href?: string;
  external?: boolean;
  type?: 'button' | 'submit';
  onClick?: () => void;
  disabled?: boolean;
  /** Trailing arrow that nudges 3px in the reading direction. */
  arrow?: boolean;
  /** Leading icon (e.g. WhatsApp). */
  icon?: ReactNode;
  /** Required for icon-only buttons. */
  'aria-label'?: string;
  /** Link only: keep the scroll position (e.g. opening an overlay route). */
  scroll?: boolean;
  className?: string;
}

/**
 * Pill whose hover fill is a circle growing from the exact pointer entry point and
 * collapsing toward the exit point (origin-aware). Label rolls; press scales to 0.97.
 * CSS transitions only → interruptible at any point.
 */
export function FillButton({
  variant = 'primary',
  size = 'lg',
  children,
  href,
  external = false,
  type = 'button',
  onClick,
  disabled,
  arrow = false,
  icon,
  scroll,
  className,
  ...rest
}: FillButtonProps) {
  const ref = useRef<HTMLElement | null>(null);
  const [fill, setFill] = useState({ x: 0, y: 0, d: 0, on: false });

  function place(event: PointerEvent<HTMLElement>, on: boolean) {
    const rect = event.currentTarget.getBoundingClientRect();
    // Diameter = 2 × diagonal, so a circle centred anywhere inside covers the whole pill.
    const d = Math.hypot(rect.width, rect.height) * 2;
    setFill({ x: event.clientX - rect.left, y: event.clientY - rect.top, d, on });
  }

  function focusFill(on: boolean) {
    const node = ref.current;
    if (!node) return;
    if (on && !node.matches(':focus-visible')) return;
    const rect = node.getBoundingClientRect();
    setFill({
      x: rect.width / 2,
      y: rect.height / 2,
      d: Math.hypot(rect.width, rect.height) * 2,
      on,
    });
  }

  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -z-10 rounded-full transition-[scale] duration-[650ms] ease-out',
          FILL[variant ?? 'primary'],
        )}
        style={{
          left: fill.x,
          top: fill.y,
          width: fill.d,
          height: fill.d,
          translate: '-50% -50%',
          scale: fill.on ? 1 : 0,
        }}
      />
      {icon}
      {children ? <RollingLabel>{children}</RollingLabel> : null}
      {arrow ? (
        <ArrowRight
          aria-hidden="true"
          strokeWidth={1.75}
          className="size-[1.1em] transition-[translate] duration-[450ms] ease-out group-hover/roll:translate-x-[3px] rtl:-scale-x-100 rtl:group-hover/roll:-translate-x-[3px]"
        />
      ) : null}
    </>
  );

  const shared = {
    className: cn(fillButton({ variant, size }), className),
    onPointerEnter: (event: PointerEvent<HTMLElement>) => place(event, true),
    onPointerLeave: (event: PointerEvent<HTMLElement>) => place(event, false),
    onFocus: () => focusFill(true),
    onBlur: () => focusFill(false),
    ...rest,
  };

  if (href && external) {
    return (
      <a
        ref={(node) => {
          ref.current = node;
        }}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        {...shared}
      >
        {content}
      </a>
    );
  }

  if (href) {
    return (
      <Link
        ref={(node: HTMLAnchorElement | null) => {
          ref.current = node;
        }}
        href={href}
        scroll={scroll}
        onClick={onClick}
        {...shared}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={(node) => {
        ref.current = node;
      }}
      type={type}
      onClick={onClick}
      disabled={disabled}
      {...shared}
    >
      {content}
    </button>
  );
}
