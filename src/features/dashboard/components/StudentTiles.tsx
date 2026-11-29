'use client';

import { useLocale, useTranslations } from 'next-intl';

import { CountUp } from '@/components/motion/CountUp';
import { FocusGroup } from '@/components/motion/FocusGroup';
import type { Overview } from '@/lib/data';

import { KpiTile } from './KpiTile';

interface StudentTilesProps {
  overview: Overview;
}

/** Student tiles: active students and those at risk of dropping out. */
export function StudentTiles({ overview }: StudentTilesProps) {
  const t = useTranslations('dashboard.overview.kpis');
  const locale = useLocale();
  const intl = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';

  return (
    <FocusGroup className="grid gap-4 sm:grid-cols-2">
      <KpiTile
        href="/dashboard/attendance"
        tone="white"
        delay={0.27}
        label={t('active')}
        value={<CountUp value={overview.active.count} intlLocale={intl} />}
        foot={
          <span className="inline-flex h-6 items-center rounded-pill bg-success-tint px-2 text-caption text-success-ink tabular-nums">
            {t('newThisMonth', { count: overview.active.newThisMonth })}
          </span>
        }
      />
      <KpiTile
        href="/dashboard/attendance"
        tone="sky"
        delay={0.41}
        label={t('atRisk')}
        value={
          <span className="text-warning-ink">
            <CountUp value={overview.atRisk.length} intlLocale={intl} />
          </span>
        }
        foot={<span className="text-small text-ink-600">{t('atRiskSub')}</span>}
      />
    </FocusGroup>
  );
}
