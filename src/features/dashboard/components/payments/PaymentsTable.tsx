'use client';

import { MessageCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { Badge } from '@/components/ui/badge';
import { formatDA, formatDate } from '@/lib/utils/format';
import type { AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

import type { PaymentRow, Sort, SortKey } from '../../lib/payments';
import { SortHeader } from './SortHeader';
import { StudentAvatar } from '@/components/shared/StudentAvatar';

const STATUS_VARIANT = { paid: 'success', partial: 'warning', unpaid: 'danger' } as const;

interface PaymentsTableProps {
  rows: PaymentRow[];
  locale: AppLocale;
  groupLabel: (row: PaymentRow) => string;
  selected: Set<string>;
  onToggle: (paymentId: string) => void;
  onToggleAll: () => void;
  sort: Sort | null;
  onSort: (key: SortKey) => void;
  onOpen: (studentId: string) => void;
  onCollect: (row: PaymentRow) => void;
  remindLink: (row: PaymentRow) => string;
  flash: { id: string; at: number } | null;
}

/**
 * Payments table: 56px rows, sticky header, end-aligned tabular numbers, status pills, hover
 * actions (also reachable by keyboard), sortable money columns, multi-select. Below md it
 * becomes a card list.
 */
export function PaymentsTable(props: PaymentsTableProps) {
  const t = useTranslations('dashboard.payments');
  const allSelected =
    props.rows.length > 0 && props.rows.every((row) => props.selected.has(row.payment.id));

  const actions = (row: PaymentRow, always = false) => (
    <div
      className={cn(
        'flex items-center justify-end gap-1.5 transition-opacity duration-ui',
        !always &&
          'can-hover:opacity-0 can-hover:group-focus-within/row:opacity-100 can-hover:group-hover/row:opacity-100',
      )}
    >
      {row.remaining > 0 ? (
        <a
          href={props.remindLink(row)}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t('remind', { name: `${row.student.firstName} ${row.student.lastName}` })}
          className="inline-flex size-9 items-center justify-center rounded-pill bg-surface-inset text-ink-900 focus-ring transition-colors outline-none hover:bg-sky"
        >
          <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
        </a>
      ) : null}
      <FillButton
        size="md"
        variant="dark"
        onClick={() => props.onCollect(row)}
        disabled={row.remaining <= 0}
        className="h-9 px-4"
      >
        {t('collect')}
      </FillButton>
    </div>
  );

  return (
    <>
      {/* ≥ md: table */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-small">
          <thead className="sticky top-0 z-10 bg-surface">
            <tr className="h-11 border-b border-line text-caption text-ink-600">
              <th scope="col" className="w-10 px-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={props.onToggleAll}
                  aria-label={t('selectAll')}
                  className="rounded size-4 cursor-pointer"
                />
              </th>
              <th scope="col" className="px-3 text-start font-medium">
                {t('columns.student')}
              </th>
              <th scope="col" className="hidden px-3 text-start font-medium xl:table-cell">
                {t('columns.group')}
              </th>
              <SortHeader
                sort={props.sort}
                onSort={props.onSort}
                k="amount"
                label={t('columns.amount')}
                className="hidden text-end xl:table-cell"
              />
              <th scope="col" className="hidden px-3 text-end font-medium xl:table-cell">
                {t('columns.paid')}
              </th>
              <SortHeader
                sort={props.sort}
                onSort={props.onSort}
                k="remaining"
                label={t('columns.remaining')}
                className="text-end"
              />
              <SortHeader
                sort={props.sort}
                onSort={props.onSort}
                k="due"
                label={t('columns.due')}
                className="hidden text-start xl:table-cell"
              />
              <th scope="col" className="px-3 text-start font-medium">
                {t('columns.status')}
              </th>
              <th scope="col" className="px-3 text-end font-medium">
                <span className="sr-only">{t('columns.actions')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {props.rows.map((row) => {
              const name = `${row.student.firstName} ${row.student.lastName}`;
              const flashing = props.flash?.id === row.payment.id;
              return (
                <tr
                  key={flashing ? `${row.payment.id}-${props.flash?.at}` : row.payment.id}
                  className={cn(
                    'group/row h-14 border-b border-line transition-colors duration-hover last:border-b-0 hover:bg-surface-inset',
                    props.selected.has(row.payment.id) && 'bg-brand-50',
                    flashing && 'flash-sky',
                  )}
                >
                  <td className="px-3">
                    <input
                      type="checkbox"
                      checked={props.selected.has(row.payment.id)}
                      onChange={() => props.onToggle(row.payment.id)}
                      aria-label={t('selectRow', { name })}
                      className="rounded size-4 cursor-pointer"
                    />
                  </td>
                  <td className="px-3">
                    <button
                      type="button"
                      onClick={() => props.onOpen(row.student.id)}
                      aria-label={t('open', { name })}
                      className="flex items-center gap-3 rounded-input text-start focus-ring outline-none"
                    >
                      <StudentAvatar
                        firstName={row.student.firstName}
                        lastName={row.student.lastName}
                        size="sm"
                      />
                      <span className="flex flex-col">
                        <span className="font-medium text-ink-900">{name}</span>
                        <span className="text-caption text-ink-600 tabular-nums" dir="ltr">
                          {row.student.phone}
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className="hidden px-3 text-ink-600 xl:table-cell">
                    {props.groupLabel(row)}
                  </td>
                  <td className="hidden px-3 text-end tabular-nums xl:table-cell">
                    {formatDA(row.payment.amountDueDA)}
                  </td>
                  <td className="hidden px-3 text-end text-ink-600 tabular-nums xl:table-cell">
                    {formatDA(row.payment.amountPaidDA)}
                  </td>
                  <td
                    className={cn(
                      'px-3 text-end font-medium tabular-nums',
                      row.remaining > 0 ? 'text-ink-900' : 'text-ink-400',
                    )}
                  >
                    {formatDA(row.remaining)}
                  </td>
                  <td className="hidden px-3 xl:table-cell">
                    <span className="flex items-center gap-2">
                      <span
                        className={cn(
                          'tabular-nums',
                          row.overdueDays > 0 ? 'text-danger-ink' : 'text-ink-600',
                        )}
                      >
                        {formatDate(row.payment.dueDate, props.locale, 'short')}
                      </span>
                      {row.overdueDays > 0 ? (
                        <Badge variant="danger">{t('overdue', { days: row.overdueDays })}</Badge>
                      ) : null}
                    </span>
                  </td>
                  <td className="px-3">
                    <Badge variant={STATUS_VARIANT[row.payment.status]}>
                      {t(`statusOne.${row.payment.status}`)}
                    </Badge>
                  </td>
                  <td className="px-3">{actions(row)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* < md: card list */}
      <ul className="flex flex-col gap-2 md:hidden">
        {props.rows.map((row) => {
          const name = `${row.student.firstName} ${row.student.lastName}`;
          return (
            <li
              key={row.payment.id}
              className="flex flex-col gap-3 rounded-card bg-surface-inset p-4"
            >
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={props.selected.has(row.payment.id)}
                  onChange={() => props.onToggle(row.payment.id)}
                  aria-label={t('selectRow', { name })}
                  className="size-4"
                />
                <button
                  type="button"
                  onClick={() => props.onOpen(row.student.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-start"
                >
                  <StudentAvatar
                    firstName={row.student.firstName}
                    lastName={row.student.lastName}
                    size="sm"
                  />
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium text-ink-900">{name}</span>
                    <span className="truncate text-caption text-ink-600">
                      {props.groupLabel(row)}
                    </span>
                  </span>
                </button>
                <Badge variant={STATUS_VARIANT[row.payment.status]}>
                  {t(`statusOne.${row.payment.status}`)}
                </Badge>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-body font-medium tabular-nums">
                  {formatDA(row.remaining)}
                </span>
                {actions(row, true)}
              </div>
            </li>
          );
        })}
      </ul>
    </>
  );
}
