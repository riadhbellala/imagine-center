'use client';

import { useLocale, useTranslations } from 'next-intl';

import type { AppLocale } from '@/i18n/routing';
import type { Announcement } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatRelativeDate } from '@/lib/utils/format';

import { noon } from '../lib/dates';

interface AnnouncementItemProps {
  announcement: Announcement;
  unread: boolean;
  today: string;
  /** Show the body (sheet) or only the title (home preview). */
  full?: boolean;
}

export function AnnouncementItem({
  announcement,
  unread,
  today,
  full = false,
}: AnnouncementItemProps) {
  const t = useTranslations('portal.announcements');
  const locale = useLocale() as AppLocale;

  return (
    <article className="flex items-start gap-3 py-3.5">
      <span
        aria-hidden="true"
        className={cn('mt-2 size-2 shrink-0 rounded-pill', unread ? 'bg-brand' : 'bg-transparent')}
      />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className={cn('text-body', unread ? 'font-medium text-ink-900' : 'text-ink-800')}>
            {t(`items.${announcement.id}.title`)}
          </h3>
          <time dateTime={announcement.date} className="shrink-0 text-caption text-ink-600">
            {formatRelativeDate(announcement.date, locale, noon(today))}
          </time>
        </div>
        {full ? (
          <p className="text-small text-ink-600">{t(`items.${announcement.id}.body`)}</p>
        ) : null}
        {unread ? <span className="sr-only">{t('unread')}</span> : null}
      </div>
    </article>
  );
}
