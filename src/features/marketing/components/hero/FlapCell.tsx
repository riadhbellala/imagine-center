'use client';

import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils/cn';

const POOL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZÉÈÇ';
/** One half-flip in ms (fold, then unfold). */
const HALF = 90;

interface FlapCellProps {
  /** Target character — or a whole word in word mode (Arabic). */
  value: string;
  /** Delay before this cell starts (ms): the left→right wave. */
  delay: number;
  /** Run of characters shown before landing (Solari feel). 0 in word mode. */
  cycles: number;
  /** Swap without flipping (reduced motion / intro skipped). */
  instant: boolean;
  /** "word" = one wide flap holding a whole word; letters are never split. */
  mode?: 'char' | 'word';
  className?: string;
}

interface FlapState {
  top: string;
  bottom: string;
  fold: string | null;
  unfold: string | null;
}

/**
 * A split-flap cell. Each step: the old top half folds down (rotateX 0 → −90, ease-in) over the
 * new top, then the new bottom half unfolds (90 → 0, ease-out) over the old bottom; a shade
 * darkens the folding half. Starts blank and runs a few random characters before landing.
 */
export function FlapCell({
  value,
  delay,
  cycles,
  instant,
  mode = 'char',
  className,
}: FlapCellProps) {
  const [state, setState] = useState<FlapState>({ top: '', bottom: '', fold: null, unfold: null });
  const shown = useRef('');

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms));

    if (instant) {
      later(() => {
        shown.current = value;
        setState({ top: value, bottom: value, fold: null, unfold: null });
      }, 0);
      return () => timers.forEach(clearTimeout);
    }
    if (shown.current === value) return;

    const steps: string[] = [];
    for (let i = 0; i < cycles; i += 1) {
      steps.push(value === ' ' ? ' ' : (POOL[Math.floor(Math.random() * POOL.length)] ?? 'A'));
    }
    steps.push(value);

    steps.forEach((next, index) => {
      const at = delay + index * HALF * 2;
      later(() => {
        const previous = shown.current;
        shown.current = next;
        setState((s) => ({ ...s, top: next, fold: previous }));
      }, at);
      later(() => setState((s) => ({ ...s, fold: null, unfold: next })), at + HALF);
      later(() => setState((s) => ({ ...s, bottom: next, unfold: null })), at + HALF * 2);
    });
    return () => timers.forEach(clearTimeout);
  }, [value, delay, cycles, instant]);

  const half = 'absolute inset-x-0 h-1/2 overflow-hidden backface-hidden';
  const glyph = 'absolute inset-x-0 flex h-[200%] items-center justify-center';
  const word = mode === 'word';

  return (
    <span
      className={cn(
        'relative block shrink-0 leading-none font-semibold text-surface [perspective:300px]',
        word
          ? 'h-[calc(var(--cell)*1.42)] w-full text-[calc(var(--cell)*0.72)]'
          : 'h-[calc(var(--cell)*1.42)] w-(--cell) text-[calc(var(--cell)*0.78)] uppercase tabular-nums',
        className,
      )}
    >
      <span className={cn(half, 'top-0 rounded-t-[6px] bg-ink-800')}>
        <span className={cn(glyph, 'top-0')}>{state.top}</span>
      </span>
      <span className={cn(half, 'bottom-0 rounded-b-[6px] bg-ink-800')}>
        <span className={cn(glyph, 'bottom-0')}>{state.bottom}</span>
      </span>
      {state.fold !== null ? (
        <span
          className={cn(half, 'top-0 z-10 origin-bottom rounded-t-[6px] bg-ink-800')}
          style={{ animation: `flap-top ${HALF}ms ease-in forwards` }}
        >
          <span className={cn(glyph, 'top-0')}>{state.fold}</span>
          <span className="absolute inset-0 animate-[flap-shade_90ms_ease-in_forwards] bg-ink-900" />
        </span>
      ) : null}
      {state.unfold !== null ? (
        <span
          className={cn(half, 'bottom-0 z-10 origin-top rounded-b-[6px] bg-ink-800')}
          style={{ animation: `flap-bottom ${HALF}ms ease-out forwards` }}
        >
          <span className={cn(glyph, 'bottom-0')}>{state.unfold}</span>
        </span>
      ) : null}
      <span className="pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px -translate-y-1/2 bg-ink-900/90" />
    </span>
  );
}
