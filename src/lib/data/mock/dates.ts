import type { ISODate, Weekday } from '@/lib/types';

const DAY_MS = 86_400_000;

/** JS getUTCDay() index for each teaching day. */
export const WEEKDAY_INDEX: Record<Weekday, number> = {
  sun: 0,
  mon: 1,
  tue: 2,
  wed: 3,
  thu: 4,
  sat: 6,
};

/** Week order for the Algerian school week: Saturday → Thursday. */
export const WEEK_ORDER: readonly Weekday[] = ['sat', 'sun', 'mon', 'tue', 'wed', 'thu'];

export function toDate(iso: ISODate): Date {
  return new Date(iso.length === 10 ? `${iso}T12:00:00Z` : iso);
}

export function isoDay(date: Date): ISODate {
  return date.toISOString().slice(0, 10);
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function daysBetween(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / DAY_MS);
}

/** "2026-11" */
export function monthKey(date: Date): string {
  return date.toISOString().slice(0, 7);
}

/** The `count` month keys ending with the month of `date` (oldest first). */
export function lastMonths(date: Date, count: number): string[] {
  const keys: string[] = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() - i, 15, 12));
    keys.push(monthKey(d));
  }
  return keys;
}

export function weekdayOf(date: Date): Weekday | null {
  const index = date.getUTCDay();
  const entry = Object.entries(WEEKDAY_INDEX).find(([, value]) => value === index);
  return entry ? (entry[0] as Weekday) : null;
}

/** Saturday on or before `date` (start of the school week). */
export function weekStart(date: Date): Date {
  const offset = (date.getUTCDay() - 6 + 7) % 7;
  return addDays(date, -offset);
}
