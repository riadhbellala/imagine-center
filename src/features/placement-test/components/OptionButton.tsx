'use client';

import type { KeyboardEvent, Ref } from 'react';
import * as m from 'motion/react-m';

import { EASE_OUT } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface OptionButtonProps {
  letter: string;
  label: string;
  selected: boolean;
  /** Roving tabindex: only one option of the group is tabbable. */
  tabbable: boolean;
  onSelect: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef?: Ref<HTMLButtonElement>;
}

/** A large radio option with a letter key badge (A–D). Hover lifts; selection rings in brand. */
export function OptionButton({
  letter,
  label,
  selected,
  tabbable,
  onSelect,
  onKeyDown,
  buttonRef,
}: OptionButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={tabbable ? 0 : -1}
      onClick={onSelect}
      onKeyDown={onKeyDown}
      className={cn(
        'group/option flex min-h-[60px] w-full items-center gap-4 rounded-card px-4 py-3 text-start text-body focus-ring transition-[translate,box-shadow,background-color] duration-ui ease-out outline-none active:scale-[0.99]',
        selected
          ? 'bg-sky shadow-[inset_0_0_0_2px_var(--color-brand)]'
          : 'bg-surface-inset can-hover:hover:-translate-y-0.5 can-hover:hover:shadow-[inset_0_0_0_1px_var(--color-ink-200),var(--shadow-soft)]',
      )}
    >
      <m.span
        aria-hidden="true"
        animate={selected ? { scale: [0.8, 1.12, 1] } : { scale: 1 }}
        // Keyframed pop → tween (springs only support two keyframes).
        transition={{ duration: 0.35, times: [0, 0.6, 1], ease: EASE_OUT }}
        className={cn(
          'inline-flex size-8 shrink-0 items-center justify-center rounded-pill text-small font-semibold transition-colors duration-ui',
          selected ? 'bg-brand text-surface' : 'bg-surface text-ink-900',
        )}
      >
        {letter}
      </m.span>
      <span className="text-ink-900">{label}</span>
    </button>
  );
}
