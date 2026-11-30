'use client';

import { useSyncExternalStore } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { BookingForm } from '@/features/booking/components/BookingForm';
import { getDirection, type AppLocale } from '@/i18n/routing';
import type { CourseGroup } from '@/lib/types';
import { formatDA, formatDate } from '@/lib/utils/format';

const PHONE = '(max-width: 767px)';

function subscribe(callback: () => void) {
  const media = window.matchMedia(PHONE);
  media.addEventListener('change', callback);
  return () => media.removeEventListener('change', callback);
}

interface ReserveSheetProps {
  /** The group to reserve, or "notify" (empty state: be told of the next opening). */
  target: CourseGroup | 'notify' | null;
  languageName: string;
  onOpenChange: (open: boolean) => void;
}

/**
 * Reservation: a sheet (bottom on phones, end side otherwise) with a summary of the group and
 * the reusable BookingForm, prefilled (pôle langues + language/level/schedule).
 * TODO: Supabase reservation.
 */
export function ReserveSheet({ target, languageName, onOpenChange }: ReserveSheetProps) {
  const t = useTranslations('courses');
  const tc = useTranslations('common');
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const phone = useSyncExternalStore(
    subscribe,
    () => window.matchMedia(PHONE).matches,
    () => false,
  );
  const group = target && target !== 'notify' ? target : null;
  const days = group ? group.days.map((d) => t(`groups.days.${d}`)).join(' / ') : '';
  const interest = group ? `${languageName} ${group.level} — ${days} ${group.start}` : languageName;

  return (
    <Sheet open={target !== null} onOpenChange={onOpenChange}>
      <SheetContent
        side={phone ? 'bottom' : rtl ? 'left' : 'right'}
        closeLabel={tc('close')}
        overlayClassName="z-[70]"
        className="z-[71] max-h-[92dvh] w-[min(34rem,calc(100%-1.5rem))] gap-0 overflow-y-auto bg-surface p-0 max-md:w-auto sm:max-w-none"
      >
        <SheetHeader className="gap-4 border-b border-line p-6 pe-14">
          <SheetTitle className="text-h3">
            {group ? t('sheet.title') : t('sheet.notifyTitle')}
          </SheetTitle>
          <SheetDescription className="sr-only">{interest}</SheetDescription>
          {group ? (
            <div className="flex items-center gap-4 rounded-card bg-sky p-4">
              <span
                dir="ltr"
                className="inline-flex size-12 shrink-0 items-center justify-center rounded-pill bg-surface text-small font-semibold text-ink-900 shadow-soft"
              >
                {group.level}
              </span>
              <div className="flex min-w-0 flex-col gap-0.5 text-small">
                <span className="text-caption text-ink-600">{t('sheet.summary')}</span>
                <span className="font-medium text-ink-900">
                  {languageName} — {days},{' '}
                  <span dir="ltr">
                    {group.start} – {group.end}
                  </span>
                </span>
                <span className="text-ink-600">
                  {t('groups.starts', { date: formatDate(group.startDate, locale, 'medium') })} —{' '}
                  {formatDA(group.monthlyFeeDA)} / {t('groups.month')}
                </span>
              </div>
            </div>
          ) : null}
        </SheetHeader>
        <div className="p-6">
          <BookingForm key={interest} defaultPole="languages" defaultInterest={interest} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
