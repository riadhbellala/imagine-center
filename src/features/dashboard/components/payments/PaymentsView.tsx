'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Download, WalletCards } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { FillButton } from '@/components/motion/FillButton';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import type { Payment } from '@/lib/types';
import { formatDA, formatDate } from '@/lib/utils/format';

import { useDemoStore } from '../../lib/demo-store';
import {
  CURRENT_MONTH,
  buildRows,
  downloadCsv,
  filterRows,
  recentMonths,
  sortRows,
  whatsappLink,
  type PaymentRow,
  type Sort,
  type SortKey,
  type StatusFilter,
} from '../../lib/payments';
import { BulkBar } from './BulkBar';
import { PaymentsTable } from './PaymentsTable';
import { PaymentsToolbar } from './PaymentsToolbar';
import { ReceiptDialog } from './ReceiptDialog';
import { RecordPaymentDialog } from './RecordPaymentDialog';
import { StudentPaymentSheet } from './StudentPaymentSheet';
import { SummaryBar } from './SummaryBar';

const PAGE = 20;
const STATUSES: StatusFilter[] = ['all', 'paid', 'partial', 'unpaid'];

/** Payments: summary → filters → table, with sheet, record dialog and receipt. Filters live in the URL. */
export function PaymentsView() {
  const t = useTranslations('dashboard.payments');
  const tl = useTranslations('home.languageNames');
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { state } = useDemoStore();

  const status = (
    STATUSES.includes(params.get('status') as StatusFilter) ? params.get('status') : 'all'
  ) as StatusFilter;
  const group = params.get('group');
  const q = params.get('q') ?? '';
  const month = params.get('month') ?? CURRENT_MONTH;
  const studentParam = params.get('student');

  const [query, setQuery] = useState(q);
  const [sort, setSort] = useState<Sort | null>(null);
  const [limit, setLimit] = useState(PAGE);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [recordOpen, setRecordOpen] = useState(params.get('record') === '1');
  const [recordTarget, setRecordTarget] = useState<{
    studentId: string | null;
    month: string | null;
  }>({ studentId: null, month: null });
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const recordOriginRef = useRef<HTMLElement | null>(null);
  const headerRecordRef = useRef<HTMLDivElement>(null);

  function setParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === '') next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  // Debounced search (200ms) → URL.
  useEffect(() => {
    if (query === q) return;
    const timer = window.setTimeout(() => setParams({ q: query || null }), 200);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const monthFormat = useMemo(
    () =>
      new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ', {
        month: 'long',
        year: 'numeric',
      }),
    [locale],
  );
  const monthName = (value: string) => monthFormat.format(new Date(`${value}-15T12:00:00Z`));
  const groupLabelOf = (groupId: string) => {
    const g = state.groups.find((item) => item.id === groupId);
    return g ? `${tl(g.languageId)} ${g.level}` : '';
  };

  const monthRows = useMemo(
    () => buildRows(state.payments, state.students, state.groups, month),
    [state.payments, state.students, state.groups, month],
  );
  const baseRows = useMemo(
    () => filterRows(monthRows, { status: 'all', q, group }),
    [monthRows, q, group],
  );
  const counts = useMemo(() => {
    const result = { all: baseRows.length, paid: 0, partial: 0, unpaid: 0 } as Record<
      StatusFilter,
      number
    >;
    for (const row of baseRows) result[row.payment.status] += 1;
    return result;
  }, [baseRows]);
  const rows = useMemo(
    () => sortRows(filterRows(monthRows, { status, q, group }), sort),
    [monthRows, status, q, group, sort],
  );
  const visible = rows.slice(0, limit);

  const totals = useMemo(() => {
    const expected = monthRows.reduce((sum, row) => sum + row.payment.amountDueDA, 0);
    const collected = monthRows.reduce((sum, row) => sum + row.payment.amountPaidDA, 0);
    return { expected, collected, remaining: expected - collected };
  }, [monthRows]);

  const sheetStudent = studentParam
    ? (state.students.find((s) => s.id === studentParam) ?? null)
    : null;

  function reminderFor(row: PaymentRow) {
    return t('reminder', {
      name: row.student.firstName,
      amount: formatDA(row.remaining),
      month: monthName(row.payment.month),
      due: formatDate(row.payment.dueDate, locale, 'medium'),
    });
  }

  function openRecord(
    studentId: string | null,
    targetMonth: string | null,
    origin: HTMLElement | null,
  ) {
    recordOriginRef.current = origin;
    setRecordTarget({ studentId, month: targetMonth });
    setRecordOpen(true);
  }

  function exportRows(list: PaymentRow[], suffix: string) {
    downloadCsv(
      `imagine-paiements-${month}${suffix}.csv`,
      [
        t('csv.student'),
        t('csv.phone'),
        t('csv.group'),
        t('csv.month'),
        t('csv.due'),
        t('csv.paid'),
        t('csv.remaining'),
        t('csv.dueDate'),
        t('csv.status'),
        t('csv.method'),
        t('csv.paidAt'),
      ],
      list.map((row) => [
        `${row.student.firstName} ${row.student.lastName}`,
        row.student.phone,
        groupLabelOf(row.group.id),
        row.payment.month,
        row.payment.amountDueDA,
        row.payment.amountPaidDA,
        row.remaining,
        row.payment.dueDate,
        t(`statusOne.${row.payment.status}`),
        row.payment.method ? t(`methods.${row.payment.method}`) : '',
        row.payment.paidAt ?? '',
      ]),
    );
  }

  const chips = [
    ...(status !== 'all'
      ? [
          {
            key: 'status',
            label: t(`status.${status}`),
            onRemove: () => setParams({ status: null }),
          },
        ]
      : []),
    ...(group
      ? [{ key: 'group', label: groupLabelOf(group), onRemove: () => setParams({ group: null }) }]
      : []),
    ...(q
      ? [
          {
            key: 'q',
            label: `“${q}”`,
            onRemove: () => {
              setQuery('');
              setParams({ q: null });
            },
          },
        ]
      : []),
    ...(month !== CURRENT_MONTH
      ? [{ key: 'month', label: monthName(month), onRemove: () => setParams({ month: null }) }]
      : []),
  ];

  const selectedRows = rows.filter((row) => selected.has(row.payment.id));

  return (
    <div className="flex flex-col gap-4 pb-24">
      <div className="flex flex-col gap-5 pt-2 xl:flex-row xl:items-end xl:justify-between">
        <RevealHeading
          size="h2"
          muted={t('titleMuted')}
          strong={t('titleStrong', { month: monthName(month).split(' ')[0] ?? '' })}
        />
        <Reveal delay={0.3} className="flex flex-wrap items-center gap-2">
          <FillButton
            variant="outline"
            size="md"
            onClick={() => exportRows(rows, '')}
            icon={<Download className="size-4" strokeWidth={1.75} aria-hidden="true" />}
          >
            {t('export')}
          </FillButton>
          <div ref={headerRecordRef}>
            <FillButton
              variant="dark"
              size="md"
              onClick={() => openRecord(null, month, headerRecordRef.current)}
              icon={<WalletCards className="size-4" strokeWidth={1.75} aria-hidden="true" />}
            >
              {t('record')}
            </FillButton>
          </div>
        </Reveal>
      </div>

      <Reveal delay={0.1}>
        <SummaryBar {...totals} />
      </Reveal>

      <Reveal delay={0.18}>
        <PaymentsToolbar
          status={status}
          counts={counts}
          onStatus={(value) => {
            setLimit(PAGE);
            setParams({ status: value === 'all' ? null : value });
          }}
          query={query}
          onQuery={setQuery}
          group={group}
          groups={state.groups.map((g) => ({ value: g.id, label: groupLabelOf(g.id) }))}
          onGroup={(value) => setParams({ group: value })}
          month={month}
          months={recentMonths().map((value) => ({ value, label: monthName(value) }))}
          onMonth={(value) => setParams({ month: value === CURRENT_MONTH ? null : value })}
          chips={chips}
          onReset={() => {
            setQuery('');
            router.replace(pathname, { scroll: false });
          }}
        />
      </Reveal>

      <Reveal delay={0.24}>
        <section
          aria-label={t('titleMuted')}
          className="rounded-card bg-surface p-2 shadow-soft md:p-3"
        >
          {rows.length === 0 ? (
            <p className="px-4 py-12 text-center text-body text-ink-600">{t(`empty.${status}`)}</p>
          ) : (
            <PaymentsTable
              rows={visible}
              locale={locale}
              groupLabel={(row) => groupLabelOf(row.group.id)}
              selected={selected}
              onToggle={(id) =>
                setSelected((prev) => {
                  const next = new Set(prev);
                  if (next.has(id)) next.delete(id);
                  else next.add(id);
                  return next;
                })
              }
              onToggleAll={() =>
                setSelected((prev) =>
                  visible.every((row) => prev.has(row.payment.id))
                    ? new Set()
                    : new Set(visible.map((row) => row.payment.id)),
                )
              }
              sort={sort}
              onSort={(key: SortKey) =>
                setSort((prev) =>
                  prev?.key === key
                    ? prev.dir === 'desc'
                      ? { key, dir: 'asc' }
                      : null
                    : { key, dir: 'desc' },
                )
              }
              onOpen={(id) => setParams({ student: id })}
              onCollect={(row) =>
                openRecord(
                  row.student.id,
                  row.payment.month,
                  document.activeElement as HTMLElement | null,
                )
              }
              remindLink={(row) => whatsappLink(row.student.phone, reminderFor(row))}
              flash={state.flash}
            />
          )}
          {rows.length > limit ? (
            <div className="flex items-center justify-between gap-3 px-3 pt-3 pb-1 text-small text-ink-600">
              <span className="tabular-nums">
                {t('countShown', { shown: visible.length, total: rows.length })}
              </span>
              <FillButton
                variant="ghost"
                size="md"
                onClick={() => setLimit((value) => value + PAGE)}
              >
                {t('showMore')}
              </FillButton>
            </div>
          ) : null}
        </section>
      </Reveal>

      <BulkBar
        count={selectedRows.length}
        onClear={() => setSelected(new Set())}
        onExport={() => exportRows(selectedRows, '-selection')}
        onCopy={async () => {
          const text = t('reminderBulk', {
            month: monthName(month),
            due: formatDate(`${month}-05`, locale, 'medium'),
          });
          try {
            await navigator.clipboard.writeText(text);
          } catch {
            // Clipboard blocked: the toast still confirms the intent in the demo.
          }
          toast(t('bulk.copied'));
        }}
      />

      <StudentPaymentSheet
        student={sheetStudent}
        groupLabel={sheetStudent ? groupLabelOf(sheetStudent.groupId) : ''}
        payments={sheetStudent ? state.payments.filter((p) => p.studentId === sheetStudent.id) : []}
        onOpenChange={(open) => {
          if (!open) setParams({ student: null });
        }}
        onCollect={(payment) =>
          openRecord(payment.studentId, payment.month, document.activeElement as HTMLElement | null)
        }
        onReceipt={(payment) => setReceipt(payment)}
      />

      <RecordPaymentDialog
        open={recordOpen}
        onOpenChange={(open) => {
          setRecordOpen(open);
          if (!open && params.get('record')) setParams({ record: null });
        }}
        studentId={recordTarget.studentId}
        month={recordTarget.month}
        originRef={recordOriginRef}
      />

      <ReceiptDialog
        payment={receipt ? (state.payments.find((p) => p.id === receipt.id) ?? receipt) : null}
        student={receipt ? (state.students.find((s) => s.id === receipt.studentId) ?? null) : null}
        groupLabel={receipt ? groupLabelOf(receipt.groupId) : ''}
        onOpenChange={(open) => {
          if (!open) setReceipt(null);
        }}
      />
    </div>
  );
}
