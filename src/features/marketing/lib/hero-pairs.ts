import type { FlagCode, ImageAsset, LanguageProgram, SkylineKey } from '@/lib/types';

/** One "language → city" pair of the hero story. Labels live in `home.hero.pairs.<id>`. */
export interface HeroPair {
  id: LanguageProgram['id'];
  /** IATA-like city code for the boarding pass (Latin in both locales). */
  airport: string;
  countryCodes: FlagCode[];
  skyline: SkylineKey;
  landmark: ImageAsset;
}

/**
 * Spain uses Barcelona (not Madrid): the landmark cut-out we have is the Sagrada Família,
 * and the skyline art is Barcelona's.
 */
export const heroPairs: HeroPair[] = [
  {
    id: 'english',
    airport: 'LON',
    countryCodes: ['GB', 'US'],
    skyline: 'london',
    landmark: { src: '/images/languages/landmark-english.png', width: 235, height: 1074 },
  },
  {
    id: 'french',
    airport: 'PAR',
    countryCodes: ['FR', 'CA'],
    skyline: 'paris',
    landmark: { src: '/images/languages/landmark-french.png', width: 567, height: 1045 },
  },
  {
    id: 'german',
    airport: 'BER',
    countryCodes: ['DE'],
    skyline: 'berlin',
    landmark: { src: '/images/languages/landmark-german.png', width: 733, height: 732 },
  },
  {
    id: 'spanish',
    airport: 'BCN',
    countryCodes: ['ES'],
    skyline: 'barcelona',
    landmark: { src: '/images/languages/landmark-spanish.png', width: 581, height: 970 },
  },
  {
    id: 'turkish',
    airport: 'IST',
    countryCodes: ['TR'],
    skyline: 'istanbul',
    landmark: { src: '/images/languages/landmark-turkish.png', width: 307, height: 1062 },
  },
];
