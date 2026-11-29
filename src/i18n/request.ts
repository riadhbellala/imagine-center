import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';
import { locale as rootLocale } from 'next/root-params';

import { routing } from './routing';

/**
 * The locale is read from the `[locale]` root segment via `next/root-params`,
 * so next-intl never touches request headers and every page can be prerendered
 * (required by `cacheComponents`).
 */
export default getRequestConfig(async () => {
  const candidate = await rootLocale();
  const locale = hasLocale(routing.locales, candidate) ? candidate : routing.defaultLocale;

  return {
    locale,
    timeZone: 'Africa/Algiers',
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
