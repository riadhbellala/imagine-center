'use client';

import { useState, type RefObject } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';
import { Dialog } from 'radix-ui';

import { FillButton } from '@/components/motion/FillButton';
import { DURATION, EASE_OUT } from '@/lib/config/motion';

interface QuitDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  /** The "Quitter" button — the dialog scales out of it (origin-aware). */
  originRef: RefObject<HTMLElement | null>;
}

/** Confirmation before leaving a test in progress. */
export function QuitDialog({ open, onOpenChange, onConfirm, originRef }: QuitDialogProps) {
  const t = useTranslations('placementTest.quit');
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
            <Dialog.Content asChild forceMount>
              <m.div
                ref={(node: HTMLDivElement | null) => {
                  const button = originRef.current;
                  if (!node || !button) return;
                  // Untransformed geometry (offset sizes ignore the running scale): stable origin.
                  const b = button.getBoundingClientRect();
                  const left = (window.innerWidth - node.offsetWidth) / 2;
                  const top = (window.innerHeight - node.offsetHeight) / 2;
                  const next = `${Math.round(b.left + b.width / 2 - left)}px ${Math.round(b.top + b.height / 2 - top)}px`;
                  if (next !== origin) setOrigin(next);
                }}
                style={{ transformOrigin: origin }}
                className="fixed start-1/2 top-1/2 z-50 flex w-[min(26rem,calc(100%-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col gap-6 rounded-tile bg-surface p-6 shadow-float outline-none rtl:translate-x-1/2"
                initial={{ opacity: 0, scale: 0.6, filter: 'blur(6px)' }}
                animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: DURATION.micro } }}
                transition={{ duration: DURATION.ui + 0.08, ease: EASE_OUT }}
              >
                <div className="flex flex-col gap-2">
                  <Dialog.Title className="text-h3">{t('title')}</Dialog.Title>
                  <Dialog.Description className="text-body text-ink-600">
                    {t('text')}
                  </Dialog.Description>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <Dialog.Close asChild>
                    <FillButton variant="ghost">{t('cancel')}</FillButton>
                  </Dialog.Close>
                  <FillButton variant="dark" onClick={onConfirm}>
                    {t('confirm')}
                  </FillButton>
                </div>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
