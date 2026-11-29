import { DEMO_TODAY } from '@/lib/config/demo';
import type {
  AttendanceRecord,
  AttendanceSession,
  AttendanceStatus,
  Group,
  GroupSlot,
  Student,
  Weekday,
} from '@/lib/types';

const DAY_INDEX: Record<Weekday, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, sat: 6 };

export function groupSessions(sessions: AttendanceSession[], groupId: string): AttendanceSession[] {
  return sessions.filter((s) => s.groupId === groupId).sort((a, b) => a.date.localeCompare(b.date));
}

export function recordIndex(records: AttendanceRecord[]): Map<string, AttendanceRecord> {
  return new Map(records.map((r) => [`${r.sessionId}|${r.studentId}`, r]));
}

/** Attended = present or late. */
export function rate(statuses: AttendanceStatus[]): number {
  if (statuses.length === 0) return 0;
  return Math.round((statuses.filter((s) => s !== 'absent').length / statuses.length) * 100);
}

export function studentStatuses(
  sessions: AttendanceSession[],
  index: Map<string, AttendanceRecord>,
  studentId: string,
): AttendanceStatus[] {
  return sessions.flatMap((s) => {
    const record = index.get(`${s.id}|${studentId}`);
    return record ? [record.status] : [];
  });
}

export interface RiskEntry {
  student: Student;
  absences: number;
  lastPresent: string | null;
}

/** ≥ 2 absences over the last 4 sessions of the student's group. */
export function atRisk(
  students: Student[],
  sessions: AttendanceSession[],
  index: Map<string, AttendanceRecord>,
): RiskEntry[] {
  return students
    .filter((s) => s.status === 'active')
    .flatMap((student) => {
      const own = groupSessions(sessions, student.groupId);
      const last4 = own.slice(-4);
      const absences = last4.filter(
        (s) => index.get(`${s.id}|${student.id}`)?.status === 'absent',
      ).length;
      if (absences < 2) return [];
      const lastPresent = [...own].reverse().find((s) => {
        const status = index.get(`${s.id}|${student.id}`)?.status;
        return status === 'present' || status === 'late';
      });
      return [{ student, absences, lastPresent: lastPresent?.date ?? null }];
    })
    .sort((a, b) => b.absences - a.absences);
}

/** The slot of this group happening on DEMO_TODAY, if any. */
export function todaySlot(group: Group): GroupSlot | null {
  const day = new Date(`${DEMO_TODAY}T12:00:00Z`).getUTCDay();
  return group.slots.find((slot) => DAY_INDEX[slot.day] === day) ?? null;
}

/** Next session date + slot (today counts when there is a slot today). */
export function nextSession(group: Group): { date: string; slot: GroupSlot } | null {
  const start = new Date(`${DEMO_TODAY}T12:00:00Z`);
  for (let offset = 0; offset < 8; offset += 1) {
    const date = new Date(start.getTime() + offset * 86_400_000);
    const slot = group.slots.find((s) => DAY_INDEX[s.day] === date.getUTCDay());
    if (slot) return { date: date.toISOString().slice(0, 10), slot };
  }
  return null;
}

export const NEXT_STATUS: Record<AttendanceStatus, AttendanceStatus> = {
  present: 'absent',
  absent: 'late',
  late: 'present',
};
