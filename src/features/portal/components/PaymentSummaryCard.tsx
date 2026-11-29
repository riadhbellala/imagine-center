'use client';

import { Info } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import type { AppLocale } from '@/i18n/routing';
import type { Payment } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatDA, formatDate, formatPercent } from '@/lib/utils/format';

import { monthName } from '../lib/dates';
import { ProgressRing } from './ProgressRing';

interface PaymentSummaryCardProps {
  payment: Payment;
  today: string;
}

/** Current month: ring (paid / due), remaining, due date, where to pay. */
export function PaymentSummaryCard({ payment, today }: PaymentSummaryCardProps) {
  const t = useTranslations('portal.payments');
  const locale = useLocale() as AppLocale;
  const ratio = payment.amountDueDA ? payment.amountPaidDA / payment.amountDueDA : 0;
  const remaining = payment.amountDueDA - payment.amountPaidDA;
  const overdue = remaining > 0 && payment.dueDate < today;

  return (
    <section className="flex flex-col gap-5 rounded-card bg-surface p-5 shadow-soft">
      <h2 className="text-h4 text-ink-900 first-letter:uppercase">
        {monthName(payment.month, locale, true)}
      </h2>
      <div className="flex items-center gap-5">
        <ProgressRing value={ratio}>
          <span className="text-body font-medium text-ink-900 tabular-nums">
            {formatPercent(Math.round(ratio * 100), locale)}
          </span>
        </ProgressRing>
        <dl className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-col">
            <dt className="text-caption text-ink-600">{t('remaining')}</dt>
            <dd
              className={cn(
                'text-h3 tabular-nums',
                remaining > 0 ? 'text-warning-ink' : 'text-success-ink',
              )}
            >
              {formatDA(Math.max(0, remaining))}
            </dd>
          </div>
          <div className="flex flex-col">
            <dt className="text-caption text-ink-600">{t('due')}</dt>
            <dd
              className={cn(
                'text-small font-medium tabular-nums',
                overdue ? 'text-danger-ink' : 'text-ink-900',
              )}
            >
              {formatDate(payment.dueDate, locale, 'medium')}
            </dd>
          </div>
        </dl>
      </div>
      <p className="text-small text-ink-600 tabular-nums">
        {t('paidOf', { paid: formatDA(payment.amountPaidDA), due: formatDA(payment.amountDueDA) })}
      </p>
      <p className="flex items-start gap-2.5 rounded-input bg-surface-inset p-3 text-small text-ink-800">
        <Info className="mt-0.5 size-4 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
        {t('info')}
      </p>
    </section>
  );
}
