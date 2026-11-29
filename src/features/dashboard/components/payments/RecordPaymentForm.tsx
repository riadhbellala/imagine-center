'use client';

import { useMemo, useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';

import { RollingLabel } from '@/components/motion/RollingLabel';
import { Input } from '@/components/ui/input';
import { DEMO_TODAY } from '@/lib/config/demo';
import { SPRING } from '@/lib/config/motion';
import type { PaymentMethod } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatDA } from '@/lib/utils/format';

import { useDemoStore } from '../../lib/demo-store';
import { CURRENT_MONTH, normalize } from '../../lib/payments';
import { StudentAvatar } from '@/components/shared/StudentAvatar';

const METHODS: PaymentMethod[] = ['cash', 'ccp', 'baridimob'];

interface RecordFormProps {
  uid: string;
  initialStudentId: string | null;
  initialMonth: string | null;
  locale: string;
  groupLabel: (groupId: string) => string;
  onDone: (
    input: { paymentId: string; amount: number; method: PaymentMethod; date: string },
    studentName: string,
  ) => void;
  onCancel: () => void;
}

/** The record-payment form (student search, month, amount ≤ remaining, method, date). */
export function RecordPaymentForm({
  uid,
  initialStudentId,
  initialMonth,
  locale,
  groupLabel,
  onDone,
  onCancel,
}: RecordFormProps) {
  const t = useTranslations('dashboard.payments');
  const { state } = useDemoStore();
  const [studentId, setStudentId] = useState(initialStudentId);
  const [query, setQuery] = useState('');
  const [month, setMonth] = useState(initialMonth ?? CURRENT_MONTH);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [date, setDate] = useState(DEMO_TODAY);
  const [amountText, setAmountText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<'idle' | 'sending' | 'done'>('idle');

  const student = state.students.find((s) => s.id === studentId) ?? null;
  const studentPayments = state.payments.filter((p) => p.studentId === studentId);
  const payment = studentPayments.find((p) => p.month === month) ?? null;
  const remaining = payment ? payment.amountDueDA - payment.amountPaidDA : 0;
  const amount = amountText === null ? remaining : Number(amountText.replace(/\D/g, ''));
  const monthFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ', {
    month: 'long',
    year: 'numeric',
  });

  const matches = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    return state.students
      .filter((s) => normalize(`${s.firstName}${s.lastName}`).includes(q) || s.phone.includes(q))
      .slice(0, 6);
  }, [query, state.students]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!student || !payment) return setError(t('dialog.errors.student'));
    if (remaining <= 0) return setError(t('dialog.errors.nothingDue'));
    if (!amount || amount < 1 || amount > remaining)
      return setError(t('dialog.errors.amount', { max: formatDA(remaining) }));
    setError(null);
    setPhase('sending');
    window.setTimeout(() => setPhase('done'), 500);
    window.setTimeout(
      () =>
        onDone(
          { paymentId: payment.id, amount, method, date },
          `${student.firstName} ${student.lastName}`,
        ),
      900,
    );
  }

  const field = 'flex flex-col gap-2 text-small font-medium text-ink-900';

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4">
      <div className={field}>
        <span id={`${uid}-student-label`}>{t('dialog.student')}</span>
        {student ? (
          <div className="flex items-center gap-3 rounded-input bg-surface-inset p-3">
            <StudentAvatar firstName={student.firstName} lastName={student.lastName} size="sm" />
            <span className="flex flex-1 flex-col">
              <span>{`${student.firstName} ${student.lastName}`}</span>
              <span className="text-caption font-normal text-ink-600">
                {groupLabel(student.groupId)}
              </span>
            </span>
            {initialStudentId ? null : (
              <button
                type="button"
                onClick={() => setStudentId(null)}
                className="text-caption text-ink-600 underline-offset-4 hover:underline"
              >
                ×
              </button>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <Input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t('dialog.studentPlaceholder')}
              aria-labelledby={`${uid}-student-label`}
              role="combobox"
              aria-expanded={matches.length > 0}
              aria-controls={`${uid}-matches`}
            />
            {query ? (
              <ul id={`${uid}-matches`} role="listbox" className="flex flex-col gap-1">
                {matches.length === 0 ? (
                  <li className="px-3 py-2 text-small font-normal text-ink-600">
                    {t('dialog.noStudent')}
                  </li>
                ) : (
                  matches.map((s) => (
                    <li key={s.id} role="option" aria-selected={false}>
                      <button
                        type="button"
                        onClick={() => {
                          setStudentId(s.id);
                          setAmountText(null);
                        }}
                        className="flex w-full items-center gap-3 rounded-input px-3 py-2 text-start font-normal focus-ring outline-none hover:bg-surface-inset"
                      >
                        <StudentAvatar firstName={s.firstName} lastName={s.lastName} size="sm" />
                        <span className="flex-1">{`${s.firstName} ${s.lastName}`}</span>
                        <span className="text-caption text-ink-600">{groupLabel(s.groupId)}</span>
                      </button>
                    </li>
                  ))
                )}
              </ul>
            ) : null}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={field} htmlFor={`${uid}-month`}>
          {t('dialog.month')}
          <select
            id={`${uid}-month`}
            value={month}
            onChange={(event) => {
              setMonth(event.target.value);
              setAmountText(null);
            }}
            className="h-12 rounded-input bg-surface-inset px-4 text-body font-normal capitalize focus-ring outline-none"
          >
            {(studentPayments.length ? studentPayments.map((p) => p.month) : [CURRENT_MONTH])
              .sort()
              .reverse()
              .map((value) => (
                <option key={value} value={value}>
                  {monthFormat.format(new Date(`${value}-15T12:00:00Z`))}
                </option>
              ))}
          </select>
        </label>
        <label className={field} htmlFor={`${uid}-date`}>
          {t('dialog.date')}
          <Input
            id={`${uid}-date`}
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            dir="ltr"
          />
        </label>
      </div>

      <label className={field} htmlFor={`${uid}-amount`}>
        {t('dialog.amount')}
        <span className="relative">
          <Input
            id={`${uid}-amount`}
            inputMode="numeric"
            value={amountText ?? String(remaining)}
            onChange={(event) => setAmountText(event.target.value)}
            dir="ltr"
            className="pe-14 tabular-nums rtl:text-end"
            aria-describedby={`${uid}-amount-help`}
          />
          <span className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-small text-ink-600">
            DA
          </span>
        </span>
        <span id={`${uid}-amount-help`} className="text-caption font-normal text-ink-600">
          {t('dialog.amountHelp', { max: formatDA(remaining) })}
        </span>
      </label>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-small font-medium text-ink-900">{t('dialog.method')}</legend>
        <div className="grid h-12 grid-cols-3 gap-1 rounded-pill bg-surface-inset p-1">
          {METHODS.map((value) => {
            const on = value === method;
            return (
              <label
                key={value}
                className={cn(
                  'relative isolate flex cursor-pointer items-center justify-center rounded-pill text-small font-medium transition-colors duration-ui has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ring',
                  on ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
                )}
              >
                {on ? (
                  <m.span
                    layoutId={`${uid}-method`}
                    transition={SPRING.snappy}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
                  />
                ) : null}
                <input
                  type="radio"
                  name="method"
                  value={value}
                  checked={on}
                  onChange={() => setMethod(value)}
                  className="sr-only"
                />
                {t(`methods.${value}`)}
              </label>
            );
          })}
        </div>
      </fieldset>

      <AnimatePresence initial={false}>
        {error ? (
          <m.p
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            role="alert"
            className="text-small text-danger-ink"
          >
            {error}
          </m.p>
        ) : null}
      </AnimatePresence>

      <div className="flex flex-wrap justify-end gap-2 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="h-10 rounded-pill px-4 text-small font-medium text-ink-600 focus-ring outline-none hover:bg-surface-inset hover:text-ink-900"
        >
          {t('dialog.cancel')}
        </button>
        <m.button
          layout
          type="submit"
          transition={SPRING.smooth}
          disabled={phase !== 'idle'}
          className={cn(
            'group/roll inline-flex h-10 items-center justify-center overflow-hidden rounded-pill bg-brand font-medium text-surface focus-ring transition-colors outline-none hover:bg-brand-hover',
            phase === 'idle' ? 'px-5 text-small' : 'w-10',
            phase === 'done' && 'bg-success',
          )}
        >
          {phase === 'idle' ? (
            <RollingLabel>{t('dialog.submit')}</RollingLabel>
          ) : phase === 'sending' ? (
            <span
              className="size-4 animate-spin rounded-pill border-2 border-surface/40 border-t-surface"
              aria-hidden="true"
            />
          ) : (
            <Check className="size-4" strokeWidth={2.5} aria-hidden="true" />
          )}
        </m.button>
      </div>
    </form>
  );
}
