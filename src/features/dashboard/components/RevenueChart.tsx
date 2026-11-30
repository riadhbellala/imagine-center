'use client';

import { useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';
import {
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  type TooltipContentProps,
} from 'recharts';

import type { AppLocale } from '@/i18n/routing';
import { getDirection } from '@/i18n/routing';
import type { MonthRevenue, Period } from '@/lib/data';
import { formatCompactDA, formatDA, formatPercent } from '@/lib/utils/format';

import { useCssVar } from '../lib/useCssVar';
import { DashCard } from './DashCard';

interface RevenueChartProps {
  revenue: MonthRevenue[];
  period: Period;
  className?: string;
}

const PERIOD_MONTHS: Record<Period, number> = { month: 1, quarter: 3, half: 6 };

interface Row {
  month: string;
  label: string;
  collected: number;
  expected: number;
  inPeriod: boolean;
}

/**
 * Collected (brand bars, ≤24px, 4px rounded top) vs expected (dashed ink target line — a
 * different mark, not a second grey series). Months outside the selected period recede;
 * hovering a bar dims the others (same focus language as FocusGroup).
 */
export function RevenueChart({ revenue, period, className }: RevenueChartProps) {
  const t = useTranslations('dashboard.overview.revenue');
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const reduce = useReducedMotion() ?? false;
  const [active, setActive] = useState<number | null>(null);

  const brand = useCssVar('--color-brand');
  const ink = useCssVar('--color-ink-900');
  const muted = useCssVar('--color-ink-600');
  const line = useCssVar('--color-line');

  const monthFormat = new Intl.DateTimeFormat(locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ', {
    month: 'short',
  });
  const n = PERIOD_MONTHS[period];
  const data: Row[] = revenue.map((month, index) => ({
    ...month,
    label: monthFormat.format(new Date(`${month.month}-15T12:00:00Z`)),
    inPeriod: index >= revenue.length - n,
  }));

  function TooltipCard({ active: shown, payload }: TooltipContentProps<number, string>) {
    const row = shown ? (payload?.[0]?.payload as Row | undefined) : undefined;
    if (!row) return null;
    return (
      <div className="flex min-w-44 flex-col gap-2 rounded-card bg-surface p-3 text-small shadow-float">
        <span className="font-medium text-ink-900 capitalize">{row.label}</span>
        <span className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-ink-600">
            <span className="size-2.5 rounded-[3px] bg-brand" aria-hidden="true" />
            {t('collected')}
          </span>
          <span className="text-ink-900 tabular-nums">{formatDA(row.collected)}</span>
        </span>
        <span className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-ink-600">
            <span className="h-0 w-3 border-t-2 border-dashed border-ink-900" aria-hidden="true" />
            {t('expected')}
          </span>
          <span className="text-ink-900 tabular-nums">{formatDA(row.expected)}</span>
        </span>
        <span className="text-caption text-ink-600 tabular-nums">
          {t('rate', {
            percent: formatPercent(row.expected ? (row.collected / row.expected) * 100 : 0, locale),
          })}
        </span>
      </div>
    );
  }

  return (
    <DashCard
      title={t('title')}
      className={className}
      action={
        <ul className="flex flex-wrap items-center gap-2 text-caption text-ink-600">
          <li className="inline-flex h-7 items-center gap-2 rounded-pill bg-surface-inset px-2.5">
            <span className="size-2.5 rounded-[3px] bg-brand" aria-hidden="true" />
            {t('collected')}
          </li>
          <li className="inline-flex h-7 items-center gap-2 rounded-pill bg-surface-inset px-2.5">
            <span className="h-0 w-3 border-t-2 border-dashed border-ink-900" aria-hidden="true" />
            {t('expected')}
          </li>
        </ul>
      }
    >
      <div className="-mx-2 overflow-x-auto" aria-hidden="true">
        <div className="h-64 min-w-[520px]">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={data}
              margin={{ top: 8, right: 8, bottom: 0, left: 8 }}
              onMouseMove={(state) => {
                const index = state?.activeTooltipIndex;
                setActive(typeof index === 'number' ? index : index != null ? Number(index) : null);
              }}
              onMouseLeave={() => setActive(null)}
            >
              <CartesianGrid vertical={false} stroke={line} />
              <XAxis
                dataKey="label"
                reversed={rtl}
                tickLine={false}
                axisLine={false}
                tick={{ fill: muted, fontSize: 12 }}
                dy={6}
              />
              <YAxis
                orientation={rtl ? 'right' : 'left'}
                tickLine={false}
                axisLine={false}
                width={44}
                tick={{ fill: muted, fontSize: 12 }}
                tickFormatter={(value: number) => formatCompactDA(value, locale)}
              />
              <Tooltip
                cursor={false}
                content={(props) => (
                  <TooltipCard {...(props as TooltipContentProps<number, string>)} />
                )}
              />
              <Bar
                dataKey="collected"
                barSize={24}
                radius={[4, 4, 0, 0]}
                isAnimationActive={!reduce}
                animationDuration={900}
                animationEasing="ease-out"
              >
                {data.map((row, index) => (
                  <Cell
                    key={row.month}
                    fill={brand}
                    fillOpacity={
                      active === null ? (row.inPeriod ? 1 : 0.35) : active === index ? 1 : 0.3
                    }
                    style={{ transition: 'fill-opacity 220ms cubic-bezier(.2,.8,.2,1)' }}
                  />
                ))}
              </Bar>
              <Line
                dataKey="expected"
                type="monotone"
                stroke={ink}
                strokeWidth={2}
                strokeDasharray="5 5"
                dot={{ r: 4, fill: ink, strokeWidth: 0 }}
                activeDot={{ r: 5, fill: ink, strokeWidth: 0 }}
                isAnimationActive={!reduce}
                animationDuration={900}
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      <table className="sr-only">
        <caption>{t('tableCaption')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('title')}</th>
            <th scope="col">{t('collected')}</th>
            <th scope="col">{t('expected')}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.month}>
              <th scope="row">{row.label}</th>
              <td>{formatDA(row.collected)}</td>
              <td>{formatDA(row.expected)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </DashCard>
  );
}
