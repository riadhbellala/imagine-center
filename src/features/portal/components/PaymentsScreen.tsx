'use client';

import { useState } from 'react';
import { Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { Reveal } from '@/components/motion/Reveal';
import { PaymentReceipt } from '@/components/shared/PaymentReceipt';
import type { Payment } from '@/lib/types';

import { usePortal } from '../lib/portal-context';
import { useGroupLabel } from '../lib/useGroupLabel';
import { PaymentHistoryRow } from './PaymentHistoryRow';
import { PaymentSummaryCard } from './PaymentSummaryCard';
import { PortalSheet } from './PortalSheet';
import { ScreenTitle } from './ScreenTitle';

/** Current month summary + six-month history; receipts open in a sheet. */
export function PaymentsScreen() {
  const t = useTranslations('portal.payments');
  const tr = useTranslations('dashboard.payments.receipt');
  const { data } = usePortal();
  const lang = data.languages;
  const groupLabel = useGroupLabel()(lang.group);
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const [open, setOpen] = useState(false);
  const current = lang.payments[0];

  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle muted={t('titleMuted')} strong={t('titleStrong')} />
      <div className="grid gap-3 px-4 pt-3 lg:grid-cols-12 lg:items-start lg:gap-5">
        {current ? (
          <Reveal delay={0.05} blur={6} className="lg:sticky lg:top-4 lg:col-span-5">
            <PaymentSummaryCard payment={current} today={data.today} />
          </Reveal>
        ) : null}
        <section className="flex flex-col gap-2 pt-3 lg:col-span-7 lg:pt-0">
          <h2 className="px-1 text-small text-ink-600">{t('history')}</h2>
          <ul className="flex flex-col gap-2">
            {lang.payments.map((payment, index) => (
              <li key={payment.id}>
                <Reveal delay={0.1 + index * 0.04} blur={6}>
                  <PaymentHistoryRow
                    payment={payment}
                    onReceipt={(next) => {
                      setReceipt(next);
                      setOpen(true);
                    }}
                  />
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <PortalSheet
        open={open && receipt !== null}
        onOpenChange={setOpen}
        title={tr('title')}
        footer={
          <FillButton
            variant="dark"
            size="lg"
            className="w-full"
            onClick={() => window.print()}
            icon={<Printer className="size-4" strokeWidth={1.75} aria-hidden="true" />}
          >
            {tr('print')}
          </FillButton>
        }
      >
        {receipt ? (
          <PaymentReceipt
            payment={receipt}
            studentName={`${lang.student.firstName} ${lang.student.lastName}`}
            groupLabel={groupLabel}
            title={null}
          />
        ) : null}
      </PortalSheet>
    </div>
  );
}
