import type { FlagCode, ImageAsset, LanguageProgram } from '@/lib/types';

/**
 * "Dites bonjour." — one greeting per language. The word and its phonetic stay in their own
 * language/script in both locales; every other label lives in `home.hero`.
 */
export interface HeroGreeting {
  id: LanguageProgram['id'];
  word: string;
  phonetic: string;
  countryCodes: FlagCode[];
  /** Shown inside the postage stamp. */
  landmark: ImageAsset;
}

export const heroGreetings: HeroGreeting[] = [
  {
    id: 'english',
    word: 'Hello',
    phonetic: '/həˈləʊ/',
    countryCodes: ['GB', 'US'],
    landmark: { src: '/images/languages/landmark-english.png', width: 235, height: 1074 },
  },
  {
    id: 'french',
    word: 'Bonjour',
    phonetic: '/bɔ̃.ʒuʁ/',
    countryCodes: ['FR', 'CA'],
    landmark: { src: '/images/languages/landmark-french.png', width: 567, height: 1045 },
  },
  {
    id: 'german',
    word: 'Hallo',
    phonetic: '/haˈloː/',
    countryCodes: ['DE'],
    landmark: { src: '/images/languages/landmark-german.png', width: 733, height: 732 },
  },
  {
    id: 'spanish',
    word: 'Hola',
    phonetic: '/ˈo.la/',
    countryCodes: ['ES'],
    landmark: { src: '/images/languages/landmark-spanish.png', width: 581, height: 970 },
  },
  {
    id: 'turkish',
    word: 'Merhaba',
    phonetic: '/meɾ.ha.ba/',
    countryCodes: ['TR'],
    landmark: { src: '/images/languages/landmark-turkish.png', width: 307, height: 1062 },
  },
];
