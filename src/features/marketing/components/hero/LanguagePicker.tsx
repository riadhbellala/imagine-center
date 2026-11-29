'use client';

import { useRef, type KeyboardEvent } from 'react';
import * as m from 'motion/react-m';

import { FlagCircle } from '@/components/shared/FlagCircle';
import { SPRING } from '@/lib/config/motion';
import type { FlagCode } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface LanguagePickerProps {
  label: string;
  groupLabel: string;
  options: Array<{ id: string; name: string; flag: FlagCode }>;
  value: number;
  onChange: (index: number) => void;
  /** Intro stagger start (s). */
  delay: number;
}

/** Five round flag chips as a radiogroup (arrow keys); active = brand ring + slight scale. */
export function LanguagePicker({
  label,
  groupLabel,
  options,
  value,
  onChange,
  delay,
}: LanguagePickerProps) {
  const refs = useRef<Array<HTMLButtonElement | null>>([]);

  function onKey(event: KeyboardEvent<HTMLDivElement>) {
    const forward = ['ArrowRight', 'ArrowDown'];
    const back = ['ArrowLeft', 'ArrowUp'];
    if (![...forward, ...back].includes(event.key)) return;
    event.preventDefault();
    const rtl = getComputedStyle(event.currentTarget).direction === 'rtl';
    let step = forward.includes(event.key) ? 1 : -1;
    if (rtl && (event.key === 'ArrowRight' || event.key === 'ArrowLeft')) step = -step;
    const next = (value + step + options.length) % options.length;
    onChange(next);
    refs.current[next]?.focus();
  }

  return (
    <div className="flex flex-col gap-3">
      <span className="text-caption text-ink-600">{label}</span>
      <div
        role="radiogroup"
        aria-label={groupLabel}
        onKeyDown={onKey}
        className="flex flex-wrap gap-3"
      >
        {options.map((option, index) => {
          const active = index === value;
          return (
            <m.span
              key={option.id}
              initial={{ opacity: 0, y: 10, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.5, delay: delay + index * 0.05, ease: [0.2, 0.8, 0.2, 1] }}
            >
              <m.button
                ref={(node) => {
                  refs.current[index] = node;
                }}
                type="button"
                role="radio"
                aria-checked={active}
                aria-label={option.name}
                tabIndex={active ? 0 : -1}
                onClick={() => onChange(index)}
                animate={{ scale: active ? 1.08 : 1 }}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING.snappy}
                className={cn(
                  'relative grid size-11 place-items-center rounded-pill bg-surface shadow-soft focus-ring transition-shadow duration-ui outline-none',
                  active
                    ? 'ring-2 ring-brand ring-offset-2 ring-offset-surface'
                    : 'hover:shadow-float',
                )}
              >
                <FlagCircle code={option.flag} className="size-9" />
              </m.button>
            </m.span>
          );
        })}
      </div>
    </div>
  );
}
