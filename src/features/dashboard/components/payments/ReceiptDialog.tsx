'use client';

import { Printer } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { PaymentReceipt } from '@/components/shared/PaymentReceipt';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { Payment, Student } from '@/lib/types';

interface ReceiptDialogProps {
  payment: Payment | null;
  student: Student | null;
  groupLabel: string;
  onOpenChange: (open: boolean) => void;
}

/** Printable receipt; print CSS (globals) prints only #receipt-print, black on white. */
export function ReceiptDialog({ payment, student, groupLabel, onOpenChange }: ReceiptDialogProps) {
  const t = useTranslations('dashboard.payments');
  const tc = useTranslations('common');

  return (
    <Dialog open={payment !== null} onOpenChange={onOpenChange}>
      <DialogContent
        closeLabel={tc('close')}
        className="max-w-[min(26rem,calc(100%-2rem))] gap-6 sm:max-w-[26rem]"
      >
        {payment && student ? (
          <>
            <PaymentReceipt
              payment={payment}
              studentName={`${student.firstName} ${student.lastName}`}
              groupLabel={groupLabel}
              title={<DialogTitle className="text-h3">{t('receipt.title')}</DialogTitle>}
            />
            <div className="flex justify-end gap-2 print:hidden">
              <FillButton
                variant="dark"
                size="md"
                onClick={() => window.print()}
                icon={<Printer className="size-4" strokeWidth={1.75} aria-hidden="true" />}
              >
                {t('receipt.print')}
              </FillButton>
            </div>
          </>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
