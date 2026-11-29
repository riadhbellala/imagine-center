import { CountUp } from '@/components/motion/CountUp';
import { Reveal } from '@/components/motion/Reveal';
import type { AppLocale } from '@/i18n/routing';
import { cn } from '@/lib/utils/cn';

interface HeroStatItem {
  id: string;
  value: number | null;
  decimals?: number;
  suffix?: string;
  /** Shown when the stat is not numeric (e.g. "A1 → C1"). */
  fallback: string;
  label: string;
}

interface HeroStatsProps {
  stats: HeroStatItem[];
  locale: AppLocale;
}

/** Numbers as heroes: h1-size tabular values with count-up, separated by hairlines. */
export function HeroStats({ stats, locale }: HeroStatsProps) {
  const intlLocale = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  return (
    <dl className="grid grid-cols-2 xl:grid-cols-4">
      {stats.map((stat, index) => (
        <Reveal
          key={stat.id}
          delay={index * 0.07}
          className={cn(
            'flex flex-col gap-2 border-line py-6 xl:py-2 xl:ps-8',
            index % 2 === 1 && 'border-s ps-6',
            index >= 2 && 'border-t xl:border-t-0',
            index === 2 && 'xl:border-s',
            index === 0 && 'xl:ps-0',
          )}
        >
          <dt className="text-caption text-ink-600">{stat.label}</dt>
          <dd className="text-h1 text-ink-900 tabular-nums">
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
        </Reveal>
      ))}
    </dl>
  );
}
