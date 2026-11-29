'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';

import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface SegmentedControlProps<T extends string> {
  options: ReadonlyArray<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  /** Accessible name of the group. */
  label: string;
  className?: string;
}

/** Inset track + ink pill gliding on the snappy spring (DESIGN.md › segmented control). */
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: SegmentedControlProps<T>) {
  const uid = useId();
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('flex h-11 items-center gap-0.5 rounded-pill bg-surface-inset p-1', className)}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'relative isolate inline-flex h-full flex-1 items-center justify-center rounded-pill px-3 text-small font-medium whitespace-nowrap focus-ring transition-[color,scale] duration-ui outline-none active:scale-[0.97]',
              active ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
            )}
          >
            {active ? (
              <m.span
                layoutId={`${uid}-segment`}
                transition={SPRING.snappy}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
              />
            ) : null}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
