import type {
  AttendanceRecord,
  AttendanceSession,
  AttendanceStatus,
  Group,
  ISODate,
  StudentSession,
} from '@/lib/types';

import { addDays, isoDay, weekStart, weekdayOf } from '../mock/dates';

/** A student's sessions for the Sat → Thu week containing `weekOf`, with past attendance. */
export function studentWeek(
  group: Group,
  studentId: string,
  weekOf: Date,
  sessions: AttendanceSession[],
  records: AttendanceRecord[],
): StudentSession[] {
  const start = weekStart(weekOf);
  const out: StudentSession[] = [];
  for (let i = 0; i < 6; i += 1) {
    const date = addDays(start, i);
    const day = weekdayOf(date);
    for (const slot of group.slots.filter((s) => s.day === day)) {
      const iso = isoDay(date);
      out.push({
        date: iso,
        start: slot.start,
        end: slot.end,
        room: group.room,
        groupId: group.id,
        teacherId: group.teacherId,
        status: statusOn(iso, group.id, studentId, sessions, records),
      });
    }
  }
  return out;
}

function statusOn(
  date: ISODate,
  groupId: string,
  studentId: string,
  sessions: AttendanceSession[],
  records: AttendanceRecord[],
): AttendanceStatus | null {
  const session = sessions.find((s) => s.groupId === groupId && s.date === date);
  if (!session) return null;
  return (
    records.find((r) => r.sessionId === session.id && r.studentId === studentId)?.status ?? null
  );
}

/** Last `count` past sessions of a student, oldest first. */
export function recentAttendance(
  groupId: string,
  studentId: string,
  sessions: AttendanceSession[],
  records: AttendanceRecord[],
  today: ISODate,
  count: number,
): StudentSession[] {
  return sessions
    .filter((s) => s.groupId === groupId && s.date < today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-count)
    .map((s) => ({
      date: s.date,
      start: s.start,
      end: s.end,
      room: '',
      groupId,
      teacherId: '',
      status:
        records.find((r) => r.sessionId === s.id && r.studentId === studentId)?.status ?? null,
    }));
}

/** Present + late over all recorded sessions, in %. */
export function attendanceRate(studentId: string, records: AttendanceRecord[]): number {
  const own = records.filter((r) => r.studentId === studentId);
  if (own.length === 0) return 0;
  return Math.round((own.filter((r) => r.status !== 'absent').length / own.length) * 100);
}
