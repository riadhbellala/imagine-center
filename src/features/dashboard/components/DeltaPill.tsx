import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

interface DeltaPillProps {
  /** % change; null = not comparable. */
  value: number | null;
  label: string;
  /** On ink surfaces. */
  onDark?: boolean;
}

/** Up = success, down = danger — always with an icon and a sign, never colour alone. */
export function DeltaPill({ value, label, onDark = false }: DeltaPillProps) {
  if (value === null) {
    return (
      <span
        className={cn(
          'inline-flex h-6 items-center gap-1 rounded-pill px-2 text-caption',
          onDark ? 'bg-surface/10 text-surface/70' : 'bg-surface-inset text-ink-600',
        )}
      >
        <Minus className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
        {label}
      </span>
    );
  }
  const up = value >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center gap-1 rounded-pill px-2 text-caption tabular-nums',
        up
          ? onDark
            ? 'bg-success/25 text-surface'
            : 'bg-success-tint text-success-ink'
          : onDark
            ? 'bg-danger/30 text-surface'
            : 'bg-danger-tint text-danger-ink',
      )}
      title={label}
    >
      <Icon className="size-3.5 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
      <span dir="ltr">
        {up ? '+' : '−'}
        {Math.abs(value)}%
      </span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
