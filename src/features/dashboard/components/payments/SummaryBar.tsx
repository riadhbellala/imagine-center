'use client';

import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import { CountUp } from '@/components/motion/CountUp';
import type { AppLocale } from '@/i18n/routing';
import { getDirection } from '@/i18n/routing';
import { SPRING } from '@/lib/config/motion';
import { formatPercent } from '@/lib/utils/format';

interface SummaryBarProps {
  expected: number;
  collected: number;
  remaining: number;
}

/** Attendu · Encaissé (+ progress) · Reste — one card, hairline separators, live values. */
export function SummaryBar({ expected, collected, remaining }: SummaryBarProps) {
  const t = useTranslations('dashboard.payments.summary');
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const intl = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  const ratio = expected ? collected / expected : 0;
  const da = ' DA';

  return (
    <dl className="grid rounded-card bg-surface shadow-soft sm:grid-cols-3">
      <div className="flex flex-col gap-1 p-5 md:p-6">
        <dt className="text-small text-ink-600">{t('expected')}</dt>
        <dd className="text-h3 tabular-nums">
          <CountUp value={expected} suffix={da} intlLocale={intl} />
        </dd>
      </div>
      <div className="flex flex-col gap-2 border-line p-5 max-sm:border-t sm:border-s md:p-6">
        <dt className="text-small text-ink-600">{t('collected')}</dt>
        <dd className="flex flex-col gap-2">
          <span className="text-h3 tabular-nums">
            <CountUp value={collected} suffix={da} intlLocale={intl} />
          </span>
          <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-pill bg-surface-inset">
            <m.span
              className="block h-full rounded-pill bg-brand"
              style={{ transformOrigin: rtl ? 'right' : 'left' }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: ratio }}
              transition={SPRING.smooth}
            />
          </span>
          <span className="text-caption text-ink-600 tabular-nums">
            {t('rate', { percent: formatPercent(ratio * 100, locale) })}
          </span>
        </dd>
      </div>
      <div className="flex flex-col gap-1 border-line p-5 max-sm:border-t sm:border-s md:p-6">
        <dt className="text-small text-ink-600">{t('remaining')}</dt>
        <dd className="text-h3 text-danger-ink tabular-nums">
          <CountUp value={remaining} suffix={da} intlLocale={intl} />
        </dd>
      </div>
    </dl>
  );
}
