'use client';

import { CalendarClock, MessageCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { StudentAvatar } from '@/components/shared/StudentAvatar';
import type { AppLocale } from '@/i18n/routing';
import type { StudyAbroadFile } from '@/lib/types';

import { dayMonth } from '../lib/dates';

interface AdvisorCardProps {
  advisor: StudyAbroadFile['advisor'];
  appointment: StudyAbroadFile['nextAppointment'];
  /** E.164 number of the study-abroad branch. */
  phone: string;
}

/** Advisor: who, next appointment, WhatsApp shortcut (study-abroad branch line). */
export function AdvisorCard({ advisor, appointment, phone }: AdvisorCardProps) {
  const t = useTranslations('portal');
  const locale = useLocale() as AppLocale;
  const name = `${advisor.firstName} ${advisor.lastName}`;

  return (
    <section className="flex flex-col gap-4 rounded-card bg-surface p-5 shadow-soft">
      <h2 className="text-caption text-ink-600">{t('home.advisor')}</h2>
      <div className="flex items-center gap-3">
        <StudentAvatar firstName={advisor.firstName} lastName={advisor.lastName} size="md" />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="text-body font-medium text-ink-900">{name}</span>
          <span className="text-small text-ink-600">{t('messages.role')}</span>
        </div>
        <a
          href={`https://wa.me/${phone.replace(/\D/g, '')}`}
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-success-tint px-4 text-small font-medium text-success-ink focus-ring transition-[scale] duration-ui outline-none active:scale-95"
        >
          <MessageCircle className="size-4" strokeWidth={1.75} aria-hidden="true" />
          {t('home.whatsapp')}
        </a>
      </div>
      <div className="flex items-center gap-3 rounded-input bg-surface-inset p-3">
        <CalendarClock
          className="size-5 shrink-0 text-brand"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="flex flex-col">
          <span className="text-caption text-ink-600">{t('home.appointment')}</span>
          <span className="text-small font-medium text-ink-900 first-letter:uppercase">
            {t('home.appointmentAt', {
              date: dayMonth(appointment.date, locale),
              time: appointment.time,
            })}
          </span>
        </div>
      </div>
    </section>
  );
}
