'use client';

import { useState, type ReactNode, type RefObject } from 'react';
import { X } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { Dialog } from 'radix-ui';

import { DURATION, EASE_OUT, SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

import { usePortal } from '../lib/portal-context';

interface PortalSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  /** "full" = full-height reader; "auto" = bottom sheet sized to its content. */
  size?: 'auto' | 'full';
  /** When given, the sheet scales out of this element instead of sliding up. */
  originRef?: RefObject<HTMLElement | null>;
  /** Next to the title (e.g. a "Lecture seule" pill). */
  aside?: ReactNode;
  footer?: ReactNode;
}

/**
 * Sheet that lives inside the phone screen (Radix Dialog portalled into it): focus trap,
 * Escape, overlay click. Slides up, or scales from its trigger when `originRef` is set.
 */
export function PortalSheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  size = 'auto',
  originRef,
  aside,
  footer,
}: PortalSheetProps) {
  const t = useTranslations('portal');
  const { screen } = usePortal();
  const reduce = useReducedMotion();
  const [origin, setOrigin] = useState('50% 100%');

  const fromOrigin = originRef != null;
  const hidden = reduce
    ? { opacity: 0 }
    : fromOrigin
      ? { opacity: 0, scale: 0.6, filter: 'blur(6px)' }
      : { y: '100%' };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && screen ? (
          <Dialog.Portal forceMount container={screen}>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="absolute inset-0 z-40 bg-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.ui }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              {...(description ? {} : { 'aria-describedby': undefined })}
            >
              <m.div
                ref={(node: HTMLDivElement | null) => {
                  const trigger = originRef?.current;
                  if (!node || !trigger || !screen) return;
                  const s = screen.getBoundingClientRect();
                  const b = trigger.getBoundingClientRect();
                  const next = `${Math.round(b.left + b.width / 2 - s.left - node.offsetLeft)}px ${Math.round(b.top + b.height / 2 - s.top - node.offsetTop)}px`;
                  if (next !== origin) setOrigin(next);
                }}
                style={{ transformOrigin: origin }}
                className={cn(
                  'absolute inset-x-2 bottom-2 z-50 flex flex-col overflow-hidden rounded-tile bg-surface shadow-float outline-none md:inset-x-auto md:start-1/2 md:bottom-6 md:-translate-x-1/2 rtl:md:translate-x-1/2',
                  size === 'full'
                    ? 'top-2 md:top-6 md:w-[min(48rem,calc(100%-3rem))]'
                    : 'max-h-[calc(100%-4rem)] md:w-[min(36rem,calc(100%-3rem))]',
                  'pb-[env(safe-area-inset-bottom)]',
                )}
                initial={hidden}
                animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
                exit={{
                  ...hidden,
                  filter: 'blur(0px)',
                  transition: { duration: DURATION.ui, ease: EASE_OUT },
                }}
                transition={
                  reduce ? { duration: DURATION.micro } : fromOrigin ? SPRING.snappy : SPRING.smooth
                }
              >
                <header className="flex shrink-0 items-start gap-3 px-5 pt-5 pb-3">
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <Dialog.Title className="text-h4 text-ink-900">{title}</Dialog.Title>
                    {description ? (
                      <Dialog.Description className="text-small text-ink-600">
                        {description}
                      </Dialog.Description>
                    ) : null}
                  </div>
                  {aside}
                  <Dialog.Close
                    className="-me-1 inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-surface-inset text-ink-900 focus-ring transition-[background-color,scale] duration-ui outline-none hover:bg-ink-200 active:scale-95"
                    aria-label={t('close')}
                  >
                    <X className="size-4" strokeWidth={2} aria-hidden="true" />
                  </Dialog.Close>
                </header>
                <div
                  className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5"
                  data-lenis-prevent
                >
                  {children}
                </div>
                {footer ? (
                  <div className="shrink-0 border-t border-line px-5 py-4">{footer}</div>
                ) : null}
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
