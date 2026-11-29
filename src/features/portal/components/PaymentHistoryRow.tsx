'use client';

import { ChevronRight } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import type { AppLocale } from '@/i18n/routing';
import type { Payment } from '@/lib/types';
import { formatDA } from '@/lib/utils/format';

import { monthName } from '../lib/dates';

const STATUS_VARIANT = { paid: 'success', partial: 'warning', unpaid: 'danger' } as const;

interface PaymentHistoryRowProps {
  payment: Payment;
  onReceipt: (payment: Payment) => void;
}

/** Month, amount, method and status; months with a payment open their receipt. */
export function PaymentHistoryRow({ payment, onReceipt }: PaymentHistoryRowProps) {
  const t = useTranslations('portal.payments');
  const tm = useTranslations('dashboard.payments.methods');
  const locale = useLocale() as AppLocale;
  const month = monthName(payment.month, locale, true);
  const hasReceipt = payment.amountPaidDA > 0;

  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-1.5">
        <span className="text-body font-medium text-ink-900 first-letter:uppercase">{month}</span>
        <span className="flex flex-wrap items-center gap-1.5">
          <Badge variant={STATUS_VARIANT[payment.status]}>{t(`statuses.${payment.status}`)}</Badge>
          {payment.method ? <Badge variant="default">{tm(payment.method)}</Badge> : null}
        </span>
      </span>
      <span className="text-body font-medium text-ink-900 tabular-nums">
        {formatDA(payment.amountPaidDA)}
      </span>
      {hasReceipt ? (
        <ChevronRight
          className="size-4 shrink-0 text-ink-400 rtl:-scale-x-100"
          strokeWidth={1.75}
          aria-hidden="true"
        />
      ) : (
        <span className="size-4 shrink-0" aria-hidden="true" />
      )}
    </>
  );

  const shell = 'flex w-full items-center gap-3 rounded-card bg-surface p-4 text-start shadow-soft';
  return hasReceipt ? (
    <button
      type="button"
      onClick={() => onReceipt(payment)}
      aria-label={t('openReceipt', { month })}
      className={`${shell} focus-ring transition-[scale,box-shadow] duration-ui outline-none hover:shadow-float active:scale-[0.98]`}
    >
      {body}
    </button>
  ) : (
    <div className={shell}>{body}</div>
  );
}
