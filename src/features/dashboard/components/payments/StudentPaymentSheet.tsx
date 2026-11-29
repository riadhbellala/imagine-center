'use client';

import { MessageCircle, Phone, Receipt, WalletCards } from 'lucide-react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import type { AppLocale } from '@/i18n/routing';
import { getDirection } from '@/i18n/routing';
import { EASE_OUT } from '@/lib/config/motion';
import type { Payment, Student } from '@/lib/types';
import { formatDA, formatDate } from '@/lib/utils/format';

import { CURRENT_MONTH, whatsappLink } from '../../lib/payments';
import { StudentAvatar } from '@/components/shared/StudentAvatar';

const STATUS_VARIANT = { paid: 'success', partial: 'warning', unpaid: 'danger' } as const;

interface StudentPaymentSheetProps {
  student: Student | null;
  groupLabel: string;
  payments: Payment[];
  onOpenChange: (open: boolean) => void;
  onCollect: (payment: Payment) => void;
  onReceipt: (payment: Payment) => void;
}

/** Student payment sheet (480px, from the inline-end side): this month, history, actions. */
export function StudentPaymentSheet({
  student,
  groupLabel,
  payments,
  onOpenChange,
  onCollect,
  onReceipt,
}: StudentPaymentSheetProps) {
  const t = useTranslations('dashboard.payments');
  const tc = useTranslations('common');
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const monthFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ', {
    month: 'long',
    year: 'numeric',
  });
  const history = [...payments].sort((a, b) => b.month.localeCompare(a.month));
  const current = payments.find((p) => p.month === CURRENT_MONTH) ?? history[0];
  const remaining = current ? current.amountDueDA - current.amountPaidDA : 0;
  const ratio = current && current.amountDueDA ? current.amountPaidDA / current.amountDueDA : 0;
  const name = student ? `${student.firstName} ${student.lastName}` : '';
  const monthLabel = current ? monthFormat.format(new Date(`${current.month}-15T12:00:00Z`)) : '';
  const reminder = current
    ? t('reminder', {
        name: student?.firstName ?? '',
        amount: formatDA(remaining),
        month: monthLabel,
        due: formatDate(current.dueDate, locale, 'medium'),
      })
    : '';
  const R = 30;
  const C = 2 * Math.PI * R;

  return (
    <Sheet open={student !== null} onOpenChange={onOpenChange}>
      <SheetContent
        side={rtl ? 'left' : 'right'}
        closeLabel={tc('close')}
        className="w-[min(30rem,calc(100%-1.5rem))] gap-0 overflow-y-auto bg-surface p-0 sm:max-w-none"
        data-lenis-prevent
      >
        {student && current ? (
          <>
            <SheetHeader className="flex-row items-center gap-4 border-b border-line p-5 pe-14 sm:p-6 sm:pe-14">
              <StudentAvatar firstName={student.firstName} lastName={student.lastName} size="lg" />
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <SheetTitle className="text-h3">{name}</SheetTitle>
                <SheetDescription className="text-small text-ink-600">
                  {groupLabel}
                </SheetDescription>
                <a
                  href={`tel:${student.phone}`}
                  dir="ltr"
                  className="inline-flex w-fit items-center gap-1.5 rounded-pill text-small text-ink-900 tabular-nums focus-ring outline-none hover:text-brand"
                >
                  <Phone className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  {student.phone}
                </a>
              </div>
            </SheetHeader>

            <div className="flex flex-col gap-6 p-5 sm:p-6">
              <section className="flex flex-col items-start gap-5 rounded-card bg-surface-inset p-5 min-[26rem]:flex-row min-[26rem]:items-center">
                <svg
                  viewBox="0 0 72 72"
                  className="size-[72px] shrink-0 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="36"
                    cy="36"
                    r={R}
                    fill="none"
                    stroke="var(--color-surface)"
                    strokeWidth="8"
                  />
                  <m.circle
                    cx="36"
                    cy="36"
                    r={R}
                    fill="none"
                    stroke="var(--color-brand)"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={C}
                    initial={{ strokeDashoffset: C }}
                    animate={{ strokeDashoffset: C * (1 - ratio) }}
                    transition={{ duration: 0.8, ease: EASE_OUT }}
                  />
                </svg>
                <dl className="grid w-full flex-1 grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <dt className="text-caption text-ink-600">{t('sheet.due')}</dt>
                    <dd className="text-small font-medium tabular-nums">
                      {formatDA(current.amountDueDA)}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-caption text-ink-600">{t('sheet.paid')}</dt>
                    <dd className="text-small font-medium tabular-nums">
                      {formatDA(current.amountPaidDA)}
                    </dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-caption text-ink-600">{t('sheet.remaining')}</dt>
                    <dd className="text-small font-medium text-danger-ink tabular-nums">
                      {formatDA(remaining)}
                    </dd>
                  </div>
                </dl>
              </section>

              <div className="flex flex-wrap gap-2">
                <FillButton
                  size="md"
                  onClick={() => onCollect(current)}
                  disabled={remaining <= 0}
                  icon={<WalletCards className="size-4" strokeWidth={1.75} aria-hidden="true" />}
                >
                  {t('sheet.collect')}
                </FillButton>
                <FillButton
                  size="md"
                  variant="outline"
                  onClick={() => onReceipt(current)}
                  disabled={current.amountPaidDA <= 0}
                  icon={<Receipt className="size-4" strokeWidth={1.75} aria-hidden="true" />}
                >
                  {t('sheet.receipt')}
                </FillButton>
                {remaining > 0 ? (
                  <FillButton
                    size="md"
                    variant="ghost"
                    href={whatsappLink(student.phone, reminder)}
                    external
                    icon={
                      <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    }
                  >
                    {t('sheet.whatsapp')}
                  </FillButton>
                ) : null}
              </div>

              {remaining > 0 ? (
                <p className="rounded-card bg-sky p-4 text-small text-ink-900">{reminder}</p>
              ) : null}

              <section className="flex flex-col gap-4">
                <h3 className="text-h4">{t('sheet.history')}</h3>
                <ol className="relative flex flex-col gap-4 ps-6">
                  <m.span
                    aria-hidden="true"
                    className="absolute start-[7px] top-2 bottom-2 w-px origin-top bg-line"
                    initial={{ scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.7, delay: 0.15, ease: EASE_OUT }}
                  />
                  {history.map((payment) => (
                    <li
                      key={payment.id}
                      className="relative flex flex-wrap items-center gap-x-3 gap-y-1"
                    >
                      <span
                        aria-hidden="true"
                        className="absolute -start-6 top-1.5 size-[15px] rounded-pill border-[3px] border-surface bg-ink-200"
                      />
                      <span className="flex-1 text-small font-medium capitalize">
                        {monthFormat.format(new Date(`${payment.month}-15T12:00:00Z`))}
                      </span>
                      <span className="text-small tabular-nums">
                        {formatDA(payment.amountPaidDA)}
                      </span>
                      <Badge variant={STATUS_VARIANT[payment.status]}>
                        {t(`statusOne.${payment.status}`)}
                      </Badge>
                      <span className="w-full text-caption text-ink-600">
                        {payment.method ? t(`methods.${payment.method}`) : null}
                        {payment.paidAt
                          ? ` — ${formatDate(payment.paidAt, locale, 'medium')}`
                          : null}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            </div>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
