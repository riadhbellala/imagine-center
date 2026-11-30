'use client';

import { useState } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { FocusGroup } from '@/components/motion/FocusGroup';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { SPRING } from '@/lib/config/motion';
import type { CefrLevel, CourseGroup, GroupAudience, GroupRhythm, Teacher } from '@/lib/types';

import { GroupCard } from './GroupCard';
import { LevelPath } from './LevelPath';
import { ReserveSheet } from './ReserveSheet';

type Level = CefrLevel | 'all';
type Rhythm = GroupRhythm | 'all';
type Audience = GroupAudience | 'all';

const LEVELS: CefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1'];

interface CourseExplorerProps {
  groups: CourseGroup[];
  teachers: Teacher[];
  languageName: string;
}

function pick<T extends string>(value: string | null, allowed: readonly T[], fallback: T): T {
  return value && (allowed as readonly string[]).includes(value) ? (value as T) : fallback;
}

/**
 * Level path + filters (kept in the URL) + the group cards, which reflow with layout animation;
 * "Réserver" opens the reservation sheet.
 */
export function CourseExplorer({ groups, teachers, languageName }: CourseExplorerProps) {
  const t = useTranslations('courses');
  const params = useSearchParams();
  const [level, setLevel] = useState<Level>(() =>
    pick(params.get('niveau'), ['all', ...LEVELS], 'all'),
  );
  const [rhythm, setRhythm] = useState<Rhythm>(() =>
    pick(params.get('rythme'), ['all', 'weekday', 'weekend'], 'all'),
  );
  const [audience, setAudience] = useState<Audience>(() =>
    pick(params.get('public'), ['all', 'adults', 'teens'], 'all'),
  );
  const [target, setTarget] = useState<CourseGroup | 'notify' | null>(null);

  function sync(next: { level?: Level; rhythm?: Rhythm; audience?: Audience }) {
    const values = { level, rhythm, audience, ...next };
    if (next.level !== undefined) setLevel(next.level);
    if (next.rhythm !== undefined) setRhythm(next.rhythm);
    if (next.audience !== undefined) setAudience(next.audience);
    const query = new URLSearchParams(window.location.search);
    const set = (key: string, value: string) =>
      value === 'all' ? query.delete(key) : query.set(key, value);
    set('niveau', values.level);
    set('rythme', values.rhythm);
    set('public', values.audience);
    const search = query.toString();
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${search ? `?${search}` : ''}`,
    );
  }

  const visible = groups.filter(
    (g) =>
      (level === 'all' || g.level === level) &&
      (rhythm === 'all' || g.rhythm === rhythm) &&
      (audience === 'all' || g.audience === audience),
  );

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5">
        <h2 className="text-h3 text-ink-900">{t('path.title')}</h2>
        <LevelPath levels={LEVELS} value={level} onChange={(value) => sync({ level: value })} />
      </div>

      <div id="groupes" className="flex scroll-mt-28 flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-h2 text-ink-900">
            {t('groups.title')}{' '}
            <span className="text-ink-400 tabular-nums">
              {t('groups.count', { count: visible.length })}
            </span>
          </h2>
          <div className="-mx-1 flex max-w-full [scrollbar-width:none] gap-3 overflow-x-auto px-1 pb-1">
            <SegmentedControl<Rhythm>
              label={t('groups.rhythmLabel')}
              value={rhythm}
              onChange={(value) => sync({ rhythm: value })}
              className="shrink-0 bg-surface shadow-soft"
              options={[
                { value: 'all', label: t('groups.rhythm.all') },
                { value: 'weekday', label: t('groups.rhythm.weekday') },
                { value: 'weekend', label: t('groups.rhythm.weekend') },
              ]}
            />
            <SegmentedControl<Audience>
              label={t('groups.audienceLabel')}
              value={audience}
              onChange={(value) => sync({ audience: value })}
              className="shrink-0 bg-surface shadow-soft"
              options={[
                { value: 'all', label: t('groups.audience.all') },
                { value: 'adults', label: t('groups.audience.adults') },
                { value: 'teens', label: t('groups.audience.teens') },
              ]}
            />
          </div>
        </div>

        {visible.length > 0 ? (
          <FocusGroup className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((group, index) => (
                <m.div
                  key={group.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.15 } }}
                  transition={SPRING.smooth}
                >
                  <GroupCard
                    group={group}
                    index={index}
                    teacher={teachers.find((tt) => tt.id === group.teacherId)}
                    onReserve={setTarget}
                  />
                </m.div>
              ))}
            </AnimatePresence>
          </FocusGroup>
        ) : (
          <div className="flex flex-col items-start gap-4 rounded-card bg-surface-inset p-8">
            <p className="text-body-lg text-ink-900">{t('groups.empty')}</p>
            <div className="flex flex-wrap gap-3">
              <FillButton
                size="md"
                variant="outline"
                onClick={() => sync({ level: 'all', rhythm: 'all', audience: 'all' })}
              >
                {t('groups.reset')}
              </FillButton>
              <FillButton size="md" onClick={() => setTarget('notify')}>
                {t('groups.notify')}
              </FillButton>
            </div>
          </div>
        )}
      </div>

      <ReserveSheet
        target={target}
        languageName={languageName}
        onOpenChange={(open) => {
          if (!open) setTarget(null);
        }}
      />
    </div>
  );
}
