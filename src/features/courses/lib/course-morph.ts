/**
 * Card ↔ course header morph, played by React's <ViewTransition>. Only the clicked card carries
 * the shared names, so the browser snapshots one card instead of all of them.
 */
export type MorphPart = 'card' | 'landmark' | 'title' | 'flags';

export function morphName(part: MorphPart, id: string): string {
  return `course-${part}-${id}`;
}

// ---- the clicked card (one instance at a time) ----
let activeKey: string | null = null;
const listeners = new Set<() => void>();

export function subscribeActiveCard(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getActiveCard(): string | null {
  return activeKey;
}

export function setActiveCard(key: string): void {
  activeKey = key;
  listeners.forEach((listener) => listener());
}

// ---- where the card was clicked (scroll position to restore before the reverse morph) ----
const KEY = 'imagine:course-origin';

export interface CourseOrigin {
  path: string;
  y: number;
}

export function saveOrigin(): void {
  try {
    const origin: CourseOrigin = { path: window.location.pathname, y: window.scrollY };
    sessionStorage.setItem(KEY, JSON.stringify(origin));
  } catch {
    // storage unavailable: the browser's own scroll restoration applies
    return;
  }
  // We restore the scroll ourselves, after the old page has been captured.
  if (canMorph()) window.history.scrollRestoration = 'manual';
}

export function readOrigin(): CourseOrigin | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CourseOrigin) : null;
  } catch {
    return null;
  }
}

export function canMorph(): boolean {
  return (
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}
