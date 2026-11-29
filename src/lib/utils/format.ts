import type { AppLocale } from '@/i18n/routing';
import type { AmountDA, ISODate } from '@/lib/types';

/**
 * Western (Latin) digits in both locales — DESIGN.md › Accessibility & RTL.
 * `fr-DZ` gives space-grouped thousands ("12 000"); Arabic uses `ar-DZ` with the
 * `latn` numbering system so month names are Arabic but digits stay 0–9.
 */
export const INTL_LOCALE: Record<AppLocale, string> = {
  fr: 'fr-DZ',
  ar: 'ar-DZ-u-nu-latn',
};

/** Narrow no-break space: groups thousands and joins the currency, never wraps. */
const NNBSP = '\u202F';

const amountFormatter = new Intl.NumberFormat('fr-DZ', {
  maximumFractionDigits: 0,
  useGrouping: true,
});

/** 54000 → "54 000 DA" (narrow no-break spaces, Western digits in both locales). */
export function formatDA(amount: AmountDA): string {
  const grouped = amountFormatter.format(Math.round(amount)).replace(/\s/g, NNBSP);
  return `${grouped}${NNBSP}DA`;
}

/** Axis-friendly: 54000 → "54k", 1250000 → "1,3M" (fr) / "1.3M" (ar). */
export function formatCompactDA(amount: AmountDA, locale: AppLocale = 'fr'): string {
  const intl = INTL_LOCALE[locale];
  if (Math.abs(amount) >= 1_000_000) {
    return `${new Intl.NumberFormat(intl, { maximumFractionDigits: 1 }).format(amount / 1_000_000)}M`;
  }
  return `${new Intl.NumberFormat(intl, { maximumFractionDigits: 0 }).format(amount / 1000)}k`;
}

/** Plain number with locale grouping and Western digits. */
export function formatNumber(value: number): string {
  return amountFormatter.format(value).replace(/\s/g, NNBSP);
}

/** 45 → "45 %" (fr) / "45%" (ar), Western digits. */
export function formatPercent(value: number, locale: AppLocale): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], { style: 'percent', maximumFractionDigits: 0 })
    .format(value / 100)
    .replace(/\s/g, NNBSP);
}

/** "il y a 2 jours" / "قبل يومين", relative to `now` (the demo's fixed today). */
export function formatRelativeDate(date: ISODate | Date, locale: AppLocale, now: Date): string {
  const value =
    typeof date === 'string' ? new Date(date.length === 10 ? `${date}T12:00:00Z` : date) : date;
  const days = Math.round((value.getTime() - now.getTime()) / 86_400_000);
  const rtf = new Intl.RelativeTimeFormat(locale === 'ar' ? 'ar-u-nu-latn' : 'fr', {
    numeric: 'auto',
  });
  if (Math.abs(days) < 7) return rtf.format(days, 'day');
  if (Math.abs(days) < 30) return rtf.format(Math.round(days / 7), 'week');
  return rtf.format(Math.round(days / 30), 'month');
}

export type DateStyle = 'short' | 'medium' | 'long';

const DATE_OPTIONS: Record<DateStyle, Intl.DateTimeFormatOptions> = {
  short: { day: '2-digit', month: '2-digit', year: 'numeric' },
  medium: { day: 'numeric', month: 'short', year: 'numeric' },
  long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
};

/** Locale-aware date, Africa/Algiers time zone, Western digits. */
export function formatDate(
  date: ISODate | Date,
  locale: AppLocale,
  style: DateStyle = 'medium',
): string {
  const value = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    ...DATE_OPTIONS[style],
    timeZone: 'Africa/Algiers',
  }).format(value);
}

/** Stat value with fixed decimals and Western digits: 13.7 → "13,7" (fr) / "13.7" (ar). */
export function formatStatValue(value: number, locale: AppLocale, decimals = 0): string {
  return new Intl.NumberFormat(INTL_LOCALE[locale], {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
}
