'use client';

import { useLocale, useTranslations } from 'next-intl';

import { LevelRing } from '@/features/placement-test/components/LevelRing';
import { INTL_LOCALE } from '@/lib/utils/format';
import type { AppLocale } from '@/i18n/routing';
import type { CefrLevel } from '@/lib/types';

const NEXT: Record<CefrLevel, CefrLevel> = {
  A1: 'A2',
  A2: 'B1',
  B1: 'B2',
  B2: 'C1',
  C1: 'C2',
  C2: 'C2',
};

interface LevelCardProps {
  level: CefrLevel;
  done: number;
  total: number;
}

/** Sky card: the placement test's LevelRing, drawn to the share of sessions done. */
export function LevelCard({ level, done, total }: LevelCardProps) {
  const t = useTranslations('portal.home.level');
  const locale = useLocale() as AppLocale;

  return (
    <section className="flex h-full flex-col items-center gap-3 rounded-card bg-sky p-4 text-center">
      <h2 className="self-start text-small text-ink-800">{t('title')}</h2>
      <LevelRing
        level={level}
        scorePercent={Math.round((done / total) * 100)}
        intlLocale={INTL_LOCALE[locale]}
        instant={false}
        variant="compact"
      />
      <div className="flex flex-col">
        <span className="text-small font-medium text-ink-900 tabular-nums">
          {t('progress', { done, total })}
        </span>
        <span className="text-caption text-brand">{t('next', { level: NEXT[level] })}</span>
      </div>
    </section>
  );
}
