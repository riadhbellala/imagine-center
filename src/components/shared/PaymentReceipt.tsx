'use client';

import type { ReactNode } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import { Logo } from '@/components/shared/Logo';
import type { AppLocale } from '@/i18n/routing';
import type { Payment } from '@/lib/types';
import { formatDA, formatDate } from '@/lib/utils/format';

interface PaymentReceiptProps {
  payment: Payment;
  studentName: string;
  groupLabel: string;
  /** The heading element (DialogTitle in the dashboard, sheet title in the portal). */
  title: ReactNode;
}

/**
 * Receipt body shared by the dashboard dialog and the student portal.
 * Print CSS (globals) prints only #receipt-print, black on white.
 */
export function PaymentReceipt({ payment, studentName, groupLabel, title }: PaymentReceiptProps) {
  const t = useTranslations('dashboard.payments');
  const locale = useLocale() as AppLocale;
  const monthFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div id="receipt-print" className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <Logo />
        <span className="text-caption text-ink-600 tabular-nums" dir="ltr">
          {t('receipt.number')} IC-{payment.month.replace('-', '')}-{payment.id.toUpperCase()}
        </span>
      </div>
      {title}
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-3 text-small">
        <dt className="text-ink-600">{t('receipt.date')}</dt>
        <dd className="text-end tabular-nums">
          {payment.paidAt ? formatDate(payment.paidAt, locale, 'medium') : '—'}
        </dd>
        <dt className="text-ink-600">{t('receipt.student')}</dt>
        <dd className="text-end">{studentName}</dd>
        <dt className="text-ink-600">{t('receipt.group')}</dt>
        <dd className="text-end">{groupLabel}</dd>
        <dt className="text-ink-600">{t('receipt.month')}</dt>
        <dd className="text-end capitalize">
          {monthFormat.format(new Date(`${payment.month}-15T12:00:00Z`))}
        </dd>
        <dt className="text-ink-600">{t('receipt.method')}</dt>
        <dd className="text-end">{payment.method ? t(`methods.${payment.method}`) : '—'}</dd>
      </dl>
      <div className="flex items-baseline justify-between border-t border-dashed border-ink-200 pt-4">
        <span className="text-small text-ink-600">{t('receipt.amount')}</span>
        <span className="text-h2 tabular-nums">{formatDA(payment.amountPaidDA)}</span>
      </div>
      <p className="text-small text-ink-600">{t('receipt.thanks')}</p>
    </div>
  );
}
