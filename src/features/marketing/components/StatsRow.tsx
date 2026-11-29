import { CountUp } from '@/components/motion/CountUp';
import { cn } from '@/lib/utils/cn';

interface BandStat {
  id: string;
  value: number | null;
  decimals?: number;
  suffix?: string;
  fallback: string;
  label: string;
}

interface StatsRowProps {
  stats: BandStat[];
  intlLocale: string;
  /** "ink" on white sheets, "white" on blue. */
  tone?: 'ink' | 'white';
}

/** Quiet stats row with hairline separators (true values only). */
export function StatsRow({ stats, intlLocale, tone = 'ink' }: StatsRowProps) {
  const white = tone === 'white';
  return (
    <dl className="flex items-start sm:items-center">
      {stats.map((stat, index) => (
        <div
          key={stat.id}
          className={cn(
            'flex min-w-0 flex-1 flex-col gap-0.5 px-2.5 sm:flex-none sm:px-5',
            index > 0 && (white ? 'border-s border-surface/20' : 'border-s border-line'),
            index === 0 && 'ps-0 sm:ps-0',
          )}
        >
          <dd
            className={cn(
              'order-first text-h4 font-medium tabular-nums',
              white ? 'text-surface' : 'text-ink-900',
            )}
          >
            {stat.value === null ? (
              <span dir="ltr">{stat.fallback}</span>
            ) : (
              <CountUp
                value={stat.value}
                decimals={stat.decimals}
                suffix={stat.suffix}
                intlLocale={intlLocale}
              />
            )}
          </dd>
          <dt className={cn('text-caption', white ? 'text-surface/60' : 'text-ink-600')}>
            {stat.label}
          </dt>
        </div>
      ))}
    </dl>
  );
}
