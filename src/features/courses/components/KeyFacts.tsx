import { CalendarClock, Layers, Users, Wallet, Repeat } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { CountUp } from '@/components/motion/CountUp';
import { Reveal } from '@/components/motion/Reveal';
import type { AppLocale } from '@/i18n/routing';
import type { CourseInfo } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { INTL_LOCALE } from '@/lib/utils/format';

interface KeyFactsProps {
  course: CourseInfo;
}

/** The essentials on hairlines: levels, sessions, rhythm, group size, price from. */
export function KeyFacts({ course }: KeyFactsProps) {
  const t = useTranslations('courses.facts');
  const locale = useLocale() as AppLocale;
  const intl = INTL_LOCALE[locale];
  const facts = [
    {
      icon: Layers,
      value: (
        <span dir="ltr">{`${course.levels[0]} → ${course.levels[course.levels.length - 1]}`}</span>
      ),
      label: t('levels'),
    },
    {
      icon: CalendarClock,
      value: <CountUp value={course.sessionsPerLevel} intlLocale={intl} />,
      label: t('sessions'),
    },
    {
      icon: Repeat,
      value: null,
      label: t('rhythm', { count: course.sessionsPerWeek, hours: course.hoursPerSession }),
    },
    {
      icon: Users,
      value: null,
      label: t('group', { min: course.groupSize.min, max: course.groupSize.max }),
    },
    {
      icon: Wallet,
      value: <CountUp value={course.feeFromDA} intlLocale={intl} />,
      label: `${t('fee')} ${t('perMonth')}`,
    },
  ];

  return (
    <Reveal>
      <dl className="grid grid-cols-2 rounded-card bg-surface-inset/60 md:grid-cols-5">
        {facts.map(({ icon: Icon, value, label }, index) => (
          <div
            key={label}
            className={cn(
              'flex flex-col gap-2 p-5 md:p-6',
              index > 0 && 'md:border-s md:border-line',
              index % 2 === 1 && 'max-md:border-s max-md:border-line',
              index >= 2 && 'max-md:border-t max-md:border-line',
            )}
          >
            <Icon className="size-5 text-brand" strokeWidth={1.75} aria-hidden="true" />
            {value ? <dd className="order-2 text-h3 text-ink-900 tabular-nums">{value}</dd> : null}
            <dt
              className={cn(
                'order-3 text-small',
                value ? 'text-ink-600' : 'text-body font-medium text-ink-900',
              )}
            >
              {label}
            </dt>
          </div>
        ))}
      </dl>
    </Reveal>
  );
}
