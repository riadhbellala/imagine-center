'use client';

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'next/navigation';

import { useRouter } from '@/i18n/navigation';
import type { PortalHref } from '@/lib/config/site';
import type {
  AbroadDocument,
  AbroadDocumentStatus,
  Announcement,
  Group,
  ISODate,
  LibraryItem,
  Payment,
  PersonaKey,
  PortalMessage,
  Student,
  StudentSession,
  StudyAbroadFile,
  Teacher,
} from '@/lib/types';

/** Everything the portal shows, fetched once by the layout (server) for both personas. */
export interface PortalData {
  today: ISODate;
  /** Fixed demo clock, "HH:MM". */
  time: string;
  languages: {
    student: Student;
    group: Group;
    teacher: Teacher;
    classmates: number;
    thisWeek: StudentSession[];
    nextWeek: StudentSession[];
    payments: Payment[];
    attendance: { rate: number; recent: StudentSession[] };
    library: LibraryItem[];
  };
  announcements: Announcement[];
  abroad: StudyAbroadFile;
  /** Study-abroad branch WhatsApp number (E.164). */
  abroadPhone: string;
}

export interface LiveMessage extends PortalMessage {
  state?: 'sent' | 'read';
}

interface PortalContextValue {
  data: PortalData;
  persona: PersonaKey;
  setPersona: (persona: PersonaKey) => void;
  /** Builds a portal href that keeps the current persona. */
  href: (path: PortalHref) => string;
  /** The phone screen element: sheets portal into it so they stay inside the frame. */
  screen: HTMLElement | null;
  setScreen: (node: HTMLElement | null) => void;
  readAnnouncements: ReadonlySet<string>;
  markAnnouncementsRead: () => void;
  documents: AbroadDocument[];
  /** Returns an undo function. */
  setDocumentStatus: (id: AbroadDocument['id'], status: AbroadDocumentStatus) => () => void;
  messages: LiveMessage[];
  sendMessage: (text: string) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function withPersona(path: PortalHref, persona: PersonaKey): string {
  return persona === 'abroad' ? `${path}?persona=abroad` : path;
}

interface PortalProviderProps {
  data: PortalData;
  children: ReactNode;
}

/**
 * Portal state: persona from the URL (?persona=languages|abroad) plus the demo's local
 * mutations (announcements read, uploads, sent messages) so they survive tab switches.
 * TODO: replace the mutations with Supabase (storage + realtime messages).
 */
export function PortalProvider({ data, children }: PortalProviderProps) {
  const params = useSearchParams();
  const router = useRouter();
  const persona: PersonaKey = params.get('persona') === 'abroad' ? 'abroad' : 'languages';
  const [screen, setScreen] = useState<HTMLElement | null>(null);
  const [readAnnouncements, setRead] = useState<ReadonlySet<string>>(
    () => new Set(data.announcements.filter((a) => a.read).map((a) => a.id)),
  );
  const [documents, setDocuments] = useState(data.abroad.documents);
  const [messages, setMessages] = useState<LiveMessage[]>(data.abroad.messages);

  const setPersona = useCallback(
    (next: PersonaKey) => router.push(withPersona('/portal', next), { scroll: false }),
    [router],
  );

  const href = useCallback((path: PortalHref) => withPersona(path, persona), [persona]);

  const markAnnouncementsRead = useCallback(
    () => setRead(new Set(data.announcements.map((a) => a.id))),
    [data.announcements],
  );

  const setDocumentStatus = useCallback(
    (id: AbroadDocument['id'], status: AbroadDocumentStatus) => {
      let previous: AbroadDocumentStatus | undefined;
      setDocuments((docs) =>
        docs.map((doc) => {
          if (doc.id !== id) return doc;
          previous = doc.status;
          return { ...doc, status };
        }),
      );
      return () => {
        if (!previous) return;
        const restore = previous;
        setDocuments((docs) =>
          docs.map((doc) => (doc.id === id ? { ...doc, status: restore } : doc)),
        );
      };
    },
    [],
  );

  const sendMessage = useCallback((text: string) => {
    const id = `local-${Date.now()}`;
    setMessages((list) => [
      ...list,
      { id, from: 'student', at: new Date().toISOString(), text, state: 'sent' },
    ]);
    // Demo: the advisor "reads" it a second later.
    window.setTimeout(() => {
      setMessages((list) => list.map((m) => (m.id === id ? { ...m, state: 'read' } : m)));
    }, 1000);
  }, []);

  const value = useMemo<PortalContextValue>(
    () => ({
      data,
      persona,
      setPersona,
      href,
      screen,
      setScreen,
      readAnnouncements,
      markAnnouncementsRead,
      documents,
      setDocumentStatus,
      messages,
      sendMessage,
    }),
    [
      data,
      persona,
      setPersona,
      href,
      screen,
      readAnnouncements,
      markAnnouncementsRead,
      documents,
      setDocumentStatus,
      messages,
      sendMessage,
    ],
  );

  return <PortalContext.Provider value={value}>{children}</PortalContext.Provider>;
}

export function usePortal(): PortalContextValue {
  const value = useContext(PortalContext);
  if (!value) throw new Error('usePortal must be used inside <PortalProvider>');
  return value;
}
