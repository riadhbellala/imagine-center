/**
 * Pure selectors: derived dashboard values from the raw dataset. No React, no I/O.
 */
import type {
  AttendanceRecord,
  AttendanceSession,
  CefrLevel,
  Group,
  LanguageId,
  Payment,
  PaymentMethod,
  PaymentStatus,
  Student,
  StudentSource,
  Teacher,
  Weekday,
} from '@/lib/types';

import {
  WEEK_ORDER,
  addDays,
  isoDay,
  lastMonths,
  monthKey,
  toDate,
  weekStart,
} from '../mock/dates';

export type Period = 'month' | 'quarter' | 'half';
export const PERIOD_MONTHS: Record<Period, number> = { month: 1, quarter: 3, half: 6 };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export interface MonthRevenue {
  month: string;
  collected: number;
  expected: number;
}

/** Collected vs expected per month, oldest first. */
export function revenueByMonth(payments: Payment[], today: Date, months = 6): MonthRevenue[] {
  return lastMonths(today, months).map((month) => {
    const inMonth = payments.filter((payment) => payment.month === month);
    return {
      month,
      collected: sum(inMonth.map((payment) => payment.amountPaidDA)),
      expected: sum(inMonth.map((payment) => payment.amountDueDA)),
    };
  });
}

export interface PeriodMoney {
  collected: number;
  /** Same-length period just before; null when outside the data window. */
  previous: number | null;
  /** % change vs previous, rounded; null when not comparable. */
  deltaPercent: number | null;
  expected: number;
}

export function periodMoney(revenue: MonthRevenue[], period: Period): PeriodMoney {
  const n = PERIOD_MONTHS[period];
  const current = revenue.slice(-n);
  const before = revenue.length >= 2 * n ? revenue.slice(-2 * n, -n) : null;
  const collected = sum(current.map((month) => month.collected));
  const previous = before ? sum(before.map((month) => month.collected)) : null;
  return {
    collected,
    previous,
    deltaPercent: previous ? Math.round(((collected - previous) / previous) * 100) : null,
    expected: sum(current.map((month) => month.expected)),
  };
}

export interface Outstanding {
  amount: number;
  students: number;
  unpaidStudents: number;
}

/** Money still due for the current month. */
export function outstanding(payments: Payment[], today: Date): Outstanding {
  const current = payments.filter((payment) => payment.month === monthKey(today));
  const open = current.filter((payment) => payment.status !== 'paid');
  return {
    amount: sum(open.map((payment) => payment.amountDueDA - payment.amountPaidDA)),
    students: open.length,
    unpaidStudents: open.filter((payment) => payment.status === 'unpaid').length,
  };
}

export function activeStudents(
  students: Student[],
  today: Date,
): { count: number; newThisMonth: number } {
  const active = students.filter((student) => student.status === 'active');
  return {
    count: active.length,
    newThisMonth: active.filter((student) => student.enrolledAt.startsWith(monthKey(today))).length,
  };
}

/** Students with ≥ 2 absences over the last 4 held sessions of their group. */
export function atRiskStudents(
  students: Student[],
  sessions: AttendanceSession[],
  records: AttendanceRecord[],
): Array<{ student: Student; absences: number }> {
  const byGroup = new Map<string, AttendanceSession[]>();
  for (const session of sessions) {
    const list = byGroup.get(session.groupId) ?? [];
    list.push(session);
    byGroup.set(session.groupId, list);
  }
  const recordKey = new Map(
    records.map((record) => [`${record.sessionId}|${record.studentId}`, record]),
  );

  return students
    .filter((student) => student.status === 'active')
    .map((student) => {
      const last4 = (byGroup.get(student.groupId) ?? [])
        .slice()
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-4);
      const absences = last4.filter(
        (session) => recordKey.get(`${session.id}|${student.id}`)?.status === 'absent',
      ).length;
      return { student, absences };
    })
    .filter((entry) => entry.absences >= 2)
    .sort((a, b) => b.absences - a.absences);
}

export interface SourceShare {
  source: StudentSource;
  count: number;
  percent: number;
}

export function registrationsBySource(students: Student[]): SourceShare[] {
  const counts = new Map<StudentSource, number>();
  for (const student of students) counts.set(student.source, (counts.get(student.source) ?? 0) + 1);
  const total = students.length || 1;
  return [...counts.entries()]
    .map(([source, count]) => ({ source, count, percent: Math.round((count / total) * 100) }))
    .sort((a, b) => b.count - a.count);
}

export interface ScheduledSession {
  groupId: string;
  languageId: LanguageId;
  level: CefrLevel;
  teacher: string;
  room: string;
  start: string;
  end: string;
}

export interface ScheduleDay {
  day: Weekday;
  date: string;
  sessions: ScheduledSession[];
}

/** The school week (Saturday → Thursday) containing `date`. */
export function weekSchedule(groups: Group[], teachers: Teacher[], date: Date): ScheduleDay[] {
  const start = weekStart(date);
  const teacherName = new Map(
    teachers.map((teacher) => [teacher.id, `${teacher.firstName} ${teacher.lastName}`]),
  );
  return WEEK_ORDER.map((day, index) => ({
    day,
    date: isoDay(addDays(start, index)),
    sessions: groups
      .flatMap((group) =>
        group.slots
          .filter((slot) => slot.day === day)
          .map((slot) => ({
            groupId: group.id,
            languageId: group.languageId,
            level: group.level,
            teacher: teacherName.get(group.teacherId) ?? '',
            room: group.room,
            start: slot.start,
            end: slot.end,
          })),
      )
      .sort((a, b) => a.start.localeCompare(b.start)),
  }));
}

export interface NextLevelEntry {
  student: Student;
  group: Group;
}

/** Active students whose group has done ≥ 20 of 24 sessions. */
export function nextLevelDue(students: Student[], groups: Group[]): NextLevelEntry[] {
  const groupById = new Map(groups.map((group) => [group.id, group]));
  return students
    .filter((student) => student.status === 'active')
    .flatMap((student) => {
      const group = groupById.get(student.groupId);
      return group && group.sessionsDone >= 20 ? [{ student, group }] : [];
    })
    .sort((a, b) => b.group.sessionsDone - a.group.sessionsDone);
}

export interface RecentPayment {
  id: string;
  studentName: string;
  languageId: LanguageId;
  level: CefrLevel;
  amount: number;
  method: PaymentMethod | null;
  paidAt: string;
  status: PaymentStatus;
}

export function recentPayments(
  payments: Payment[],
  students: Student[],
  groups: Group[],
  limit = 5,
): RecentPayment[] {
  const studentById = new Map(students.map((student) => [student.id, student]));
  const groupById = new Map(groups.map((group) => [group.id, group]));
  return payments
    .filter((payment): payment is Payment & { paidAt: string } => payment.paidAt !== null)
    .sort((a, b) => b.paidAt.localeCompare(a.paidAt) || b.id.localeCompare(a.id))
    .slice(0, limit)
    .flatMap((payment) => {
      const student = studentById.get(payment.studentId);
      const group = groupById.get(payment.groupId);
      if (!student || !group) return [];
      return [
        {
          id: payment.id,
          studentName: `${student.firstName} ${student.lastName}`,
          languageId: group.languageId,
          level: group.level,
          amount: payment.amountPaidDA,
          method: payment.method,
          paidAt: payment.paidAt,
          status: payment.status,
        },
      ];
    });
}

export interface Insights {
  unpaid: { students: number; amount: number };
  atRisk: number;
  nextLevel: number;
}

export function insights(o: Outstanding, atRiskCount: number, nextLevelCount: number): Insights {
  return {
    unpaid: { students: o.students, amount: o.amount },
    atRisk: atRiskCount,
    nextLevel: nextLevelCount,
  };
}

export function isoToday(date: Date): string {
  return isoDay(date);
}

export { toDate };
