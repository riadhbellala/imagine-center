/**
 * Card ↔ course header morph, played by React's <ViewTransition>. Only the clicked card carries
 * the shared names, so the browser snapshots one card instead of all of them.
 */
export type MorphPart = 'card' | 'landmark' | 'title' | 'flags';

export function morphName(part: MorphPart, id: string): string {
  return `course-${part}-${id}`;
}

/** Inline style naming a part (landmark, title, flags) for the browser's view transition. */
export function partName(part: Exclude<MorphPart, 'card'>, id: string) {
  return { viewTransitionName: morphName(part, id), viewTransitionClass: 'morph-part' } as const;
}

// ---- the clicked card (one instance at a time) and the direction of the morph ----
let activeKey: string | null = null;
/**
 * "open": card → page, the landmark, title and flags fly as their own layers.
 * "back": page → card, only the card container morphs; its parts ride inside it, so the
 * landmark stays under the card's paper strip and panel instead of floating above them.
 */
let phase: 'open' | 'back' = 'open';
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

export function subscribeActiveCard(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getActiveCard(): string | null {
  return activeKey;
}

export function setActiveCard(key: string): void {
  activeKey = key;
  phase = 'open';
  notify();
}

export function getMorphPhase(): 'open' | 'back' {
  return phase;
}

export function setMorphPhase(next: 'open' | 'back'): void {
  if (phase === next) return;
  phase = next;
  notify();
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
