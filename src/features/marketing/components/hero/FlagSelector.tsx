'use client';

import type { KeyboardEvent, MutableRefObject } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';

import ca from 'flag-icons/flags/1x1/ca.svg';
import de from 'flag-icons/flags/1x1/de.svg';
import es from 'flag-icons/flags/1x1/es.svg';
import fr from 'flag-icons/flags/1x1/fr.svg';
import gb from 'flag-icons/flags/1x1/gb.svg';
import tr from 'flag-icons/flags/1x1/tr.svg';
import us from 'flag-icons/flags/1x1/us.svg';
import { DURATION, EASE_OUT, SPRING } from '@/lib/config/motion';
import type { FlagCode } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

/** flag-icons square (1x1) artwork, made for circles; only the flags we use are bundled. */
type SvgModule = string | { src: string } | { default: string | { src: string } };

const FLAG_SRC: Record<FlagCode, SvgModule> = {
  CA: ca,
  DE: de,
  ES: es,
  FR: fr,
  GB: gb,
  TR: tr,
  US: us,
};

/** Static SVG imports resolve to a URL string or a `{ src }` object depending on the bundler. */
function flagUrl(mod: SvgModule): string {
  if (typeof mod === 'string') return mod;
  if ('src' in mod) return mod.src;
  return flagUrl(mod.default);
}

interface FlagSelectorProps {
  label: string;
  groupLabel: string;
  options: Array<{ id: string; name: string; lower: string; flag: FlagCode }>;
  value: number;
  onChange: (index: number) => void;
  /** Flag elements, read by the hero to start the path at the active flag. */
  flagRefs: MutableRefObject<Array<HTMLButtonElement | null>>;
  /** Bumps on every change: phones show a pulse on the active flag instead of the path. */
  pulseKey: number;
}

/** "Dites-le en" + five small flags (radiogroup, arrow keys); the active name rolls beside them. */
export function FlagSelector({
  label,
  groupLabel,
  options,
  value,
  onChange,
  flagRefs,
  pulseKey,
}: FlagSelectorProps) {
  const current = options[value];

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
    flagRefs.current[next]?.focus();
  }

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="text-body text-ink-600">{label}</span>
      <div
        role="radiogroup"
        aria-label={groupLabel}
        onKeyDown={onKey}
        className="flex items-center gap-2"
      >
        {options.map((option, index) => {
          const active = index === value;
          return (
            <m.button
              key={option.id}
              ref={(node) => {
                flagRefs.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={active}
              aria-label={option.name}
              tabIndex={active ? 0 : -1}
              onClick={() => onChange(index)}
              animate={{ scale: active ? 1.12 : 1 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.92 }}
              transition={SPRING.snappy}
              className={cn(
                'relative grid size-7 place-items-center rounded-pill shadow-soft ring-2 focus-ring outline-none',
                active ? 'ring-brand' : 'ring-surface',
              )}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny static SVG flag */}
              <img
                src={flagUrl(FLAG_SRC[option.flag])}
                alt=""
                width={28}
                height={28}
                className="size-7 rounded-pill object-cover"
              />
              {active ? (
                <m.span
                  key={pulseKey}
                  aria-hidden="true"
                  className="absolute inset-0 rounded-pill ring-2 ring-brand lg:hidden"
                  initial={{ scale: 1, opacity: 0.8 }}
                  animate={{ scale: 1.7, opacity: 0 }}
                  transition={{ duration: 0.8, ease: EASE_OUT }}
                />
              ) : null}
            </m.button>
          );
        })}
      </div>
      <span
        aria-hidden="true"
        className="relative inline-grid overflow-hidden text-body font-medium text-ink-900"
      >
        <AnimatePresence initial={false} mode="popLayout">
          <m.span
            key={current?.id}
            className="block whitespace-nowrap"
            initial={{ y: '110%' }}
            animate={{ y: '0%' }}
            exit={{ y: '-110%' }}
            transition={{ duration: DURATION.ui + 0.08, ease: EASE_OUT }}
          >
            {current?.lower}
          </m.span>
        </AnimatePresence>
      </span>
    </div>
  );
}
