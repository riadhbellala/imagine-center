import type { Destination, StudyProgram } from '@/lib/types';

/** Board text is Latin uppercase in both locales, like a real airport board. */
export const BOARD_CITY: Record<Destination['id'], string> = {
  france: 'PARIS',
  germany: 'BERLIN',
  turkey: 'ISTANBUL',
  canada: 'MONTREAL',
};

export const BOARD_PROGRAM: Record<StudyProgram, string> = {
  licence: 'LICENCE',
  master: 'MASTER',
  studienkolleg: 'STUDIENKOLLEG',
  dec: 'DEC',
  bachelor: 'BACHELOR',
};

/** Characters a flap can show, in flip order. */
export const FLAP_CHARACTERS = ' ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/-.';
