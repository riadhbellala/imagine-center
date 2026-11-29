'use client';

import { Plane } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';

import { DURATION, EASE_OUT } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface StripDestination {
  id: string;
  name: string;
  code: string;
}

interface BoardingPassStripProps {
  from: string;
  destinations: StripDestination[];
  selected: string;
  onSelect: (id: string | null) => void;
}

/**
 * Mini boarding pass on ink: ALG ✈ destination code (rolls when it changes), a perforated
 * divider, and destination chips that re-route the pass on hover / focus / tap.
 */
export function BoardingPassStrip({
  from,
  destinations,
  selected,
  onSelect,
}: BoardingPassStripProps) {
  const current =
    destinations.find((destination) => destination.id === selected) ?? destinations[0];

  return (
    <div className="flex flex-col gap-3 rounded-card bg-surface/[0.06] p-4">
      <div className="flex items-center gap-3 text-h3 tabular-nums" dir="ltr">
        <span>{from}</span>
        <span aria-hidden="true" className="relative flex flex-1 items-center text-surface/50">
          <span className="h-px flex-1 bg-surface/25" />
          <m.span
            key={current?.code}
            initial={{ x: -12, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ duration: DURATION.reveal, ease: EASE_OUT }}
            className="mx-2 inline-flex"
          >
            <Plane className="size-4" strokeWidth={1.75} />
          </m.span>
          <span className="h-px flex-1 bg-surface/25" />
        </span>
        <span className="relative inline-flex h-[1.2em] w-[3ch] overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <m.span
              key={current?.code}
              initial={{ y: '100%', opacity: 0 }}
              animate={{ y: '0%', opacity: 1 }}
              exit={{ y: '-100%', opacity: 0 }}
              transition={{ duration: DURATION.ui, ease: EASE_OUT }}
              className="absolute inset-0"
            >
              {current?.code}
            </m.span>
          </AnimatePresence>
        </span>
      </div>
      <div aria-hidden="true" className="border-t border-dashed border-surface/25" />
      <ul
        className="flex flex-wrap gap-1.5"
        onPointerLeave={() => onSelect(null)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) onSelect(null);
        }}
      >
        {destinations.map((destination) => {
          const on = destination.id === current?.id;
          return (
            <li key={destination.id}>
              <button
                type="button"
                aria-pressed={on}
                onPointerEnter={() => onSelect(destination.id)}
                onFocus={() => onSelect(destination.id)}
                onClick={() => onSelect(destination.id)}
                className={cn(
                  'inline-flex h-9 items-center rounded-pill px-3.5 text-caption focus-ring transition-[background-color,color,scale,translate] duration-ui ease-out outline-none active:scale-[0.96]',
                  on
                    ? '-translate-y-0.5 bg-surface text-ink-900'
                    : 'bg-surface/10 text-surface hover:bg-surface/20',
                )}
              >
                {destination.name}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
