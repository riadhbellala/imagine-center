'use client';

import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ClipboardCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { FillButton } from '@/components/motion/FillButton';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { usePathname, useRouter } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { DEMO_TODAY } from '@/lib/config/demo';
import type { AttendanceStatus, Weekday } from '@/lib/types';

import {
  NEXT_STATUS,
  atRisk,
  groupSessions,
  nextSession,
  rate,
  recordIndex,
  todaySlot,
  type RiskEntry,
} from '../../lib/attendance';
import { useDemoStore } from '../../lib/demo-store';
import { whatsappLink } from '../../lib/payments';
import { AtRiskCard } from './AtRiskCard';
import { AttendanceGrid } from './AttendanceGrid';
import { GroupPills } from './GroupPills';
import { GroupSummary } from './GroupSummary';
import { RollCallSheet } from './RollCallSheet';

const SHORT_DAY: Record<Weekday, string> = {
  sat: 'sat',
  sun: 'sun',
  mon: 'mon',
  tue: 'tue',
  wed: 'wed',
  thu: 'thu',
};
const DAY_INDEX: Record<Weekday, number> = { sun: 0, mon: 1, tue: 2, wed: 3, thu: 4, sat: 6 };

/** Attendance: who to contact first, then the group's numbers, then the sheet; roll call on top. */
export function AttendanceView() {
  const t = useTranslations('dashboard.attendance');
  const tl = useTranslations('home.languageNames');
  const locale = useLocale() as AppLocale;
  const intl = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const { state, setAttendance, saveRollCall, markContacted } = useDemoStore();
  const [scope, setScope] = useState<'group' | 'all'>('group');
  const [freshSession, setFreshSession] = useState<string | null>(null);

  const index = useMemo(() => recordIndex(state.records), [state.records]);
  const risks = useMemo(
    () => atRisk(state.students, state.sessions, index),
    [state.students, state.sessions, index],
  );
  const riskByGroup = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of risks)
      counts.set(entry.student.groupId, (counts.get(entry.student.groupId) ?? 0) + 1);
    return counts;
  }, [risks]);

  const defaultGroup =
    [...state.groups].sort((a, b) => (riskByGroup.get(b.id) ?? 0) - (riskByGroup.get(a.id) ?? 0))[0]
      ?.id ??
    state.groups[0]?.id ??
    '';
  const groupId =
    params.get('group') && state.groups.some((g) => g.id === params.get('group'))
      ? params.get('group')!
      : defaultGroup;
  const group = state.groups.find((g) => g.id === groupId)!;
  const slot = group ? todaySlot(group) : null;
  const rollOpen = params.get('rollcall') === '1' && slot !== null;

  function setParams(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(changes)) {
      if (value === null) next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const groupLabel = (id: string) => {
    const g = state.groups.find((item) => item.id === id);
    return g ? `${tl(g.languageId)} ${g.level}` : '';
  };
  const dayFormat = new Intl.DateTimeFormat(intl, { weekday: 'short' });
  const dayName = (day: Weekday) => {
    const date = new Date(Date.UTC(2026, 10, 1 + ((DAY_INDEX[day] - 0 + 7) % 7)));
    return SHORT_DAY[day] && dayFormat.format(date);
  };

  if (!group) return null;

  const members = state.students.filter((s) => s.groupId === group.id && s.status === 'active');
  const sessions = groupSessions(state.sessions, group.id);
  const last8 = sessions.slice(-8);
  const groupStatuses = last8.flatMap((session) =>
    members.flatMap((s) => {
      const r = index.get(`${session.id}|${s.id}`);
      return r ? [r.status] : [];
    }),
  );
  const teacher = state.teachers.find((teacherItem) => teacherItem.id === group.teacherId)!;
  const next = nextSession(group);
  const entries = (
    scope === 'group' ? risks.filter((r) => r.student.groupId === group.id) : risks
  ).map((entry) => ({
    ...entry,
    groupLabel: groupLabel(entry.student.groupId),
    whatsapp: whatsappLink(
      entry.student.phone,
      t('atRisk.message', {
        name: entry.student.firstName,
        group: groupLabel(entry.student.groupId),
      }),
    ),
  }));

  function contact(entry: RiskEntry) {
    const undo = markContacted(entry.student.id);
    toast(t('atRisk.toast', { name: `${entry.student.firstName} ${entry.student.lastName}` }), {
      action: { label: t('atRisk.undo'), onClick: undo },
    });
  }

  function cycle(sessionId: string, studentId: string, current: AttendanceStatus | null) {
    setAttendance({ sessionId, studentId, status: current ? NEXT_STATUS[current] : 'present' });
  }

  function submitRollCall(list: Array<{ studentId: string; status: AttendanceStatus }>) {
    if (!slot) return;
    const session = {
      id: `as-${group.id}-${DEMO_TODAY}`,
      groupId: group.id,
      date: DEMO_TODAY,
      start: slot.start,
      end: slot.end,
    };
    const undo = saveRollCall(session, list);
    setFreshSession(session.id);
    setParams({ rollcall: null });
    const count = (status: AttendanceStatus) =>
      list.filter((entry) => entry.status === status).length;
    toast(
      t('roll.toast', { present: count('present'), absent: count('absent'), late: count('late') }),
      {
        action: { label: t('roll.undo'), onClick: undo },
      },
    );
  }

  const alreadyCalled = sessions.some((s) => s.date === DEMO_TODAY);

  return (
    <div className="flex flex-col gap-4 pb-16">
      <div className="flex flex-col gap-5 pt-2 xl:flex-row xl:items-end xl:justify-between">
        <RevealHeading size="h2" muted={t('titleMuted')} strong={t('titleStrong')} />
        <Reveal delay={0.3}>
          {slot && !alreadyCalled ? (
            <FillButton
              size="md"
              onClick={() => setParams({ rollcall: '1' })}
              icon={<ClipboardCheck className="size-4" strokeWidth={1.75} aria-hidden="true" />}
            >
              {t('rollCall')}
            </FillButton>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <span tabIndex={0} className="inline-flex rounded-pill">
                  <FillButton
                    size="md"
                    disabled
                    icon={
                      <ClipboardCheck className="size-4" strokeWidth={1.75} aria-hidden="true" />
                    }
                  >
                    {t('rollCall')}
                  </FillButton>
                </span>
              </TooltipTrigger>
              <TooltipContent>{t('noSessionToday')}</TooltipContent>
            </Tooltip>
          )}
        </Reveal>
      </div>

      <Reveal delay={0.1}>
        <GroupPills
          value={group.id}
          onChange={(id) => setParams({ group: id })}
          groups={state.groups.map((g) => ({
            id: g.id,
            label: groupLabel(g.id),
            meta: `${g.slots.map((s) => dayName(s.day)).join('/')} ${g.slots[0]?.start.slice(0, 2)}h`,
            risk: riskByGroup.get(g.id) ?? 0,
          }))}
        />
      </Reveal>

      <Reveal delay={0.16}>
        <AtRiskCard
          entries={entries}
          scope={scope}
          onScope={setScope}
          contacted={state.contacted}
          onContact={contact}
        />
      </Reveal>

      <Reveal delay={0.22}>
        <GroupSummary
          rate={rate(groupStatuses)}
          sessionsDone={group.sessionsDone}
          totalSessions={group.totalSessions}
          teacher={teacher}
          next={
            next
              ? {
                  label: new Intl.DateTimeFormat(intl, { weekday: 'long' }).format(
                    new Date(`${next.date}T12:00:00Z`),
                  ),
                  time: next.slot.start,
                  room: group.room,
                }
              : null
          }
        />
      </Reveal>

      <Reveal delay={0.28}>
        <AttendanceGrid
          students={members}
          sessions={last8}
          index={index}
          riskIds={new Set(risks.map((r) => r.student.id))}
          freshSessionId={freshSession}
          onCycle={(session, student, current) => cycle(session.id, student.id, current)}
        />
      </Reveal>

      <RollCallSheet
        open={rollOpen}
        onOpenChange={(open) => setParams({ rollcall: open ? '1' : null })}
        groupLabel={groupLabel(group.id)}
        date={DEMO_TODAY}
        time={slot ? `${slot.start}–${slot.end}` : ''}
        students={members}
        onSubmit={submitRollCall}
      />
    </div>
  );
}
