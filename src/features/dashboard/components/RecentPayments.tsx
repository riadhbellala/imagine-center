import { useLocale, useTranslations } from 'next-intl';

import { UnderlineBar, underlineLink } from '@/components/motion/AnimatedUnderline';
import { Badge } from '@/components/ui/badge';
import { demoNow } from '@/lib/config/demo';
import type { AppLocale } from '@/i18n/routing';
import { Link } from '@/i18n/navigation';
import type { RecentPayment } from '@/lib/data';
import { formatDA, formatRelativeDate } from '@/lib/utils/format';
import { cn } from '@/lib/utils/cn';

import { DashCard } from './DashCard';

const STATUS_VARIANT = { paid: 'success', partial: 'warning', unpaid: 'danger' } as const;

interface RecentPaymentsProps {
  payments: RecentPayment[];
  /** Render without the card (inside a Disclosure). */
  bare?: boolean;
}

/** The five latest payments; numbers end-aligned and tabular; status as tinted pills. */
export function RecentPayments({ payments, bare = false }: RecentPaymentsProps) {
  const t = useTranslations('dashboard.overview.recent');
  const tl = useTranslations('home.languageNames');
  const locale = useLocale() as AppLocale;
  const now = demoNow();

  return (
    <DashCard
      title={bare ? undefined : t('title')}
      className={cn(bare && 'bg-transparent p-0 shadow-none md:p-0')}
      action={
        <Link
          href="/dashboard/payments"
          className={cn(
            underlineLink,
            'rounded-pill text-small font-medium text-ink-900 focus-ring outline-none',
          )}
        >
          {t('seeAll')}
          <UnderlineBar />
        </Link>
      }
    >
      <div className="-mx-2 overflow-x-auto">
        <table className="w-full min-w-[640px] text-small">
          <thead>
            <tr className="text-caption text-ink-600">
              <th scope="col" className="px-2 pb-2 text-start font-medium">
                {t('columns.student')}
              </th>
              <th scope="col" className="px-2 pb-2 text-start font-medium">
                {t('columns.group')}
              </th>
              <th scope="col" className="px-2 pb-2 text-end font-medium">
                {t('columns.amount')}
              </th>
              <th scope="col" className="px-2 pb-2 text-start font-medium">
                {t('columns.method')}
              </th>
              <th scope="col" className="px-2 pb-2 text-start font-medium">
                {t('columns.date')}
              </th>
              <th scope="col" className="px-2 pb-2 text-end font-medium">
                {t('columns.status')}
              </th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="h-14 border-t border-line transition-colors duration-hover hover:bg-surface-inset"
              >
                <td className="px-2 font-medium text-ink-900">{payment.studentName}</td>
                <td className="px-2 text-ink-600">
                  {tl(payment.languageId)} {payment.level}
                </td>
                <td className="px-2 text-end text-ink-900 tabular-nums">
                  {formatDA(payment.amount)}
                </td>
                <td className="px-2">
                  {payment.method ? (
                    <span className="inline-flex h-6 items-center rounded-pill bg-surface-inset px-2.5 text-caption text-ink-600">
                      {t(`methods.${payment.method}`)}
                    </span>
                  ) : null}
                </td>
                <td className="px-2 text-ink-600">
                  {formatRelativeDate(payment.paidAt, locale, now)}
                </td>
                <td className="px-2 text-end">
                  <Badge variant={STATUS_VARIANT[payment.status]}>
                    {t(`status.${payment.status}`)}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashCard>
  );
}
