/**
 * Homepage mock content. Visible text lives in messages/*.json (keys = ids here).
 * Step N: replaced by Supabase rows behind the same getters in lib/data/index.ts.
 */
import type { Branch, Destination, HomeStat, LanguageProgram, StudyAbroadStep } from '@/lib/types';

/** Image paths relative to /public. Existence is checked by the data layer. */
export const homeImages = {
  hero: { src: '/images/home/hero.jpg', width: 1800, height: 1200 },
  heroStudents: { src: '/images/home/hero-students.png', width: 1024, height: 1310 },
  poleLanguages: { src: '/images/home/languages.jpg', width: 1800, height: 1440 },
  poleAbroad: { src: '/images/home/abroad.jpg', width: 1350, height: 1800 },
  whyGroup: { src: '/images/home/why-group.jpg', width: 1800, height: 1440 },
  whyTeacher: { src: '/images/home/why-teacher.jpg', width: 1800, height: 1200 },
  test: { src: '/images/home/test.jpg', width: 1440, height: 1800 },
} as const;

export const languages: LanguageProgram[] = [
  {
    id: 'english',
    levels: { from: 'A1', to: 'C1' },
    audiences: ['adults', 'teens'],
    image: { src: '/images/home/lang-english.jpg', width: 1440, height: 1800 },
    nativeName: 'English',
    countryCodes: ['GB', 'US'],
    landmark: { src: '/images/languages/landmark-english.png', width: 235, height: 1074 },
    skyline: 'london',
    formats: ['groups', 'intensive', 'teens'],
    featured: true,
  },
  {
    id: 'french',
    levels: { from: 'A1', to: 'C1' },
    audiences: ['adults', 'teens'],
    image: { src: '/images/home/lang-french.jpg', width: 1800, height: 1440 },
    nativeName: 'Français',
    countryCodes: ['FR', 'CA'],
    landmark: { src: '/images/languages/landmark-french.png', width: 567, height: 1045 },
    skyline: 'paris',
    formats: ['groups', 'intensive', 'teens'],
  },
  {
    id: 'german',
    levels: { from: 'A1', to: 'C1' },
    audiences: ['adults', 'teens'],
    image: { src: '/images/home/lang-german.jpg', width: 1800, height: 1200 },
    nativeName: 'Deutsch',
    countryCodes: ['DE'],
    landmark: { src: '/images/languages/landmark-german.png', width: 733, height: 732 },
    skyline: 'berlin',
    formats: ['groups', 'intensive'],
  },
  {
    id: 'spanish',
    levels: { from: 'A1', to: 'C1' },
    audiences: ['adults', 'teens'],
    image: { src: '/images/home/lang-spanish.jpg', width: 1800, height: 1440 },
    nativeName: 'Español',
    countryCodes: ['ES'],
    landmark: { src: '/images/languages/landmark-spanish.png', width: 581, height: 970 },
    skyline: 'barcelona',
    formats: ['groups', 'teens'],
  },
  {
    id: 'turkish',
    levels: { from: 'A1', to: 'C1' },
    audiences: ['adults', 'teens'],
    image: { src: '/images/home/lang-turkish.jpg', width: 1800, height: 1440 },
    nativeName: 'Türkçe',
    countryCodes: ['TR'],
    landmark: { src: '/images/languages/landmark-turkish.png', width: 307, height: 1062 },
    skyline: 'istanbul',
    formats: ['groups', 'intensive'],
  },
];

export const destinations: Destination[] = [
  {
    id: 'france',
    route: { from: 'ALG', to: 'PAR' },
    programs: ['licence', 'master'],
    image: { src: '/images/home/dest-france.jpg', width: 1800, height: 1440 },
  },
  {
    id: 'germany',
    route: { from: 'ALG', to: 'BER' },
    programs: ['studienkolleg', 'master'],
    image: { src: '/images/home/dest-germany.jpg', width: 1800, height: 1440 },
  },
  {
    id: 'turkey',
    route: { from: 'ALG', to: 'IST' },
    programs: ['licence', 'master'],
    image: { src: '/images/home/dest-turkey.jpg', width: 1800, height: 1440 },
  },
  {
    id: 'canada',
    route: { from: 'ALG', to: 'YUL' },
    programs: ['dec', 'bachelor'],
    // No photo provided yet — renders the sky placeholder block.
    image: { src: '/images/home/dest-canada.jpg', width: 1800, height: 1440 },
  },
];

export const branches: Branch[] = [
  {
    id: 'languages',
    phone: { display: '0560 50 72 60', e164: '+213560507260' },
    address: 'Cité Chouhada, Lotissement Youcefi, route de Biskra, Batna',
    hours: null, // TODO: confirm with client
    mapsUrl: null, // TODO: confirm with client
  },
  {
    id: 'studyAbroad',
    phone: { display: '0770 20 71 07', e164: '+213770207107' },
    address: null, // TODO: confirm with client
    hours: null, // TODO: confirm with client
    mapsUrl: null, // TODO: confirm with client
  },
];

export const studyAbroadSteps: StudyAbroadStep[] = [
  { id: 'orientation' },
  { id: 'file' },
  { id: 'applications' },
  { id: 'visa' },
];

/** Only true values: Instagram audience at the time of writing, 2 poles, 5 languages, A1→C1. */
export const homeStats: HomeStat[] = [
  { id: 'instagram', value: 13.7, suffix: 'K', decimals: 1 },
  { id: 'poles', value: 2 },
  { id: 'languages', value: 5 },
  { id: 'levels', value: null },
];
