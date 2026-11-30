/**
 * Domain types shared by the dashboard, payments, attendance and the student portal.
 * Kept compatible with the future Supabase schema.
 */

export type ID = string;

/** ISO-8601 date or date-time string. */
export type ISODate = string;

/** Amounts are stored as integer Algerian dinars. */
export type AmountDA = number;

export type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type LanguageId = 'english' | 'french' | 'german' | 'spanish' | 'turkish';
/** @deprecated use LanguageId */
export type LanguageCode = LanguageId;

/** The two poles of the center. */
export type PoleKey = 'languages' | 'studyAbroad';

export interface Language {
  id: LanguageId;
  levels: CefrLevel[];
}

export interface Teacher {
  id: ID;
  firstName: string;
  lastName: string;
  languages: LanguageId[];
}

/** Teaching days (the center is closed on Friday). */
export type Weekday = 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu';

export interface GroupSlot {
  day: Weekday;
  /** "09:00" */
  start: string;
  end: string;
}

export interface Group {
  id: ID;
  languageId: LanguageId;
  level: CefrLevel;
  teacherId: ID;
  slots: GroupSlot[];
  room: string;
  capacity: number;
  monthlyFeeDA: AmountDA;
  startDate: ISODate;
  /** Sessions in a full level. */
  totalSessions: number;
  sessionsDone: number;
}

export type Audience = 'adults' | 'teens';

export type StudentSource = 'instagram' | 'facebook' | 'wordOfMouth' | 'walkIn' | 'onlineTest';

export type StudentStatus = 'active' | 'paused';

export interface Student {
  id: ID;
  firstName: string;
  lastName: string;
  phone: string;
  audience: Audience;
  groupId: ID;
  level: CefrLevel;
  enrolledAt: ISODate;
  source: StudentSource;
  status: StudentStatus;
  pole: PoleKey;
}

export type PaymentStatus = 'paid' | 'partial' | 'unpaid';

export type PaymentMethod = 'cash' | 'ccp' | 'baridimob';

export interface Payment {
  id: ID;
  studentId: ID;
  groupId: ID;
  /** "2026-11" */
  month: string;
  amountDueDA: AmountDA;
  amountPaidDA: AmountDA;
  dueDate: ISODate;
  paidAt: ISODate | null;
  method: PaymentMethod | null;
  status: PaymentStatus;
}

export interface AttendanceSession {
  id: ID;
  groupId: ID;
  date: ISODate;
  start: string;
  end: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceRecord {
  id: ID;
  sessionId: ID;
  studentId: ID;
  status: AttendanceStatus;
}

export type RegistrationSource = 'website' | 'placementTest';

export type RegistrationStatus = 'new' | 'contacted' | 'enrolled' | 'lost';

/** A lead from the website form or the placement test. */
export interface Registration {
  id: ID;
  fullName: string;
  phone: string;
  pole: PoleKey;
  languageId?: LanguageId;
  source: RegistrationSource;
  status: RegistrationStatus;
  createdAt: ISODate;
  placementResultId?: ID;
}

export interface PlacementResult {
  id: ID;
  registrationId?: ID;
  languageId: LanguageId;
  level: CefrLevel;
  scorePercent: number;
  completedAt: ISODate;
}

/** @deprecated Courses are modeled as groups (language + level + fee). */
export interface Course {
  id: ID;
  language: LanguageId;
  level: CefrLevel;
  durationHours: number;
  priceDA: AmountDA;
}

/** A static image in /public. `null` when the file is missing (render a placeholder). */
export interface ImageAsset {
  src: string;
  width: number;
  height: number;
}

/** A language programme shown on the homepage catalog. */
/** Flags available in the UI (country-flag-icons, imported one by one). */
export type FlagCode = 'GB' | 'US' | 'FR' | 'CA' | 'DE' | 'ES' | 'TR';

/** Line-drawn skyline behind a landmark card. */
export type SkylineKey = 'london' | 'paris' | 'berlin' | 'barcelona' | 'istanbul';

/** Course formats; labels in `home.catalog.formats`. */
export type CourseFormat = 'groups' | 'intensive' | 'teens';

export interface LanguageProgram {
  id: 'english' | 'french' | 'german' | 'spanish' | 'turkish';
  levels: { from: CefrLevel; to: CefrLevel };
  audiences: Audience[];
  image: ImageAsset | null;
  /** Name of the language in itself ("English", "Türkçe"). */
  nativeName: string;
  countryCodes: FlagCode[];
  /** Cut-out landmark (transparent PNG); null → typographic placeholder. */
  landmark: ImageAsset | null;
  skyline: SkylineKey;
  formats: CourseFormat[];
  featured?: boolean;
}

export type StudyProgram = 'licence' | 'master' | 'studienkolleg' | 'dec' | 'bachelor';

/** A study-abroad destination (boarding-pass card). */
export interface Destination {
  id: 'france' | 'germany' | 'turkey' | 'canada';
  /** IATA codes for the route, e.g. ALG → PAR. */
  route: { from: 'ALG'; to: string };
  programs: StudyProgram[];
  image: ImageAsset | null;
}

/** One physical pole/branch of the center. */
export interface Branch {
  id: PoleKey;
  phone: { display: string; e164: string };
  /** null until confirmed by the client. */
  address: string | null;
  /** null until confirmed by the client. */
  hours: string | null;
  mapsUrl: string | null;
}

export interface StudyAbroadStep {
  id: 'orientation' | 'file' | 'applications' | 'visa';
}

/** A homepage statistic. Only true, client-confirmed values. */
export interface HomeStat {
  id: 'instagram' | 'poles' | 'languages' | 'levels';
  /** Numeric value for count-ups; null when the stat is not a number (e.g. "A1 → C1"). */
  value: number | null;
  /** Compact suffix, e.g. "K" for thousands. */
  suffix?: string;
  /** Fraction digits shown, e.g. 1 for 13.7. */
  decimals?: number;
}

/* ------------------------------------------------------------------ */
/* Student portal                                                      */
/* ------------------------------------------------------------------ */

/** The two demo personas of the student portal (?persona=languages|abroad). */
export type PersonaKey = 'languages' | 'abroad';

export type LibraryItemType = 'pdf' | 'book';

/** One page of a library document, as shown in the read-only reader. */
export interface LibraryPage {
  heading: string;
  paragraphs: string[];
  list?: string[];
}

/** Course material shared with a group (read-only in the portal). */
export interface LibraryItem {
  id: ID;
  groupId: ID;
  title: string;
  type: LibraryItemType;
  pages: number;
  sizeMB: number;
  level: CefrLevel;
  addedAt: ISODate;
  /** Cover subtitle. */
  subtitle: string;
  /** Two sample pages rendered in the reader. */
  sample: [LibraryPage, LibraryPage];
}

/** Center announcement. Title/body are message keys (`portal.announcements.items.<id>`). */
export interface Announcement {
  id: 'exam' | 'speakingClub' | 'holiday' | 'books';
  date: ISODate;
  read: boolean;
}

/** One session in a student's schedule. */
export interface StudentSession {
  date: ISODate;
  start: string;
  end: string;
  room: string;
  groupId: ID;
  teacherId: ID;
  /** Attendance for past sessions, null for today / upcoming. */
  status: AttendanceStatus | null;
}

export type AbroadStepStatus = 'done' | 'current' | 'upcoming';

/** Step of a study-abroad file; labels are message keys (`portal.file.steps.<id>`). */
export interface AbroadStep {
  id: StudyAbroadStep['id'];
  status: AbroadStepStatus;
  items: Array<{ id: string; date: ISODate | null; done: boolean }>;
}

export type AbroadDocumentStatus = 'validated' | 'review' | 'missing' | 'pending';

export interface AbroadDocument {
  id: 'passport' | 'bac' | 'transcripts' | 'motivation' | 'translations' | 'languageCert';
  status: AbroadDocumentStatus;
}

export interface PortalMessage {
  id: ID;
  from: 'student' | 'advisor';
  /** ISO date-time. */
  at: string;
  /** Message key under `portal.messages.thread` (mock thread) … */
  textKey?: string;
  /** … or free text (messages sent in the demo). */
  text?: string;
}

/** A study-abroad student's file (Karim). */
export interface StudyAbroadFile {
  id: ID;
  firstName: string;
  lastName: string;
  destination: 'france';
  route: { from: 'ALG'; to: 'PAR' };
  /** ISO month of the intake, e.g. "2027-09". */
  intake: string;
  steps: AbroadStep[];
  documents: AbroadDocument[];
  advisor: { firstName: string; lastName: string };
  nextAppointment: { date: ISODate; time: string };
  messages: PortalMessage[];
}

/* ------------------------------------------------------------------ */
/* Courses                                                              */
/* ------------------------------------------------------------------ */

export type GroupRhythm = 'weekday' | 'weekend';
export type GroupAudience = 'adults' | 'teens';
export type GroupAvailability = 'open' | 'almostFull' | 'waitlist';

/** A bookable group of a course (public catalogue). */
export interface CourseGroup {
  id: ID;
  languageId: LanguageProgram['id'];
  level: CefrLevel;
  /** Weekdays in order, e.g. ['sat', 'tue']. */
  days: Weekday[];
  start: string;
  end: string;
  rhythm: GroupRhythm;
  audience: GroupAudience;
  startDate: ISODate;
  /** Already running (start date in the past). */
  ongoing: boolean;
  teacherId: ID;
  room: string;
  capacity: number;
  enrolled: number;
  monthlyFeeDA: AmountDA;
  availability: GroupAvailability;
}

/** Course-level facts for one language. */
export interface CourseInfo {
  slug: string;
  languageId: LanguageProgram['id'];
  program: LanguageProgram;
  levels: CefrLevel[];
  sessionsPerLevel: number;
  sessionsPerWeek: number;
  hoursPerSession: number;
  groupSize: { min: number; max: number };
  /** TODO: confirm real prices with the client. */
  feeFromDA: AmountDA;
  audiences: GroupAudience[];
  groupCount: number;
}
