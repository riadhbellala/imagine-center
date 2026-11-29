import type { AppLocale } from '@/i18n/routing';
import type { ISODate } from '@/lib/types';
import { INTL_LOCALE } from '@/lib/utils/format';

/** ISO day at noon UTC (safe from time-zone day shifts). */
export function noon(iso: ISODate): Date {
  return new Date(`${iso}T12:00:00Z`);
}

export function weekday(iso: ISODate, locale: AppLocale, style: 'long' | 'short' = 'long'): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { weekday: style, timeZone: 'UTC' }).format(
    noon(iso),
  );
}

export function dayNumber(iso: ISODate, locale: AppLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], { day: 'numeric', timeZone: 'UTC' }).format(
    noon(iso),
  );
}

/** "samedi 28 novembre" */
export function dayMonth(iso: ISODate, locale: AppLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: 'UTC',
  }).format(noon(iso));
}

/** "novembre" / "novembre 2026" from "2026-11". */
export function monthName(month: string, locale: AppLocale, withYear = false): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    month: 'long',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${month}-15T12:00:00Z`));
}

/** Minutes from "HH:MM" to "HH:MM" on the same day. */
export function minutesBetween(from: string, to: string): number {
  const [fh = 0, fm = 0] = from.split(':').map(Number);
  const [th = 0, tm = 0] = to.split(':').map(Number);
  return th * 60 + tm - (fh * 60 + fm);
}

export function addDaysIso(iso: ISODate, days: number): ISODate {
  const date = noon(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
