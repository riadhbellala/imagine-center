import {
  IBM_Plex_Sans_Arabic,
  Instrument_Sans,
  Instrument_Serif,
  Noto_Naskh_Arabic,
} from 'next/font/google';

/** Latin — the one grotesk family for everything. */
export const instrumentSans = Instrument_Sans({
  subsets: ['latin', 'latin-ext'],
  weight: ['400', '500', '600'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

/** Latin — serif italic, for ONE accent phrase per page. */
export const instrumentSerif = Instrument_Serif({
  subsets: ['latin', 'latin-ext'],
  weight: '400',
  style: 'italic',
  variable: '--font-instrument-serif',
  display: 'swap',
});

/** Arabic — UI, body and headings. */
export const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  subsets: ['arabic'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-plex-arabic',
  display: 'swap',
});

/** Arabic — accent phrase. */
export const notoNaskhArabic = Noto_Naskh_Arabic({
  subsets: ['arabic'],
  variable: '--font-naskh-arabic',
  display: 'swap',
});

export const fontVariables = [
  instrumentSans.variable,
  instrumentSerif.variable,
  ibmPlexSansArabic.variable,
  notoNaskhArabic.variable,
].join(' ');
