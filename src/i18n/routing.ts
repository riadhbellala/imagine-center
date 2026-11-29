import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['fr', 'ar'],
  defaultLocale: 'fr',
  localePrefix: 'always',
  // Demo is presented in French first: "/" always lands on "/fr".
  // Visitors switch explicitly with the LanguageSwitcher.
  localeDetection: false,
});

export type AppLocale = (typeof routing.locales)[number];

export type TextDirection = 'ltr' | 'rtl';

export function getDirection(locale: AppLocale): TextDirection {
  return locale === 'ar' ? 'rtl' : 'ltr';
}
