'use client';

import { useId, useState } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { getDirection } from '@/i18n/routing';
import { DURATION, EASE_OUT, SPRING } from '@/lib/config/motion';
import type { CefrLevel } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface LevelPathProps {
  levels: CefrLevel[];
  value: CefrLevel | 'all';
  onChange: (level: CefrLevel | 'all') => void;
}

/** A1 → C1 stepper (line draws on enter); the selected level explains itself and filters groups. */
export function LevelPath({ levels, value, onChange }: LevelPathProps) {
  const t = useTranslations('courses');
  const reduce = useReducedMotion();
  const rtl = getDirection(useLocale()) === 'rtl';
  const uid = useId();
  const [direction, setDirection] = useState(1);
  const index = value === 'all' ? -1 : levels.indexOf(value);
  const x = reduce ? 0 : direction * (rtl ? -16 : 16);
  const options: Array<CefrLevel | 'all'> = ['all', ...levels];

  return (
    <div className="flex flex-col gap-5">
      <div
        role="radiogroup"
        aria-label={t('path.label')}
        className="relative flex flex-wrap items-center gap-2 md:flex-nowrap md:gap-0"
      >
        <m.span
          aria-hidden="true"
          className="absolute inset-x-[8%] top-1/2 hidden h-px origin-left bg-line md:block rtl:origin-right"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ duration: DURATION.hero, ease: EASE_OUT }}
        />
        {options.map((option) => {
          const active = option === value;
          return (
            <div key={option} className="relative md:flex md:flex-1 md:justify-center">
              <button
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() => {
                  setDirection(options.indexOf(option) - 1 >= index ? 1 : -1);
                  onChange(option);
                }}
                className={cn(
                  'relative isolate inline-flex h-11 items-center rounded-pill px-4 text-small font-medium focus-ring transition-colors duration-ui outline-none',
                  active ? 'text-surface' : 'bg-surface text-ink-900 shadow-soft hover:text-brand',
                )}
              >
                {active ? (
                  <m.span
                    layoutId={`${uid}-level`}
                    transition={SPRING.snappy}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
                  />
                ) : null}
                <span dir={option === 'all' ? undefined : 'ltr'}>
                  {option === 'all' ? t('path.all') : option}
                </span>
              </button>
            </div>
          );
        })}
      </div>
      <div className="relative min-h-7">
        <AnimatePresence mode="popLayout" initial={false}>
          {value !== 'all' ? (
            <m.p
              key={value}
              className="text-body-lg text-ink-600"
              initial={{ opacity: 0, x }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -x, transition: { duration: DURATION.micro } }}
              transition={{ duration: DURATION.ui + 0.1, ease: EASE_OUT }}
            >
              <span dir="ltr" className="me-2 font-medium text-ink-900">
                {value}
              </span>
              {t(`cefr.${value as Exclude<CefrLevel, 'C2'>}`)}
            </m.p>
          ) : null}
        </AnimatePresence>
      </div>
    </div>
  );
}
