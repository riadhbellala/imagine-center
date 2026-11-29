'use client';

import { Bell } from 'lucide-react';
import { useTranslations } from 'next-intl';

interface NotificationButtonProps {
  unread: number;
  onOpen: (origin: HTMLElement) => void;
}

/** Round white button with an unread dot; the announcements sheet scales out of it. */
export function NotificationButton({ unread, onOpen }: NotificationButtonProps) {
  const t = useTranslations('portal.home');
  return (
    <button
      type="button"
      onClick={(event) => onOpen(event.currentTarget)}
      aria-label={t('notifications', { count: unread })}
      className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-surface text-ink-900 shadow-soft focus-ring transition-[scale,box-shadow] duration-ui outline-none hover:shadow-float active:scale-95"
    >
      <Bell className="size-5" strokeWidth={1.75} aria-hidden="true" />
      {unread > 0 ? (
        <span
          aria-hidden="true"
          className="absolute end-2.5 top-2.5 size-2.5 rounded-pill bg-brand ring-2 ring-surface"
        />
      ) : null}
    </button>
  );
}
