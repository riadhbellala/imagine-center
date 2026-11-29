'use client';

import { Plane } from 'lucide-react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import type { AppLocale } from '@/i18n/routing';
import { EASE_OUT } from '@/lib/config/motion';
import type { StudyAbroadFile } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import { monthName } from '../lib/dates';

interface BoardingPassHeroProps {
  file: StudyAbroadFile;
}

/** Tactile blue tile styled as a boarding pass: route, programme, intake, perforation, progress. */
export function BoardingPassHero({ file }: BoardingPassHeroProps) {
  const t = useTranslations('portal.home.pass');
  const locale = useLocale() as AppLocale;
  const reduce = useReducedMotion();
  const total = file.steps.length;
  const current = file.steps.findIndex((s) => s.status === 'current') + 1 || total;

  return (
    <section className="relative flex flex-col rounded-tile tile-blue text-surface boarding-pass-y">
      <div className="flex flex-col gap-6 p-5 pb-6">
        <div className="flex items-end justify-between gap-3" dir="ltr">
          <div className="flex flex-col">
            <span className="text-caption text-surface/60">{t('departure')}</span>
            <span className="text-h1 tabular-nums">{file.route.from}</span>
            <span className="text-small text-surface/70">{t('from')}</span>
          </div>
          <span aria-hidden="true" className="relative mb-9 h-5 flex-1">
            <span className="absolute inset-x-1 top-1/2 border-t border-dashed border-surface/40" />
            <m.span
              className="absolute start-0 top-0"
              initial={{ left: reduce ? '50%' : '0%' }}
              animate={{ left: '50%' }}
              transition={{ duration: 1.4, delay: 0.3, ease: EASE_OUT }}
              style={{ translateX: '-50%' }}
            >
              <Plane className="size-5 rotate-45 fill-surface" strokeWidth={1.5} />
            </m.span>
          </span>
          <div className="flex flex-col items-end">
            <span className="text-caption text-surface/60">{t('arrival')}</span>
            <span className="text-h1 tabular-nums">{file.route.to}</span>
            <span className="text-small text-surface/70">{t('to')}</span>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption text-surface/60">{t('programLabel')}</dt>
            <dd className="text-body font-medium">{t('program')}</dd>
          </div>
          <div className="flex flex-col gap-0.5">
            <dt className="text-caption text-surface/60">{t('intakeLabel')}</dt>
            <dd className="text-body font-medium first-letter:uppercase">
              {monthName(file.intake, locale, true)}
            </dd>
          </div>
        </dl>
      </div>
      <div aria-hidden="true" className="mx-5 border-t-2 border-dashed border-surface/30" />
      <div className="flex h-[4.75rem] items-center justify-between gap-4 px-5">
        <span className="text-small font-medium">{t('step', { current, total })}</span>
        <ol className="flex flex-1 justify-end gap-1.5" aria-hidden="true">
          {file.steps.map((step, index) => (
            <li
              key={step.id}
              className={cn(
                'h-1.5 w-8 rounded-pill',
                index < current - 1
                  ? 'bg-surface'
                  : index === current - 1
                    ? 'bg-surface/70'
                    : 'bg-surface/25',
              )}
            />
          ))}
        </ol>
      </div>
    </section>
  );
}
