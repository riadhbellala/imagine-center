'use client';

import { useState } from 'react';
import { ClipboardCheck } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { Disclosure } from '@/components/motion/Disclosure';
import { FillButton } from '@/components/motion/FillButton';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import type { AppLocale } from '@/i18n/routing';
import { demoNow } from '@/lib/config/demo';
import type { Overview, Period } from '@/lib/data';
import { formatDate, formatPercent, formatRelativeDate } from '@/lib/utils/format';

import { InsightsStrip } from './InsightsStrip';
import { LiveLead } from './LiveLead';
import { MoneyTiles } from './MoneyTiles';
import { NewStudentDialog } from './NewStudentDialog';
import { NextLevelList } from './NextLevelList';
import { PeriodSwitch } from './PeriodSwitch';
import { RecentPayments } from './RecentPayments';
import { RevenueChart } from './RevenueChart';
import { SectionTitle } from './SectionTitle';
import { SourcesList } from './SourcesList';
import { StudentTiles } from './StudentTiles';
import { WeekSchedule } from './WeekSchedule';

interface OverviewViewProps {
  overview: Overview;
  groups: Array<{ id: string; label: string }>;
}

/**
 * The owner's morning, in order of operations:
 * 1. À traiter — what needs action now (details folded).
 * 2. Aujourd'hui · Élèves — today's classes beside the student picture.
 * 3. Finances — money tiles with the chart, under one period switch.
 * 4. Activité récente — folded.
 */
export function OverviewView({ overview, groups }: OverviewViewProps) {
  const t = useTranslations('dashboard.overview');
  const ts = useTranslations('dashboard.overview.sources');
  const locale = useLocale() as AppLocale;
  const [period, setPeriod] = useState<Period>('month');
  const [nextOpen, setNextOpen] = useState(false);
  const top = overview.sources[0];
  const lastPayment = overview.recentPayments[0];

  function showNextLevel() {
    setNextOpen(true);
    window.setTimeout(() => {
      document
        .getElementById('niveau-suivant')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-5 pt-2 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex flex-col gap-2">
          <RevealHeading size="h2" muted={t('greetingMuted')} strong={t('greetingStrong')} />
          <Reveal delay={0.3} blur={4}>
            <p className="text-small text-ink-600 capitalize">
              {formatDate(overview.today, locale, 'long')}
            </p>
          </Reveal>
        </div>
        <Reveal delay={0.35}>
          <NewStudentDialog groups={groups} />
        </Reveal>
      </div>

      <LiveLead />

      {/* 1 — À traiter */}
      <section aria-labelledby="todo-title" className="flex flex-col gap-4">
        <SectionTitle id="todo-title" title={t('sections.todo')} />
        <InsightsStrip insights={overview.insights} onShowNextLevel={showNextLevel} />
        <Disclosure
          id="niveau-suivant"
          title={t('nextLevel.title')}
          summary={t('disclosure.nextLevelSummary', { count: overview.nextLevel.length })}
          open={nextOpen}
          onOpenChange={setNextOpen}
        >
          <NextLevelList students={overview.nextLevel} bare />
        </Disclosure>
      </section>

      {/* 2 — Aujourd'hui · Élèves */}
      <div className="grid gap-4 xl:grid-cols-12">
        <section aria-labelledby="today-title" className="flex flex-col gap-4 xl:col-span-7">
          <SectionTitle
            id="today-title"
            title={t('sections.today')}
            action={
              <FillButton
                href="/dashboard/attendance?rollcall=1"
                variant="outline"
                size="md"
                icon={<ClipboardCheck className="size-4" strokeWidth={1.75} aria-hidden="true" />}
              >
                {t('todayCta')}
              </FillButton>
            }
          />
          <Reveal className="h-full">
            <WeekSchedule days={overview.schedule} today={overview.today} className="h-full" />
          </Reveal>
        </section>
        <section aria-labelledby="students-title" className="flex flex-col gap-4 xl:col-span-5">
          <SectionTitle id="students-title" title={t('sections.students')} />
          <StudentTiles overview={overview} />
          <Disclosure
            title={ts('title')}
            summary={
              top
                ? t('disclosure.sourcesSummary', {
                    source: ts(`names.${top.source}`),
                    percent: formatPercent(top.percent, locale),
                  })
                : undefined
            }
          >
            <SourcesList sources={overview.sources} bare />
          </Disclosure>
        </section>
      </div>

      {/* 3 — Finances */}
      <section aria-labelledby="finances-title" className="flex flex-col gap-4">
        <SectionTitle
          id="finances-title"
          title={t('sections.finances')}
          action={<PeriodSwitch value={period} onChange={setPeriod} />}
        />
        <div className="grid gap-4 xl:grid-cols-12">
          <div className="xl:col-span-4">
            <MoneyTiles overview={overview} period={period} />
          </div>
          <Reveal delay={0.1} className="xl:col-span-8">
            <RevenueChart revenue={overview.revenue} period={period} className="h-full" />
          </Reveal>
        </div>
      </section>

      {/* 4 — Activité récente (folded) */}
      <section aria-labelledby="activity-title" className="flex flex-col gap-4">
        <SectionTitle id="activity-title" title={t('sections.activity')} />
        <Disclosure
          title={t('recent.title')}
          summary={
            lastPayment
              ? t('disclosure.recentSummary', {
                  when: formatRelativeDate(lastPayment.paidAt, locale, demoNow()),
                })
              : undefined
          }
        >
          <RecentPayments payments={overview.recentPayments} bare />
        </Disclosure>
      </section>
    </div>
  );
}
