import { DEMO_TODAY } from '@/lib/config/demo';
import type { Group, Payment, PaymentStatus, Student } from '@/lib/types';

export const CURRENT_MONTH = DEMO_TODAY.slice(0, 7);

/** The current month and the 5 before it, newest first. */
export function recentMonths(count = 6): string[] {
  const [year, month] = CURRENT_MONTH.split('-').map(Number) as [number, number];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date(Date.UTC(year, month - 1 - i, 15));
    return d.toISOString().slice(0, 7);
  });
}

export interface PaymentRow {
  payment: Payment;
  student: Student;
  group: Group;
  remaining: number;
  /** Days past the due date while not fully paid; 0 otherwise. */
  overdueDays: number;
}

export function buildRows(
  payments: Payment[],
  students: Student[],
  groups: Group[],
  month: string,
): PaymentRow[] {
  const studentById = new Map(students.map((s) => [s.id, s]));
  const groupById = new Map(groups.map((g) => [g.id, g]));
  const today = new Date(`${DEMO_TODAY}T12:00:00Z`).getTime();
  return payments
    .filter((p) => p.month === month)
    .flatMap((payment) => {
      const student = studentById.get(payment.studentId);
      const group = groupById.get(payment.groupId);
      if (!student || !group) return [];
      const remaining = payment.amountDueDA - payment.amountPaidDA;
      const due = new Date(`${payment.dueDate}T12:00:00Z`).getTime();
      const overdueDays = remaining > 0 && today > due ? Math.round((today - due) / 86_400_000) : 0;
      return [{ payment, student, group, remaining, overdueDays }];
    });
}

export type StatusFilter = 'all' | PaymentStatus;
export type SortKey = 'amount' | 'remaining' | 'due';
export interface Sort {
  key: SortKey;
  dir: 'asc' | 'desc';
}

export function normalize(text: string): string {
  return text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, '');
}

export function filterRows(
  rows: PaymentRow[],
  filters: { status: StatusFilter; q: string; group: string | null },
): PaymentRow[] {
  const q = normalize(filters.q);
  return rows.filter(
    (row) =>
      (filters.status === 'all' || row.payment.status === filters.status) &&
      (!filters.group || row.group.id === filters.group) &&
      (!q ||
        normalize(`${row.student.firstName}${row.student.lastName}`).includes(q) ||
        normalize(`${row.student.lastName}${row.student.firstName}`).includes(q) ||
        row.student.phone.includes(q)),
  );
}

const STATUS_ORDER: Record<PaymentStatus, number> = { unpaid: 0, partial: 1, paid: 2 };

export function sortRows(rows: PaymentRow[], sort: Sort | null): PaymentRow[] {
  const sorted = [...rows];
  if (!sort) {
    // Default: what needs action first (unpaid → partial → paid), then largest remaining.
    return sorted.sort(
      (a, b) =>
        STATUS_ORDER[a.payment.status] - STATUS_ORDER[b.payment.status] ||
        b.remaining - a.remaining,
    );
  }
  const value = (row: PaymentRow) =>
    sort.key === 'amount'
      ? row.payment.amountDueDA
      : sort.key === 'remaining'
        ? row.remaining
        : row.overdueDays * -1;
  sorted.sort((a, b) => (value(a) - value(b)) * (sort.dir === 'asc' ? 1 : -1));
  return sorted;
}

/** wa.me link with the Algerian 213 prefix and a prefilled message. */
export function whatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^0/, '');
  return `https://wa.me/213${digits}?text=${encodeURIComponent(message)}`;
}

/** CSV with a UTF-8 BOM so Excel opens accents and Arabic correctly. */
export function downloadCsv(
  filename: string,
  header: string[],
  lines: Array<Array<string | number>>,
) {
  const escape = (value: string | number) => {
    const text = String(value);
    return /[";\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  // Semicolon separator: Excel in French/Arabic locales expects it.
  const body = [header, ...lines].map((line) => line.map(escape).join(';')).join('\r\n');
  const blob = new Blob(['﻿', body], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
