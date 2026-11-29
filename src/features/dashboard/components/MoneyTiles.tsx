'use client';

import { useLocale, useTranslations } from 'next-intl';

import { CountUp } from '@/components/motion/CountUp';
import { FocusGroup } from '@/components/motion/FocusGroup';
import type { Overview, Period } from '@/lib/data';

import { DeltaPill } from './DeltaPill';
import { KpiTile } from './KpiTile';
import { Sparkline } from './Sparkline';

interface MoneyTilesProps {
  overview: Overview;
  period: Period;
}

/** Money tiles: collected (dark tactile tile, delta, sparkline) and still to collect. */
export function MoneyTiles({ overview, period }: MoneyTilesProps) {
  const t = useTranslations('dashboard.overview.kpis');
  const locale = useLocale();
  const intl = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  const money = overview.periods[period];
  const da = ' DA';

  return (
    <FocusGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
      <KpiTile
        href="/dashboard/payments"
        tone="dark"
        delay={0.2}
        label={t(`collected.${period}`)}
        value={<CountUp key={period} value={money.collected} suffix={da} intlLocale={intl} />}
        foot={
          <DeltaPill
            onDark
            value={money.deltaPercent}
            label={money.deltaPercent === null ? t('noComparison') : t('vsPrevious')}
          />
        }
        extra={
          <Sparkline
            values={overview.revenue.map((month) => month.collected)}
            className="h-9 w-28 text-surface"
          />
        }
      />
      <KpiTile
        href="/dashboard/payments?status=unpaid"
        tone="white"
        delay={0.34}
        label={t('outstanding')}
        value={
          <span className="text-danger-ink">
            <CountUp value={overview.outstanding.amount} suffix={da} intlLocale={intl} />
          </span>
        }
        foot={
          <span className="text-small text-ink-600 tabular-nums">
            {t('outstandingStudents', { count: overview.outstanding.students })}
          </span>
        }
      />
    </FocusGroup>
  );
}
