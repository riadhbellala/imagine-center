'use client';

import { useEffect, useState } from 'react';
import { Check, Clock, X } from 'lucide-react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { getDirection, type AppLocale } from '@/i18n/routing';
import { SPRING } from '@/lib/config/motion';
import type { AttendanceStatus, Student } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatDate } from '@/lib/utils/format';

import { StudentAvatar } from '@/components/shared/StudentAvatar';

const OPTIONS: Array<{ status: AttendanceStatus; icon: typeof Check; on: string; key: string }> = [
  { status: 'present', icon: Check, on: 'bg-success text-surface', key: 'p' },
  { status: 'absent', icon: X, on: 'bg-danger text-surface', key: 'a' },
  { status: 'late', icon: Clock, on: 'bg-warning text-surface', key: 'r' },
];

interface RollCallSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupLabel: string;
  date: string;
  time: string;
  students: Student[];
  onSubmit: (entries: Array<{ studentId: string; status: AttendanceStatus }>) => void;
}

/** Roll call: thumb-friendly toggles, P / A / R shortcuts with auto-advance, progress, "Tout présent". */
export function RollCallSheet({
  open,
  onOpenChange,
  groupLabel,
  date,
  time,
  students,
  onSubmit,
}: RollCallSheetProps) {
  const t = useTranslations('dashboard.attendance.roll');
  const ts = useTranslations('dashboard.attendance.grid.statuses');
  const tc = useTranslations('common');
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [active, setActive] = useState(0);
  const marked = students.filter((s) => marks[s.id]).length;

  function mark(index: number, status: AttendanceStatus) {
    const student = students[index];
    if (!student) return;
    setMarks((prev) => ({ ...prev, [student.id]: status }));
    const next = Math.min(students.length - 1, index + 1);
    setActive(next);
    window.requestAnimationFrame(() =>
      document.getElementById(`roll-${students[next]?.id}`)?.focus(),
    );
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const option = OPTIONS.find((o) => o.key === event.key.toLowerCase());
      if (option) {
        event.preventDefault();
        mark(active, option.status);
      } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        const next = Math.max(
          0,
          Math.min(students.length - 1, active + (event.key === 'ArrowDown' ? 1 : -1)),
        );
        setActive(next);
        document.getElementById(`roll-${students[next]?.id}`)?.focus();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, active, students]);

  return (
    <Sheet
      open={open}
      onOpenChange={(value) => {
        if (!value) {
          setMarks({});
          setActive(0);
        }
        onOpenChange(value);
      }}
    >
      <SheetContent
        side={rtl ? 'left' : 'right'}
        closeLabel={tc('close')}
        className="w-[min(32rem,calc(100%-1.5rem))] gap-0 bg-surface p-0 sm:max-w-none"
      >
        <SheetHeader className="gap-3 border-b border-line p-5 pe-14 sm:p-6 sm:pe-14">
          <SheetTitle className="text-h3">
            {t('title')} — {groupLabel}
          </SheetTitle>
          <SheetDescription className="text-small text-ink-600 capitalize">
            {formatDate(date, locale, 'long')} · <span dir="ltr">{time}</span>
          </SheetDescription>
          <div className="flex items-center gap-3">
            <span className="text-small text-ink-900 tabular-nums" aria-live="polite">
              {t('marked', { count: marked, total: students.length })}
            </span>
            <span
              aria-hidden="true"
              className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-inset"
            >
              <m.span
                className="block h-full rounded-pill bg-brand"
                style={{ transformOrigin: rtl ? 'right' : 'left' }}
                animate={{ scaleX: students.length ? marked / students.length : 0 }}
                initial={false}
                transition={SPRING.smooth}
              />
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="hidden text-caption text-ink-600 md:inline">{t('shortcuts')}</span>
            <FillButton
              size="md"
              variant="ghost"
              onClick={() =>
                setMarks((prev) =>
                  Object.fromEntries(students.map((s) => [s.id, prev[s.id] ?? 'present'])),
                )
              }
            >
              {t('allPresent')}
            </FillButton>
          </div>
        </SheetHeader>

        <ol className="flex-1 overflow-y-auto p-3" data-lenis-prevent>
          {students.map((student, index) => {
            const current = marks[student.id];
            return (
              <li
                key={student.id}
                className={cn(
                  'flex flex-col gap-3 rounded-card p-3 transition-colors duration-ui sm:flex-row sm:items-center',
                  index === active && 'bg-surface-inset',
                )}
              >
                <span className="flex min-w-0 flex-1 items-center gap-3">
                  <StudentAvatar
                    firstName={student.firstName}
                    lastName={student.lastName}
                    size="sm"
                  />
                  <span className="truncate text-body font-medium">{`${student.firstName} ${student.lastName}`}</span>
                </span>
                <div
                  id={`roll-${student.id}`}
                  tabIndex={-1}
                  role="radiogroup"
                  aria-label={`${student.firstName} ${student.lastName}`}
                  onFocus={() => setActive(index)}
                  className="grid grid-cols-3 gap-1 rounded-pill bg-surface p-1 shadow-soft focus-ring outline-none sm:w-72 sm:shrink-0"
                >
                  {OPTIONS.map((option) => {
                    const on = current === option.status;
                    const Icon = option.icon;
                    return (
                      <button
                        key={option.status}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        onClick={() => mark(index, option.status)}
                        className={cn(
                          'inline-flex h-12 min-w-0 items-center justify-center gap-1.5 rounded-pill px-2 text-small font-medium focus-ring transition-[background-color,color,scale] duration-ui outline-none active:scale-[0.96]',
                          on ? option.on : 'text-ink-600 hover:bg-surface-inset hover:text-ink-900',
                        )}
                      >
                        <Icon className="size-4" strokeWidth={2} aria-hidden="true" />
                        {ts(option.status)}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="flex justify-end gap-2 border-t border-line p-4">
          <FillButton size="md" variant="ghost" onClick={() => onOpenChange(false)}>
            {t('cancel')}
          </FillButton>
          <FillButton
            size="md"
            disabled={marked === 0}
            onClick={() => {
              onSubmit(
                students.flatMap((s) =>
                  marks[s.id] ? [{ studentId: s.id, status: marks[s.id]! }] : [],
                ),
              );
              setMarks({});
              setActive(0);
            }}
          >
            {t('submit')}
          </FillButton>
        </div>
      </SheetContent>
    </Sheet>
  );
}
