'use client';

import type { RefObject } from 'react';
import { useTranslations } from 'next-intl';

import type { Announcement } from '@/lib/types';

import { AnnouncementItem } from './AnnouncementItem';
import { PortalSheet } from './PortalSheet';

interface AnnouncementsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  announcements: Announcement[];
  /** Unread state captured when the sheet opened (dots stay visible while reading). */
  unread: ReadonlySet<string>;
  today: string;
  originRef?: RefObject<HTMLElement | null>;
}

export function AnnouncementsSheet({
  open,
  onOpenChange,
  announcements,
  unread,
  today,
  originRef,
}: AnnouncementsSheetProps) {
  const t = useTranslations('portal.announcements');
  return (
    <PortalSheet open={open} onOpenChange={onOpenChange} title={t('title')} originRef={originRef}>
      <ul className="flex flex-col divide-y divide-line">
        {announcements.map((announcement) => (
          <li key={announcement.id}>
            <AnnouncementItem
              announcement={announcement}
              unread={unread.has(announcement.id)}
              today={today}
              full
            />
          </li>
        ))}
      </ul>
    </PortalSheet>
  );
}
