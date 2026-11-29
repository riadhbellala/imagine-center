'use client';

import type { Ref } from 'react';
import * as m from 'motion/react-m';
import { useScroll } from 'motion/react';

import { Magnetic } from '@/components/motion/Magnetic';
import { RollingLabel } from '@/components/motion/RollingLabel';
import { SPRING } from '@/lib/config/motion';

interface ScrollProgressButtonProps {
  open: boolean;
  label: string;
  ariaLabel: string;
  controls: string;
  onToggle: () => void;
  buttonRef: Ref<HTMLButtonElement>;
}

const SIZE = 52;
const R = 24.5;

/**
 * Menu button: a brand ring around the icon draws with page progress (motion value, no
 * re-renders); the two lines morph into an X. Desktop adds a rolling "Menu" label.
 */
export function ScrollProgressButton({
  open,
  label,
  ariaLabel,
  controls,
  onToggle,
  buttonRef,
}: ScrollProgressButtonProps) {
  const { scrollYProgress } = useScroll();

  return (
    <Magnetic strength={4}>
      <button
        ref={buttonRef}
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={controls}
        aria-label={ariaLabel}
        className="group/menu group/roll inline-flex h-[52px] items-center rounded-pill bg-surface text-ink-900 shadow-soft focus-ring transition-[box-shadow,scale] duration-ui outline-none hover:shadow-float active:scale-[0.97] md:pe-5"
      >
        <span className="relative grid size-[52px] shrink-0 place-items-center">
          <svg
            viewBox={`0 0 ${SIZE} ${SIZE}`}
            className="absolute inset-0 -rotate-90"
            aria-hidden="true"
          >
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              stroke="var(--color-ink-200)"
              strokeWidth={2}
            />
            <m.circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              stroke="var(--color-brand)"
              strokeLinecap="round"
              className="[stroke-width:2] transition-[stroke-width] duration-ui group-hover/menu:[stroke-width:3]"
              style={{ pathLength: scrollYProgress }}
            />
          </svg>
          <span aria-hidden="true" className="relative block h-3 w-5">
            <m.span
              className="absolute inset-x-0 top-0 h-0.5 rounded-pill bg-current"
              animate={open ? { rotate: 45, y: 5 } : { rotate: 0, y: 0 }}
              transition={SPRING.snappy}
            />
            <m.span
              className="absolute inset-x-0 bottom-0 h-0.5 rounded-pill bg-current"
              animate={open ? { rotate: -45, y: -5, scaleX: 1 } : { rotate: 0, y: 0, scaleX: 0.7 }}
              style={{ originX: 1 }}
              transition={SPRING.snappy}
            />
          </span>
        </span>
        <span className="hidden text-small font-medium md:inline-flex">
          <RollingLabel>{label}</RollingLabel>
        </span>
      </button>
    </Magnetic>
  );
}
