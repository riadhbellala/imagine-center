'use client';

import { useRef, useState } from 'react';

import { usePortal } from './portal-context';

/**
 * Opening the announcements marks them read, but the sheet keeps showing the dots that were
 * unread when it opened (so the student sees what was new).
 */
export function useAnnouncements() {
  const { data, readAnnouncements, markAnnouncementsRead } = usePortal();
  const [open, setOpen] = useState(false);
  const [snapshot, setSnapshot] = useState<ReadonlySet<string>>(new Set());
  const originRef = useRef<HTMLElement | null>(null);
  const unread = new Set(
    data.announcements.filter((a) => !readAnnouncements.has(a.id)).map((a) => a.id),
  );

  function show(origin: HTMLElement | null) {
    originRef.current = origin;
    setSnapshot(unread);
    setOpen(true);
    markAnnouncementsRead();
  }

  return { open, setOpen, show, unread, snapshot, originRef };
}
