/**
 * Remembers that the course page was opened from a Landmark card in this tab, so
 * "← Tous les cours" can go back (reverse morph into the same card, scroll restored) instead of
 * opening /cours.
 */
const KEY = 'imagine:course-from-card';

export function markCourseOrigin(): void {
  try {
    sessionStorage.setItem(KEY, window.location.pathname + window.location.search);
  } catch {
    // storage unavailable: the back button falls back to /cours
  }
}

export function hasCourseOrigin(): boolean {
  try {
    return sessionStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

export function clearCourseOrigin(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
