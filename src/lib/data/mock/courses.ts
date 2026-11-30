import type {
  CefrLevel,
  CourseGroup,
  GroupAudience,
  GroupAvailability,
  GroupRhythm,
  LanguageProgram,
  Weekday,
} from '@/lib/types';

import { LEVEL_FEE } from './generators';
import { addDays, isoDay } from './dates';

type Seed = [
  level: CefrLevel,
  days: Weekday[],
  time: [string, string],
  rhythm: GroupRhythm,
  audience: GroupAudience,
  /** Days from today: > 0 starts soon, < 0 already running. */
  startIn: number,
  teacherId: string,
  room: string,
  capacity: number,
  enrolled: number,
];

const EVE: [string, string] = ['17:00', '19:00'];
const AFT: [string, string] = ['14:00', '16:00'];
const MOR: [string, string] = ['09:00', '11:00'];
const SAT: [string, string] = ['09:00', '13:00'];

/**
 * Public catalogue of bookable groups (Pôle Langues). Hand-authored so the demo tells a clear
 * story: groups starting in 1–6 weeks and running groups with seats left.
 * TODO: replace with Supabase (groups + enrolments) and confirm real prices with the client.
 */
const SEEDS: Record<LanguageProgram['id'], Seed[]> = {
  english: [
    ['A1', ['sat', 'tue'], EVE, 'weekday', 'adults', 9, 't1', 'Salle 1', 12, 7],
    ['A1', ['sat'], SAT, 'weekend', 'teens', 16, 't2', 'Salle 2', 12, 10],
    ['A2', ['sun', 'wed'], EVE, 'weekday', 'adults', -21, 't2', 'Salle 2', 10, 8],
    ['B1', ['sat', 'tue'], EVE, 'weekday', 'adults', -60, 't1', 'Salle 1', 10, 9],
    ['B1', ['mon', 'thu'], AFT, 'weekday', 'teens', 23, 't1', 'Salle 3', 12, 4],
    ['B2', ['sat'], SAT, 'weekend', 'adults', 30, 't2', 'Salle 4', 10, 2],
    ['B2', ['sun', 'wed'], AFT, 'weekday', 'adults', -35, 't1', 'Salle 3', 8, 8],
    ['C1', ['mon', 'thu'], EVE, 'weekday', 'adults', 37, 't2', 'Salle 1', 8, 3],
  ],
  french: [
    ['A1', ['sun', 'wed'], MOR, 'weekday', 'adults', 12, 't3', 'Salle 2', 12, 5],
    ['A2', ['sun', 'wed'], MOR, 'weekday', 'adults', -14, 't3', 'Salle 2', 10, 7],
    ['B1', ['mon', 'thu'], AFT, 'weekday', 'adults', -40, 't3', 'Salle 4', 12, 11],
    ['B1', ['sat'], SAT, 'weekend', 'teens', 19, 't5', 'Salle 3', 12, 6],
    ['B2', ['sat', 'tue'], EVE, 'weekday', 'adults', 26, 't3', 'Salle 4', 10, 1],
    ['C1', ['sat'], SAT, 'weekend', 'adults', 40, 't5', 'Salle 2', 8, 2],
  ],
  german: [
    ['A1', ['sat', 'tue'], MOR, 'weekday', 'adults', 8, 't4', 'Salle 4', 10, 6],
    ['A1', ['sat'], SAT, 'weekend', 'adults', 22, 't4', 'Salle 3', 10, 3],
    ['A2', ['sun', 'wed'], AFT, 'weekday', 'adults', -28, 't4', 'Salle 3', 8, 7],
    ['B1', ['mon', 'thu'], EVE, 'weekday', 'adults', 33, 't4', 'Salle 4', 10, 2],
    ['B2', ['sat'], SAT, 'weekend', 'adults', -50, 't4', 'Salle 4', 8, 8],
  ],
  spanish: [
    ['A1', ['mon', 'thu'], MOR, 'weekday', 'adults', 10, 't5', 'Salle 3', 12, 4],
    ['A1', ['sat'], SAT, 'weekend', 'teens', 18, 't5', 'Salle 2', 12, 9],
    ['A2', ['mon', 'thu'], AFT, 'weekday', 'adults', -20, 't5', 'Salle 3', 10, 6],
    ['B1', ['sun', 'wed'], EVE, 'weekday', 'adults', 29, 't5', 'Salle 1', 10, 1],
    ['B2', ['sat'], SAT, 'weekend', 'adults', 41, 't5', 'Salle 4', 8, 2],
  ],
  turkish: [
    ['A1', ['sat', 'wed'], EVE, 'weekday', 'adults', 11, 't6', 'Salle 4', 10, 5],
    ['A1', ['sat'], SAT, 'weekend', 'teens', 25, 't6', 'Salle 2', 12, 3],
    ['A2', ['sat', 'wed'], AFT, 'weekday', 'adults', -30, 't6', 'Salle 4', 10, 9],
    ['B1', ['sun', 'tue'], EVE, 'weekday', 'adults', 36, 't6', 'Salle 1', 10, 2],
    ['B2', ['sat'], SAT, 'weekend', 'adults', -45, 't6', 'Salle 3', 8, 8],
  ],
};

export function availability(capacity: number, enrolled: number): GroupAvailability {
  const left = capacity - enrolled;
  if (left <= 0) return 'waitlist';
  return left <= 3 ? 'almostFull' : 'open';
}

export function buildCourseGroups(today: Date): CourseGroup[] {
  return (Object.keys(SEEDS) as Array<LanguageProgram['id']>).flatMap((languageId) =>
    SEEDS[languageId].map(
      (
        [level, days, [start, end], rhythm, audience, startIn, teacherId, room, capacity, enrolled],
        index,
      ) => ({
        id: `${languageId}-${index + 1}`,
        languageId,
        level,
        days,
        start,
        end,
        rhythm,
        audience,
        startDate: isoDay(addDays(today, startIn)),
        ongoing: startIn < 0,
        teacherId,
        room,
        capacity,
        enrolled,
        monthlyFeeDA: LEVEL_FEE[level],
        availability: availability(capacity, enrolled),
      }),
    ),
  );
}
