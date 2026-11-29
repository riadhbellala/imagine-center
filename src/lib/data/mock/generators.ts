/**
 * Pure generators for the demo dataset. Everything is derived from a seeded PRNG and
 * DEMO_TODAY, so the data is identical on every run.
 */
import type {
  AttendanceRecord,
  AttendanceSession,
  Audience,
  CefrLevel,
  Group,
  LanguageId,
  Payment,
  PaymentMethod,
  PaymentStatus,
  PlacementResult,
  Registration,
  RegistrationStatus,
  Student,
  StudentSource,
  Teacher,
} from '@/lib/types';

import { addDays, isoDay, lastMonths, toDate, weekdayOf } from './dates';
import { int, pick, weighted, type Rng } from './seed';

const FIRST_F = [
  'Amina',
  'Yasmine',
  'Lina',
  'Meriem',
  'Sarah',
  'Imane',
  'Nour',
  'Rania',
  'Selma',
  'Kenza',
  'Lydia',
  'Nesrine',
  'Ines',
  'Hiba',
  'Rym',
  'Chaïma',
  'Dounia',
  'Asma',
  'Malak',
  'Sabrina',
];
const FIRST_M = [
  'Amine',
  'Yacine',
  'Karim',
  'Walid',
  'Sofiane',
  'Riad',
  'Nassim',
  'Mehdi',
  'Ilyes',
  'Anis',
  'Rayan',
  'Islam',
  'Abdelkader',
  'Mohamed',
  'Hamza',
  'Adel',
  'Farès',
  'Zakaria',
  'Bilal',
  'Oussama',
];
const LAST = [
  'Benali',
  'Bensalem',
  'Boudiaf',
  'Haddad',
  'Khelifi',
  'Mansouri',
  'Belkacem',
  'Cherif',
  'Saïdi',
  'Brahimi',
  'Rahmani',
  'Zerrouki',
  'Meziane',
  'Hamidi',
  'Bouzid',
  'Larbi',
  'Djebbar',
  'Amrani',
  'Kaci',
  'Ouali',
  'Benmoussa',
  'Belaïd',
  'Ferhat',
  'Aïssaoui',
  'Slimani',
  'Guerroudj',
  'Lounis',
  'Hadjadj',
];

export const LEVEL_FEE: Record<CefrLevel, number> = {
  A1: 5000,
  A2: 6000,
  B1: 7000,
  B2: 8000,
  C1: 9000,
  C2: 9000,
};

export function phone(rng: Rng): string {
  const prefix = pick(rng, ['05', '06', '07']);
  let rest = '';
  for (let i = 0; i < 8; i += 1) rest += String(int(rng, 0, 9));
  return `${prefix}${rest}`;
}

export function personName(rng: Rng): { firstName: string; lastName: string } {
  return {
    firstName: rng() < 0.55 ? pick(rng, FIRST_F) : pick(rng, FIRST_M),
    lastName: pick(rng, LAST),
  };
}

export const TEACHERS: Teacher[] = [
  { id: 't1', firstName: 'Nadia', lastName: 'Bouchenak', languages: ['english'] },
  { id: 't2', firstName: 'Karim', lastName: 'Aït Ali', languages: ['english', 'french'] },
  { id: 't3', firstName: 'Samia', lastName: 'Rezig', languages: ['french'] },
  { id: 't4', firstName: 'Lotfi', lastName: 'Mebarki', languages: ['german'] },
  { id: 't5', firstName: 'Leïla', lastName: 'Ouchène', languages: ['spanish', 'french'] },
  { id: 't6', firstName: 'Mourad', lastName: 'Benyahia', languages: ['turkish'] },
];

const EVENING = { start: '17:00', end: '19:00' };
const AFTERNOON = { start: '14:00', end: '16:00' };
const MORNING = { start: '09:00', end: '11:00' };

type GroupSeed = [
  string,
  LanguageId,
  CefrLevel,
  string,
  [Group['slots'][number]['day'], Group['slots'][number]['day']],
  typeof EVENING,
  string,
  number,
  number,
];

/** id · language · level · teacher · days · slot · room · capacity · sessions done (of 24). */
const GROUP_SEEDS: GroupSeed[] = [
  ['g1', 'english', 'A1', 't1', ['sat', 'tue'], EVENING, 'Salle 1', 12, 9],
  ['g2', 'english', 'A2', 't2', ['sun', 'wed'], EVENING, 'Salle 2', 10, 16],
  ['g3', 'english', 'B1', 't1', ['sat', 'tue'], EVENING, 'Salle 1', 10, 22],
  ['g4', 'english', 'B2', 't2', ['sat', 'tue'], AFTERNOON, 'Salle 3', 8, 12],
  ['g5', 'french', 'A2', 't3', ['sun', 'wed'], MORNING, 'Salle 2', 10, 6],
  ['g6', 'french', 'B1', 't3', ['mon', 'thu'], AFTERNOON, 'Salle 4', 12, 14],
  ['g7', 'german', 'A1', 't4', ['sat', 'tue'], MORNING, 'Salle 4', 10, 19],
  ['g8', 'german', 'A2', 't4', ['sun', 'wed'], AFTERNOON, 'Salle 3', 8, 20],
  ['g9', 'spanish', 'A1', 't5', ['mon', 'thu'], MORNING, 'Salle 3', 10, 11],
  ['g10', 'turkish', 'A1', 't6', ['sat', 'wed'], EVENING, 'Salle 4', 10, 18],
];

export function buildGroups(today: Date): Group[] {
  return GROUP_SEEDS.map(
    ([id, languageId, level, teacherId, days, slot, room, capacity, done]) => ({
      id,
      languageId,
      level,
      teacherId,
      slots: days.map((day) => ({ day, ...slot })),
      room,
      capacity,
      monthlyFeeDA: LEVEL_FEE[level],
      // Two sessions a week → `done` sessions ≈ done / 2 weeks ago.
      startDate: isoDay(addDays(today, -Math.round((done / 2) * 7) - 2)),
      totalSessions: 24,
      sessionsDone: done,
    }),
  );
}

/** Group sizes (sum = 60). */
const GROUP_SIZES = [8, 7, 6, 5, 7, 6, 7, 4, 5, 5];

const SOURCE_WEIGHTS: ReadonlyArray<readonly [StudentSource, number]> = [
  ['instagram', 45],
  ['facebook', 15],
  ['wordOfMouth', 20],
  ['walkIn', 12],
  ['onlineTest', 8],
];

export function buildStudents(rng: Rng, groups: Group[], today: Date): Student[] {
  const students: Student[] = [];
  groups.forEach((group, groupIndex) => {
    const size = GROUP_SIZES[groupIndex] ?? 5;
    for (let i = 0; i < size; i += 1) {
      const { firstName, lastName } = personName(rng);
      const audience: Audience = rng() < 0.7 ? 'adults' : 'teens';
      students.push({
        id: `s${students.length + 1}`,
        firstName,
        lastName,
        phone: phone(rng),
        audience,
        groupId: group.id,
        level: group.level,
        enrolledAt: isoDay(addDays(today, -int(rng, 3, 240))),
        source: weighted(rng, SOURCE_WEIGHTS),
        status: rng() < 0.92 ? 'active' : 'paused',
        pole: 'languages',
      });
    }
  });
  return students;
}

const METHODS: ReadonlyArray<readonly [PaymentMethod, number]> = [
  ['cash', 55],
  ['ccp', 25],
  ['baridimob', 20],
];

export function buildPayments(
  rng: Rng,
  students: Student[],
  groups: Group[],
  today: Date,
): Payment[] {
  const months = lastMonths(today, 6);
  const current = months[months.length - 1];
  const groupById = new Map(groups.map((group) => [group.id, group]));
  const payments: Payment[] = [];

  for (const student of students) {
    const group = groupById.get(student.groupId);
    if (!group) continue;
    const enrolledMonth = student.enrolledAt.slice(0, 7);
    for (const month of months) {
      if (month < enrolledMonth) continue;
      const isCurrent = month === current;
      const status: PaymentStatus =
        student.status === 'paused' && isCurrent
          ? 'unpaid'
          : weighted(
              rng,
              isCurrent
                ? [
                    ['paid', 70],
                    ['partial', 18],
                    ['unpaid', 12],
                  ]
                : [
                    ['paid', 92],
                    ['partial', 5],
                    ['unpaid', 3],
                  ],
            );
      const due = group.monthlyFeeDA;
      const paid =
        status === 'paid' ? due : status === 'partial' ? Math.round(due / 2 / 500) * 500 : 0;
      // Most pay early in the month; the current month spreads up to today.
      const paidDay = isCurrent ? int(rng, 1, today.getUTCDate() - 1) : int(rng, 1, 12);
      payments.push({
        id: `p${payments.length + 1}`,
        studentId: student.id,
        groupId: group.id,
        month,
        amountDueDA: due,
        amountPaidDA: paid,
        dueDate: `${month}-05`,
        paidAt: paid > 0 ? `${month}-${String(paidDay).padStart(2, '0')}` : null,
        method: paid > 0 ? weighted(rng, METHODS) : null,
        status,
      });
    }
  }
  return payments;
}

export function buildAttendance(
  rng: Rng,
  students: Student[],
  groups: Group[],
  today: Date,
): { sessions: AttendanceSession[]; records: AttendanceRecord[]; atRiskIds: Set<string> } {
  const sessions: AttendanceSession[] = [];
  const records: AttendanceRecord[] = [];

  // ~6 students with a clear absence streak over their last sessions.
  const pool = students.filter((student) => student.status === 'active');
  const atRiskIds = new Set<string>();
  while (atRiskIds.size < 6 && atRiskIds.size < pool.length) atRiskIds.add(pick(rng, pool).id);

  for (const group of groups) {
    const days = new Set(group.slots.map((slot) => slot.day));
    const groupSessions: AttendanceSession[] = [];
    for (let offset = 42; offset >= 0; offset -= 1) {
      const date = addDays(today, -offset);
      const weekday = weekdayOf(date);
      if (!weekday || !days.has(weekday)) continue;
      const slot = group.slots.find((s) => s.day === weekday)!;
      // Today's evening session hasn't happened yet in the demo.
      if (offset === 0) continue;
      groupSessions.push({
        id: `as-${group.id}-${isoDay(date)}`,
        groupId: group.id,
        date: isoDay(date),
        start: slot.start,
        end: slot.end,
      });
    }
    sessions.push(...groupSessions);

    const members = students.filter((student) => student.groupId === group.id);
    groupSessions.forEach((session, index) => {
      const fromEnd = groupSessions.length - index;
      for (const student of members) {
        if (toDate(student.enrolledAt) > toDate(session.date)) continue;
        let status = weighted(rng, [
          ['present', 85],
          ['absent', 10],
          ['late', 5],
        ] as const);
        if (atRiskIds.has(student.id) && fromEnd <= 4) status = fromEnd === 2 ? 'late' : 'absent';
        else if (!atRiskIds.has(student.id) && fromEnd <= 4 && status === 'absent' && rng() < 0.6)
          status = 'present';
        records.push({
          id: `ar-${session.id}-${student.id}`,
          sessionId: session.id,
          studentId: student.id,
          status,
        });
      }
    });
  }
  return { sessions, records, atRiskIds };
}

export function buildRegistrations(
  rng: Rng,
  today: Date,
): { registrations: Registration[]; placementResults: PlacementResult[] } {
  const registrations: Registration[] = [];
  const placementResults: PlacementResult[] = [];
  const languages: LanguageId[] = ['english', 'french', 'german', 'spanish', 'turkish'];

  for (let i = 0; i < 25; i += 1) {
    const daysAgo = Math.floor(rng() * 60);
    const createdAt = addDays(today, -daysAgo);
    const fromTest = placementResults.length < 10 && rng() < 0.45;
    const { firstName, lastName } = personName(rng);
    const status: RegistrationStatus =
      daysAgo < 7
        ? weighted(rng, [
            ['new', 70],
            ['contacted', 30],
          ])
        : weighted(rng, [
            ['contacted', 30],
            ['enrolled', 45],
            ['lost', 25],
          ]);
    const id = `r${i + 1}`;
    const languageId = fromTest ? 'english' : pick(rng, languages);
    let placementResultId: string | undefined;
    if (fromTest) {
      placementResultId = `pr${placementResults.length + 1}`;
      placementResults.push({
        id: placementResultId,
        registrationId: id,
        languageId: 'english',
        level: weighted(rng, [
          ['A1', 20],
          ['A2', 30],
          ['B1', 30],
          ['B2', 15],
          ['C1', 5],
        ]),
        scorePercent: int(rng, 18, 92),
        completedAt: createdAt.toISOString(),
      });
    }
    registrations.push({
      id,
      fullName: `${firstName} ${lastName}`,
      phone: phone(rng),
      pole: rng() < 0.8 ? 'languages' : 'studyAbroad',
      languageId,
      source: fromTest ? 'placementTest' : 'website',
      status,
      createdAt: createdAt.toISOString(),
      placementResultId,
    });
  }
  registrations.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { registrations, placementResults };
}
