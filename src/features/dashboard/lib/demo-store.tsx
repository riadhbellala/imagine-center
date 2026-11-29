'use client';

import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from 'react';

import type {
  AttendanceRecord,
  AttendanceSession,
  AttendanceStatus,
  Group,
  Payment,
  PaymentMethod,
  PaymentStatus,
  Student,
  Teacher,
} from '@/lib/types';

/**
 * Client-side demo store, seeded from the server data. Mutations update every component
 * instantly until reload; each returns an undo function (used by the toasts).
 */
export interface DemoData {
  students: Student[];
  groups: Group[];
  teachers: Teacher[];
  payments: Payment[];
  sessions: AttendanceSession[];
  records: AttendanceRecord[];
}

interface DemoState extends DemoData {
  contacted: string[];
  /** Last mutated row, for the highlight flash. */
  flash: { id: string; at: number } | null;
}

type Action =
  | { type: 'putPayment'; payment: Payment }
  | { type: 'putRecord'; record: AttendanceRecord }
  | { type: 'removeRecord'; id: string }
  | { type: 'addSession'; session: AttendanceSession; records: AttendanceRecord[] }
  | { type: 'removeSession'; sessionId: string }
  | { type: 'setContacted'; studentId: string; contacted: boolean };

function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case 'putPayment':
      return {
        ...state,
        payments: state.payments.map((p) => (p.id === action.payment.id ? action.payment : p)),
        flash: { id: action.payment.id, at: Date.now() },
      };
    case 'putRecord': {
      const exists = state.records.some((r) => r.id === action.record.id);
      return {
        ...state,
        records: exists
          ? state.records.map((r) => (r.id === action.record.id ? action.record : r))
          : [...state.records, action.record],
      };
    }
    case 'removeRecord':
      return { ...state, records: state.records.filter((r) => r.id !== action.id) };
    case 'addSession':
      return {
        ...state,
        sessions: [...state.sessions, action.session],
        records: [...state.records, ...action.records],
        flash: { id: action.session.id, at: Date.now() },
      };
    case 'removeSession':
      return {
        ...state,
        sessions: state.sessions.filter((s) => s.id !== action.sessionId),
        records: state.records.filter((r) => r.sessionId !== action.sessionId),
      };
    case 'setContacted':
      return {
        ...state,
        contacted: action.contacted
          ? [...new Set([...state.contacted, action.studentId])]
          : state.contacted.filter((id) => id !== action.studentId),
      };
    default:
      return state;
  }
}

export function paymentStatus(paid: number, due: number): PaymentStatus {
  if (paid >= due) return 'paid';
  return paid > 0 ? 'partial' : 'unpaid';
}

interface DemoStore {
  state: DemoState;
  /** TODO: replace with Supabase mutation (payments.update). */
  recordPayment: (input: {
    paymentId: string;
    amount: number;
    method: PaymentMethod;
    date: string;
  }) => () => void;
  /** TODO: replace with Supabase mutation (attendance_records.upsert). */
  setAttendance: (input: {
    sessionId: string;
    studentId: string;
    status: AttendanceStatus;
  }) => () => void;
  /** TODO: replace with Supabase mutation (attendance_sessions.insert + records). */
  saveRollCall: (
    session: AttendanceSession,
    entries: Array<{ studentId: string; status: AttendanceStatus }>,
  ) => () => void;
  /** TODO: replace with Supabase mutation (students.contacted_at). */
  markContacted: (studentId: string) => () => void;
}

const DemoStoreContext = createContext<DemoStore | null>(null);

export function DemoStoreProvider({
  initial,
  children,
}: {
  initial: DemoData;
  children: ReactNode;
}) {
  const [state, dispatch] = useReducer(reducer, { ...initial, contacted: [], flash: null });

  const recordPayment = useCallback<DemoStore['recordPayment']>(
    ({ paymentId, amount, method, date }) => {
      const before = state.payments.find((p) => p.id === paymentId);
      if (!before) return () => {};
      const paid = Math.min(before.amountDueDA, before.amountPaidDA + amount);
      dispatch({
        type: 'putPayment',
        payment: {
          ...before,
          amountPaidDA: paid,
          method,
          paidAt: date,
          status: paymentStatus(paid, before.amountDueDA),
        },
      });
      return () => dispatch({ type: 'putPayment', payment: before });
    },
    [state.payments],
  );

  const setAttendance = useCallback<DemoStore['setAttendance']>(
    ({ sessionId, studentId, status }) => {
      const id = `ar-${sessionId}-${studentId}`;
      const before = state.records.find(
        (r) => r.sessionId === sessionId && r.studentId === studentId,
      );
      dispatch({
        type: 'putRecord',
        record: { id: before?.id ?? id, sessionId, studentId, status },
      });
      return () =>
        before
          ? dispatch({ type: 'putRecord', record: before })
          : dispatch({ type: 'removeRecord', id });
    },
    [state.records],
  );

  const saveRollCall = useCallback<DemoStore['saveRollCall']>((session, entries) => {
    dispatch({
      type: 'addSession',
      session,
      records: entries.map((entry) => ({
        id: `ar-${session.id}-${entry.studentId}`,
        sessionId: session.id,
        studentId: entry.studentId,
        status: entry.status,
      })),
    });
    return () => dispatch({ type: 'removeSession', sessionId: session.id });
  }, []);

  const markContacted = useCallback<DemoStore['markContacted']>((studentId) => {
    dispatch({ type: 'setContacted', studentId, contacted: true });
    return () => dispatch({ type: 'setContacted', studentId, contacted: false });
  }, []);

  const value = useMemo(
    () => ({ state, recordPayment, setAttendance, saveRollCall, markContacted }),
    [state, recordPayment, setAttendance, saveRollCall, markContacted],
  );

  return <DemoStoreContext.Provider value={value}>{children}</DemoStoreContext.Provider>;
}

export function useDemoStore(): DemoStore {
  const store = useContext(DemoStoreContext);
  if (!store) throw new Error('useDemoStore must be used inside <DemoStoreProvider>');
  return store;
}
