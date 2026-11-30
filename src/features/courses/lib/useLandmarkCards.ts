import { useTranslations } from 'next-intl';

import type { LanguageProgram } from '@/lib/types';

import type { LandmarkCardData } from '../components/LandmarkCard';
import { courseHref } from './slugs';

/** One source for the Landmark card data (homepage carousel, /cours grid, course page). */
export function useLandmarkCards(languages: LanguageProgram[]): LandmarkCardData[] {
  const t = useTranslations('home.catalog');
  const tn = useTranslations('home.languageNames');

  return languages.map((language) => ({
    id: language.id,
    label: t('cardLabel', {
      language: t(`nameLower.${language.id}`),
      from: language.levels.from,
      to: language.levels.to,
    }),
    name: tn(language.id),
    light: t('light'),
    nativeName: language.nativeName,
    description: t(`descriptions.${language.id}`),
    levels: `${language.levels.from} → ${language.levels.to}`,
    formats: language.formats.map((format) => t(`formats.${format}`)),
    schedule: t(`schedules.${language.id}`),
    flags: language.countryCodes,
    landmark: language.landmark,
    landmarkAlt: t(`landmarks.${language.id}`),
    skyline: language.skyline,
    featured: Boolean(language.featured),
    href: courseHref(language.id),
  }));
}
