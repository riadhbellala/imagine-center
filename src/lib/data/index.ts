/**
 * Single data boundary: mock now, Supabase later.
 * Every page reads through these functions only.
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { DEMO_TODAY, demoNow } from '@/lib/config/demo';
import type {
  Announcement,
  AttendanceRecord,
  AttendanceSession,
  Branch,
  Destination,
  Group,
  HomeStat,
  ImageAsset,
  LanguageProgram,
  Payment,
  PlacementResult,
  Registration,
  Student,
  StudyAbroadStep,
  StudentSession,
  StudyAbroadFile,
  CourseGroup,
  CourseInfo,
  GroupAudience,
  GroupRhythm,
  CefrLevel,
  LibraryItem,
  Teacher,
} from '@/lib/types';

import {
  branches,
  destinations,
  homeImages,
  homeStats,
  languages,
  studyAbroadSteps,
} from './mock/home';
import { getDb } from './mock/db';
import { ABROAD_FILES, ANNOUNCEMENTS, LIBRARY } from './mock/portal';
import { buildCourseGroups } from './mock/courses';
import { attendanceRate, recentAttendance, studentWeek } from './selectors/portal';
import {
  activeStudents,
  atRiskStudents,
  insights,
  nextLevelDue,
  outstanding,
  periodMoney,
  recentPayments,
  registrationsBySource,
  revenueByMonth,
  toDate,
  weekSchedule,
  type Insights,
  type MonthRevenue,
  type Outstanding,
  type Period,
  type PeriodMoney,
  type RecentPayment,
  type ScheduleDay,
  type SourceShare,
} from './selectors/dashboard';

export type { DashboardOverview as Overview };
export type { Period, ScheduleDay, MonthRevenue, SourceShare, RecentPayment };

/** Returns the asset only if the file exists in /public — otherwise null (placeholder). */
function resolveImage(image: ImageAsset | null): ImageAsset | null {
  if (!image) return null;
  return existsSync(join(process.cwd(), 'public', image.src)) ? image : null;
}

// ---------------------------------------------------------------- homepage

export type HomeImageKey = keyof typeof homeImages;

export async function getHomeImages(): Promise<Record<HomeImageKey, ImageAsset | null>> {
  const entries = Object.entries(homeImages).map(([key, image]) => [key, resolveImage(image)]);
  return Object.fromEntries(entries) as Record<HomeImageKey, ImageAsset | null>;
}

export async function getLanguages(): Promise<LanguageProgram[]> {
  return languages.map((language) => ({
    ...language,
    image: resolveImage(language.image),
    landmark: resolveImage(language.landmark),
  }));
}

export async function getDestinations(): Promise<Destination[]> {
  return destinations.map((destination) => ({
    ...destination,
    image: resolveImage(destination.image),
  }));
}

export async function getBranches(): Promise<Branch[]> {
  return branches;
}

export async function getStudyAbroadSteps(): Promise<StudyAbroadStep[]> {
  return studyAbroadSteps;
}

export async function getHomeStats(): Promise<HomeStat[]> {
  return homeStats;
}

// ---------------------------------------------------------------- center data (mock → Supabase)

export interface StudentFilters {
  groupId?: string;
  status?: Student['status'];
}

export async function getStudents(filters: StudentFilters = {}): Promise<Student[]> {
  return getDb().students.filter(
    (student) =>
      (!filters.groupId || student.groupId === filters.groupId) &&
      (!filters.status || student.status === filters.status),
  );
}

export async function getStudent(id: string): Promise<Student | null> {
  return getDb().students.find((student) => student.id === id) ?? null;
}

export async function getGroups(): Promise<Group[]> {
  return getDb().groups;
}

export async function getTeachers(): Promise<Teacher[]> {
  return getDb().teachers;
}

export interface PaymentFilters {
  month?: string;
  status?: Payment['status'];
  studentId?: string;
}

export async function getPayments(filters: PaymentFilters = {}): Promise<Payment[]> {
  return getDb().payments.filter(
    (payment) =>
      (!filters.month || payment.month === filters.month) &&
      (!filters.status || payment.status === filters.status) &&
      (!filters.studentId || payment.studentId === filters.studentId),
  );
}

export async function getAttendance(
  groupId?: string,
): Promise<{ sessions: AttendanceSession[]; records: AttendanceRecord[] }> {
  const { sessions, records } = getDb();
  if (!groupId) return { sessions, records };
  const ids = new Set(
    sessions.filter((session) => session.groupId === groupId).map((session) => session.id),
  );
  return {
    sessions: sessions.filter((session) => ids.has(session.id)),
    records: records.filter((record) => ids.has(record.sessionId)),
  };
}

export async function getRegistrations(): Promise<Registration[]> {
  return getDb().registrations;
}

export async function getPlacementResults(): Promise<PlacementResult[]> {
  return getDb().placementResults;
}

export async function getWeekSchedule(date: string = DEMO_TODAY): Promise<ScheduleDay[]> {
  const { groups, teachers } = getDb();
  return weekSchedule(groups, teachers, toDate(date));
}

export interface DashboardOverview {
  today: string;
  revenue: MonthRevenue[];
  periods: Record<Period, PeriodMoney>;
  outstanding: Outstanding;
  active: { count: number; newThisMonth: number };
  atRisk: Array<{ id: string; name: string; absences: number }>;
  sources: SourceShare[];
  schedule: ScheduleDay[];
  nextLevel: Array<{
    id: string;
    name: string;
    initials: string;
    languageId: Group['languageId'];
    level: Group['level'];
    sessionsDone: number;
    totalSessions: number;
  }>;
  recentPayments: RecentPayment[];
  insights: Insights;
}

/** Everything the overview needs, for every period (the period switch is client-side). */
export async function getDashboardOverview(): Promise<DashboardOverview> {
  const { students, groups, teachers, payments, sessions, records } = getDb();
  const today = demoNow();
  const revenue = revenueByMonth(payments, today, 6);
  const open = outstanding(payments, today);
  const risk = atRiskStudents(students, sessions, records);
  const due = nextLevelDue(students, groups);

  return {
    today: DEMO_TODAY,
    revenue,
    periods: {
      month: periodMoney(revenue, 'month'),
      quarter: periodMoney(revenue, 'quarter'),
      half: periodMoney(revenue, 'half'),
    },
    outstanding: open,
    active: activeStudents(students, today),
    atRisk: risk.map(({ student, absences }) => ({
      id: student.id,
      name: `${student.firstName} ${student.lastName}`,
      absences,
    })),
    sources: registrationsBySource(students),
    schedule: weekSchedule(groups, teachers, today),
    nextLevel: due.map(({ student, group }) => ({
      id: student.id,
      name: `${student.firstName} ${student.lastName}`,
      initials: `${student.firstName[0] ?? ''}${student.lastName[0] ?? ''}`,
      languageId: group.languageId,
      level: group.level,
      sessionsDone: group.sessionsDone,
      totalSessions: group.totalSessions,
    })),
    recentPayments: recentPayments(payments, students, groups, 5),
    insights: insights(open, risk.length, due.length),
  };
}

/* ------------------------------------------------------------------ */
/* Student portal                                                      */
/* ------------------------------------------------------------------ */

export interface PortalStudent {
  student: Student;
  group: Group;
  teacher: Teacher;
  /** Other active students of the group. */
  classmates: number;
}

export async function getPortalStudent(id: string): Promise<PortalStudent | null> {
  const { students, groups, teachers } = getDb();
  const student = students.find((s) => s.id === id);
  const group = groups.find((g) => g.id === student?.groupId);
  const teacher = teachers.find((t) => t.id === group?.teacherId);
  if (!student || !group || !teacher) return null;
  const classmates = students.filter(
    (s) => s.groupId === group.id && s.id !== id && s.status === 'active',
  ).length;
  return { student, group, teacher, classmates };
}

/** Sessions of the student's Sat → Thu week containing `weekOf` (ISO date). */
export async function getStudentSchedule(
  id: string,
  weekOf: string = DEMO_TODAY,
): Promise<StudentSession[]> {
  const { students, groups, sessions, records } = getDb();
  const group = groups.find((g) => g.id === students.find((s) => s.id === id)?.groupId);
  if (!group) return [];
  return studentWeek(group, id, toDate(weekOf), sessions, records);
}

export async function getStudentPayments(id: string): Promise<Payment[]> {
  return getDb()
    .payments.filter((p) => p.studentId === id)
    .sort((a, b) => b.month.localeCompare(a.month));
}

export interface StudentAttendance {
  /** Present + late, in %. */
  rate: number;
  /** Last 8 past sessions, oldest first. */
  recent: StudentSession[];
}

export async function getStudentAttendanceRate(id: string): Promise<StudentAttendance> {
  const { students, sessions, records } = getDb();
  const groupId = students.find((s) => s.id === id)?.groupId ?? '';
  return {
    rate: attendanceRate(id, records),
    recent: recentAttendance(groupId, id, sessions, records, DEMO_TODAY, 8),
  };
}

export async function getLibrary(groupId: string): Promise<LibraryItem[]> {
  return LIBRARY.filter((item) => item.groupId === groupId).sort((a, b) =>
    b.addedAt.localeCompare(a.addedAt),
  );
}

export async function getAnnouncements(): Promise<Announcement[]> {
  return [...ANNOUNCEMENTS].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getStudyAbroadFile(id: string): Promise<StudyAbroadFile | null> {
  return ABROAD_FILES.find((file) => file.id === id) ?? null;
}

/* ------------------------------------------------------------------ */
/* Courses                                                              */
/* ------------------------------------------------------------------ */

const COURSE_SLUG: Record<LanguageProgram['id'], string> = {
  english: 'anglais',
  french: 'francais',
  german: 'allemand',
  spanish: 'espagnol',
  turkish: 'turc',
};

let courseGroupsMemo: CourseGroup[] | null = null;
function allCourseGroups(): CourseGroup[] {
  courseGroupsMemo ??= buildCourseGroups(demoNow());
  return courseGroupsMemo;
}

export interface CourseGroupFilters {
  level?: CefrLevel;
  rhythm?: GroupRhythm;
  audience?: GroupAudience;
}

export async function getCourseGroups(
  languageId: LanguageProgram['id'],
  filters: CourseGroupFilters = {},
): Promise<CourseGroup[]> {
  return allCourseGroups()
    .filter(
      (g) =>
        g.languageId === languageId &&
        (!filters.level || g.level === filters.level) &&
        (!filters.rhythm || g.rhythm === filters.rhythm) &&
        (!filters.audience || g.audience === filters.audience),
    )
    .sort(
      (a, b) => Number(a.ongoing) - Number(b.ongoing) || a.startDate.localeCompare(b.startDate),
    );
}

export async function getCourses(): Promise<CourseInfo[]> {
  const programs = await getLanguages();
  return programs.map((program) => {
    const groups = allCourseGroups().filter((g) => g.languageId === program.id);
    return {
      slug: COURSE_SLUG[program.id],
      languageId: program.id,
      program,
      levels: ['A1', 'A2', 'B1', 'B2', 'C1'],
      sessionsPerLevel: 24,
      sessionsPerWeek: 2,
      hoursPerSession: 2,
      groupSize: { min: 8, max: 12 },
      // TODO: confirm real prices with the client.
      feeFromDA: Math.min(...groups.map((g) => g.monthlyFeeDA)),
      audiences: Array.from(new Set(groups.map((g) => g.audience))),
      groupCount: groups.length,
    };
  });
}

export async function getCourse(slug: string): Promise<CourseInfo | null> {
  return (await getCourses()).find((course) => course.slug === slug) ?? null;
}
