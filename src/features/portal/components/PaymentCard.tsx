'use client';

import { CircleCheck, Wallet } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import type { Payment } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatDA, formatDate } from '@/lib/utils/format';

import { monthName } from '../lib/dates';

interface PaymentCardProps {
  payment: Payment;
  today: string;
  detailsHref: string;
}

/** Balance of the month: warning tint while something is left, success once settled. */
export function PaymentCard({ payment, today, detailsHref }: PaymentCardProps) {
  const t = useTranslations('portal');
  const locale = useLocale() as AppLocale;
  const remaining = payment.amountDueDA - payment.amountPaidDA;
  const settled = remaining <= 0;
  const overdue = payment.dueDate < today;
  const due = formatDate(payment.dueDate, locale, 'short');
  const Icon = settled ? CircleCheck : Wallet;

  return (
    <section
      className={cn(
        'flex items-center gap-4 rounded-card p-4',
        settled ? 'bg-success-tint text-success-ink' : 'bg-warning-tint text-warning-ink',
      )}
    >
      <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-surface/70">
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <h2 className="text-caption">{t('home.payment.title')}</h2>
        {settled ? (
          <>
            <p className="text-body font-medium first-letter:uppercase">
              {t('home.payment.paid', { month: monthName(payment.month, locale) })}
            </p>
            <p className="text-small">{t('home.payment.paidSub')}</p>
          </>
        ) : (
          <>
            <p className="text-h4 tabular-nums">
              {t('home.payment.remaining', { amount: formatDA(remaining) })}
            </p>
            <p className="text-small tabular-nums">
              {overdue
                ? t('home.payment.overdue', { date: due })
                : t('home.payment.due', { date: due })}
            </p>
          </>
        )}
      </div>
      <Link
        href={detailsHref}
        scroll={false}
        className="inline-flex h-11 shrink-0 items-center rounded-pill bg-surface px-4 text-small font-medium text-ink-900 focus-ring transition-[scale,box-shadow] duration-ui outline-none hover:shadow-soft active:scale-95"
      >
        {t('details')}
      </Link>
    </section>
  );
}
