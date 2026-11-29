import { DEMO_PERSONAS, demoNow } from '@/lib/config/demo';
import type {
  AttendanceRecord,
  AttendanceSession,
  Group,
  Language,
  Payment,
  PlacementResult,
  Registration,
  Student,
  Teacher,
} from '@/lib/types';

import {
  TEACHERS,
  buildAttendance,
  buildGroups,
  buildPayments,
  buildRegistrations,
  buildStudents,
} from './generators';
import { mulberry32 } from './seed';

export interface DemoDb {
  languages: Language[];
  teachers: Teacher[];
  groups: Group[];
  students: Student[];
  payments: Payment[];
  sessions: AttendanceSession[];
  records: AttendanceRecord[];
  registrations: Registration[];
  placementResults: PlacementResult[];
}

let memo: DemoDb | null = null;

/** Builds the demo dataset once per server process (module-level memo). */
export function getDb(): DemoDb {
  if (memo) return memo;
  const today = demoNow();
  const rng = mulberry32(20261128);
  const groups = buildGroups(today);
  const students = buildStudents(rng, groups, today);
  const payments = buildPayments(rng, students, groups, today);
  const { sessions, records } = buildAttendance(rng, students, groups, today);
  const { registrations, placementResults } = buildRegistrations(rng, today);
  applyPortalPersona(students, payments, records);
  memo = {
    languages: (['english', 'french', 'german', 'spanish', 'turkish'] as const).map((id) => ({
      id,
      levels: ['A1', 'A2', 'B1', 'B2', 'C1'],
    })),
    teachers: TEACHERS,
    groups,
    students,
    payments,
    sessions,
    records,
    registrations,
    placementResults,
  };
  return memo;
}

/**
 * The portal's languages persona is a real student of the dataset, renamed and given a
 * partial payment this month (so the portal and the dashboard tell the same story).
 */
function applyPortalPersona(
  students: Student[],
  payments: Payment[],
  records: AttendanceRecord[],
): void {
  const persona = DEMO_PERSONAS.languages;
  const student = students.find((s) => s.id === persona.studentId);
  if (!student) return;
  student.firstName = persona.firstName;
  student.lastName = persona.lastName;

  const current = payments
    .filter((p) => p.studentId === student.id)
    .sort((a, b) => b.month.localeCompare(a.month))[0];
  if (current) {
    current.amountPaidDA = current.amountDueDA - 3000;
    current.status = 'partial';
    current.paidAt = `${current.month}-08`;
    current.method = 'cash';
  }

  const own = records.filter((r) => r.studentId === student.id);
  const late = own[own.length - 4];
  if (late) late.status = 'late';
  const absent = own[own.length - 7];
  if (absent) absent.status = 'absent';
}
