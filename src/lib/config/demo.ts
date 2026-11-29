/**
 * The demo's fixed "today": every relative date in the mock data is computed from it, so the
 * dashboard shows the same picture on every reload (and server/client renders match).
 * TODO: use the real current date in production.
 */
export const DEMO_TODAY = '2026-11-28';

/** DEMO_TODAY at noon UTC (safe from timezone day shifts). */
export function demoNow(): Date {
  return new Date(`${DEMO_TODAY}T12:00:00Z`);
}

/** Fixed demo clock used by the portal countdown. TODO: use the real clock in production. */
export const DEMO_TIME = '14:45';

/**
 * The two student-portal personas. The languages persona is an existing mock student
 * (English B1, group g3 — Saturday class, partial payment this month); the abroad persona
 * is a study-abroad file.
 */
export const DEMO_PERSONAS = {
  languages: { studentId: 's19', firstName: 'Yasmine', lastName: 'Benali' },
  abroad: { fileId: 'sa1' },
} as const;
