'use client';

import * as m from 'motion/react-m';

import { FlapCell } from './FlapCell';

/** Fixed cell count so the board never changes size ("LE FRANÇAIS" = 11). */
export const BOARD_CELLS = 11;
const STAGGER = 35;

interface DepartureBoardProps {
  learnLabel: string;
  goLabel: string;
  language: string;
  city: string;
  /** Bumps on every pair change (status light blinks). */
  changeKey: number;
  /** Start delay of the first row (intro). */
  delay: number;
  instant: boolean;
  /** Arabic: whole-word flaps, never per letter (letters must stay joined). */
  wordMode: boolean;
  rtl: boolean;
  /** Anchor for the flight path ("BATNA" marker). */
  markerRef?: (node: HTMLSpanElement | null) => void;
  batnaLabel: string;
}

function pad(text: string): string[] {
  const chars = [...text.slice(0, BOARD_CELLS)];
  while (chars.length < BOARD_CELLS) chars.push(' ');
  return chars;
}

/** Tactile ink tile with two split-flap rows: "J'APPRENDS …" / "JE PARS À …" + status light. */
export function DepartureBoard({
  learnLabel,
  goLabel,
  language,
  city,
  changeKey,
  delay,
  instant,
  wordMode,
  rtl,
  markerRef,
  batnaLabel,
}: DepartureBoardProps) {
  const rows = [
    { label: learnLabel, text: language, offset: 0 },
    { label: goLabel, text: city, offset: 120 },
  ];

  return (
    <div
      aria-hidden="true"
      className="@container/board relative flex flex-col gap-2.5 rounded-card tile-dark p-3.5 shadow-[inset_0_1px_0_color-mix(in_oklab,var(--color-surface)_8%,transparent)] sm:p-4"
    >
      {rows.map((row, rowIndex) => (
        <div key={row.label} className="flex flex-col gap-1.5 sm:flex-row sm:items-center sm:gap-4">
          <span className="w-24 shrink-0 text-[0.6875rem] font-medium tracking-[0.12em] text-surface/50 rtl:tracking-normal">
            {row.label}
          </span>
          <div className="flex min-w-0 flex-1 items-center gap-1 [--cell:clamp(1.125rem,calc((100cqw-1rem)/11-0.25rem),2.125rem)] sm:[--cell:clamp(1.125rem,calc((100cqw-8.5rem)/11-0.25rem),2.125rem)]">
            {wordMode ? (
              <FlapCell
                value={row.text}
                delay={delay + row.offset}
                cycles={0}
                instant={instant}
                mode="word"
              />
            ) : (
              pad(row.text).map((char, i) => (
                <FlapCell
                  key={i}
                  value={char}
                  delay={delay + row.offset + (rtl ? BOARD_CELLS - 1 - i : i) * STAGGER}
                  cycles={char === ' ' ? 1 : 2 + ((i + rowIndex) % 3)}
                  instant={instant}
                />
              ))
            )}
            {rowIndex === 1 ? (
              <m.span
                key={changeKey}
                className="ms-1 size-2 shrink-0 rounded-pill bg-brand"
                initial={{ opacity: 0.25, scale: 0.8 }}
                animate={{ opacity: [0.25, 1, 0.35], scale: [0.8, 1.25, 1] }}
                transition={{ duration: 0.9, delay: (delay + 600) / 1000, times: [0, 0.4, 1] }}
              />
            ) : null}
          </div>
        </div>
      ))}
      <span
        ref={markerRef}
        className="absolute start-4 -bottom-7 hidden items-center gap-1.5 text-[0.6875rem] font-medium tracking-[0.14em] text-ink-400 lg:inline-flex rtl:tracking-normal"
      >
        <span className="size-1.5 rounded-pill bg-brand" />
        {batnaLabel}
      </span>
    </div>
  );
}
