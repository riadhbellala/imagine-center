'use client';

import { useTranslations } from 'next-intl';

import type { Announcement } from '@/lib/types';

import { AnnouncementItem } from './AnnouncementItem';

interface AnnouncementsPreviewProps {
  announcements: Announcement[];
  unread: ReadonlySet<string>;
  today: string;
  onSeeAll: (origin: HTMLElement) => void;
}

/** Two latest announcements with unread dots + "Tout voir". */
export function AnnouncementsPreview({
  announcements,
  unread,
  today,
  onSeeAll,
}: AnnouncementsPreviewProps) {
  const t = useTranslations('portal');
  return (
    <section className="flex flex-col rounded-card bg-surface px-4 pt-3 pb-1 shadow-soft">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-small text-ink-600">{t('home.announcements')}</h2>
        <button
          type="button"
          onClick={(event) => onSeeAll(event.currentTarget)}
          className="-me-2 inline-flex h-11 items-center rounded-pill px-3 text-small font-medium text-brand focus-ring transition-colors duration-ui outline-none hover:bg-brand-50"
        >
          {t('seeAll')}
        </button>
      </div>
      <ul className="flex flex-col divide-y divide-line">
        {announcements.slice(0, 2).map((announcement) => (
          <li key={announcement.id}>
            <AnnouncementItem
              announcement={announcement}
              unread={unread.has(announcement.id)}
              today={today}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
