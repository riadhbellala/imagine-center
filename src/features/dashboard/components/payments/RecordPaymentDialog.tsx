'use client';

import { useId, useState, type RefObject } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import { Dialog } from 'radix-ui';
import { toast } from 'sonner';

import { DURATION, EASE_OUT } from '@/lib/config/motion';
import { formatDA } from '@/lib/utils/format';

import { useDemoStore } from '../../lib/demo-store';
import { RecordPaymentForm } from './RecordPaymentForm';

interface RecordPaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Pre-selected student/month (from a row or the sheet); otherwise a student search shows. */
  studentId: string | null;
  month: string | null;
  /** Element the dialog scales out of (origin-aware). */
  originRef: RefObject<HTMLElement | null>;
}

/** Record a payment: student, month, amount (≤ remaining), method, date → optimistic + undo. */
export function RecordPaymentDialog({
  open,
  onOpenChange,
  studentId,
  month,
  originRef,
}: RecordPaymentDialogProps) {
  const t = useTranslations('dashboard.payments');
  const tl = useTranslations('home.languageNames');
  const locale = useLocale();
  const uid = useId();
  const { state, recordPayment } = useDemoStore();
  const [origin, setOrigin] = useState('50% 50%');

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-50 bg-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.ui }}
              />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <m.div
                ref={(node: HTMLDivElement | null) => {
                  const trigger = originRef.current;
                  if (!node || !trigger) return;
                  const b = trigger.getBoundingClientRect();
                  const left = (window.innerWidth - node.offsetWidth) / 2;
                  const top = (window.innerHeight - node.offsetHeight) / 2;
                  const next = `${Math.round(b.left + b.width / 2 - left)}px ${Math.round(b.top + b.height / 2 - top)}px`;
                  if (next !== origin) setOrigin(next);
                }}
                style={{ transformOrigin: origin }}
                className="fixed start-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[min(30rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto rounded-tile bg-surface p-6 shadow-float outline-none rtl:translate-x-1/2"
                initial={{ opacity: 0, scale: 0.6, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.92, transition: { duration: DURATION.micro } }}
                transition={{ duration: DURATION.ui + 0.08, ease: EASE_OUT }}
              >
                <Dialog.Title className="text-h3">{t('dialog.title')}</Dialog.Title>
                <RecordPaymentForm
                  key={`${studentId}-${month}`}
                  uid={uid}
                  initialStudentId={studentId}
                  initialMonth={month}
                  locale={locale}
                  groupLabel={(groupId) => {
                    const group = state.groups.find((g) => g.id === groupId);
                    return group ? `${tl(group.languageId)} ${group.level}` : '';
                  }}
                  onDone={(input, studentName) => {
                    const undo = recordPayment(input);
                    onOpenChange(false);
                    toast(
                      t('toast.recorded', { amount: formatDA(input.amount), name: studentName }),
                      {
                        action: { label: t('toast.undo'), onClick: undo },
                      },
                    );
                  }}
                  onCancel={() => onOpenChange(false)}
                />
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
