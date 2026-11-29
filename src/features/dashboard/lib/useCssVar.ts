'use client';

import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/**
 * Reads a design token (CSS custom property) for libraries that need a literal colour
 * (Recharts). Tokens stay the single source of truth; no hex in components.
 */
export function useCssVar(name: string, fallback = 'currentColor'): string {
  return useSyncExternalStore(
    noop,
    () => getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback,
    () => fallback,
  );
}
