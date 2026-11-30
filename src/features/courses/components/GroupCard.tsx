'use client';

import { Clock, MapPin } from 'lucide-react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { FOCUS_ITEM } from '@/components/motion/FocusGroup';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { StudentAvatar } from '@/components/shared/StudentAvatar';
import { Badge } from '@/components/ui/badge';
import type { AppLocale } from '@/i18n/routing';
import { demoNow } from '@/lib/config/demo';
import { EASE_OUT } from '@/lib/config/motion';
import type { CourseGroup, Teacher } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatDA, formatDate, formatRelativeDate } from '@/lib/utils/format';

interface GroupCardProps {
  group: CourseGroup;
  teacher: Teacher | undefined;
  index: number;
  onReserve: (group: CourseGroup) => void;
}

const STATUS = { open: 'success', almostFull: 'warning', waitlist: 'default' } as const;

/** One bookable group: level, status, schedule, start, teacher, seats bar, price, CTA. */
export function GroupCard({ group, teacher, index, onReserve }: GroupCardProps) {
  const t = useTranslations('courses.groups');
  const locale = useLocale() as AppLocale;
  const left = Math.max(0, group.capacity - group.enrolled);
  const sky = index % 2 === 1;
  const days = group.days.map((d) => t(`days.${d}`)).join(' / ');

  return (
    <SpotlightCard
      tone="light"
      className={cn(
        FOCUS_ITEM,
        'flex h-full flex-col gap-5 rounded-card p-5 transition-[translate,box-shadow] duration-ui ease-out md:p-6 can-hover:hover:-translate-y-1 can-hover:hover:shadow-float',
        sky ? 'bg-sky' : 'bg-surface shadow-soft',
      )}
    >
      <div className="relative z-[2] flex items-center justify-between gap-3">
        <span
          dir="ltr"
          className="inline-flex size-12 items-center justify-center rounded-pill bg-surface text-small font-semibold text-ink-900 shadow-soft ring-[3px] ring-brand/25 ring-inset"
        >
          {group.level}
        </span>
        <Badge variant={STATUS[group.availability]}>{t(`status.${group.availability}`)}</Badge>
      </div>

      <div className="relative z-[2] flex flex-col gap-1">
        <p className="text-h3 text-ink-900">{days}</p>
        <p className="flex items-center gap-2 text-small text-ink-600 tabular-nums" dir="ltr">
          <Clock className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {group.start} – {group.end}
        </p>
      </div>

      <div className="relative z-[2] flex flex-col gap-1 text-small">
        <span className="font-medium text-ink-900">
          {group.ongoing
            ? t('started', { date: formatDate(group.startDate, locale, 'medium') })
            : t('starts', { date: formatDate(group.startDate, locale, 'medium') })}
        </span>
        {!group.ongoing ? (
          <span className="text-ink-600">
            {formatRelativeDate(group.startDate, locale, demoNow())}
          </span>
        ) : null}
      </div>

      <div className="relative z-[2] flex flex-col gap-2 text-small text-ink-600">
        {teacher ? (
          <span className="flex items-center gap-2.5">
            <StudentAvatar firstName={teacher.firstName} lastName={teacher.lastName} size="sm" />
            <span>
              <span className="sr-only">{t('teacher')} : </span>
              {`${teacher.firstName} ${teacher.lastName}`}
            </span>
          </span>
        ) : null}
        <span className="flex items-center gap-2">
          <MapPin className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {t('room', { room: group.room })}
        </span>
      </div>

      <div className="relative z-[2] flex flex-col gap-2">
        <span
          className={cn('text-small font-medium', left <= 3 ? 'text-warning-ink' : 'text-ink-900')}
        >
          {t('seats', { count: left })}
        </span>
        <span aria-hidden="true" className="h-1.5 overflow-hidden rounded-pill bg-ink-900/10">
          <m.span
            className={cn(
              'block h-full origin-left rounded-pill rtl:origin-right',
              left <= 3 ? 'bg-warning' : 'bg-brand',
            )}
            initial={{ scaleX: 0 }}
            whileInView={{ scaleX: group.enrolled / group.capacity }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: EASE_OUT }}
          />
        </span>
      </div>

      <div className="relative z-[2] mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-ink-900/10 pt-4">
        <span className="text-h4 text-ink-900 tabular-nums">
          {formatDA(group.monthlyFeeDA)}
          <span className="ms-1 text-caption font-normal text-ink-600">/ {t('month')}</span>
        </span>
        <FillButton
          size="md"
          variant={group.availability === 'waitlist' ? 'outline' : 'primary'}
          onClick={() => onReserve(group)}
        >
          {group.availability === 'waitlist' ? t('waitlist') : t('reserve')}
        </FillButton>
      </div>
    </SpotlightCard>
  );
}
