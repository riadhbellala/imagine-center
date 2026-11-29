'use client';

import { useLocale } from 'next-intl';
import { Toaster } from 'sonner';

import { getDirection } from '@/i18n/routing';

interface AppToasterProps {
  /** "corner" = bottom inline-end (dashboard); "top" = top-center inside the portal phone. */
  placement?: 'corner' | 'top';
}

/** Sonner toasts in the brand: ink card, r-card, shadow-float, enter from the inline-end edge. */
export function AppToaster({ placement = 'corner' }: AppToasterProps) {
  const rtl = getDirection(useLocale()) === 'rtl';
  return (
    <Toaster
      dir={rtl ? 'rtl' : 'ltr'}
      position={placement === 'top' ? 'top-center' : rtl ? 'bottom-left' : 'bottom-right'}
      offset={placement === 'top' ? 16 : 24}
      mobileOffset={placement === 'top' ? 16 : undefined}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            'flex w-[min(22rem,calc(100vw-2rem))] items-center gap-3 rounded-card bg-ink-900 p-4 text-small text-surface shadow-float',
          title: 'font-medium',
          description: 'text-surface/70',
          actionButton:
            'ms-auto inline-flex h-8 shrink-0 items-center rounded-pill bg-surface px-3 text-caption font-medium text-ink-900 transition-colors hover:bg-sky',
          icon: 'text-sky',
        },
      }}
    />
  );
}
