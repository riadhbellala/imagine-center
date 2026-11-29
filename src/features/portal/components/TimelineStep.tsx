'use client';

import { useId } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import type { AppLocale } from '@/i18n/routing';
import { EASE_OUT, SPRING } from '@/lib/config/motion';
import type { AbroadStep } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatDate } from '@/lib/utils/format';

interface TimelineStepProps {
  step: AbroadStep;
  index: number;
  last: boolean;
  open: boolean;
  onToggle: () => void;
}

const BADGE = { done: 'success', current: 'brand', upcoming: 'default' } as const;

/**
 * One step: marker (done = brand check, current = pulsing ring, upcoming = ink-300), title,
 * status, expandable sub-items. The connector below a done step fills on enter.
 */
export function TimelineStep({ step, index, last, open, onToggle }: TimelineStepProps) {
  const t = useTranslations('portal.file');
  const locale = useLocale() as AppLocale;
  const reduce = useReducedMotion();
  const panelId = useId();

  return (
    <li className="relative ps-12">
      {!last ? (
        <span
          aria-hidden="true"
          className="absolute start-[15px] top-9 -bottom-1 w-0.5 rounded-pill bg-ink-200"
        >
          {step.status === 'done' ? (
            <m.span
              className="absolute inset-0 origin-top rounded-pill bg-brand"
              initial={{ scaleY: reduce ? 1 : 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 + index * 0.35, ease: EASE_OUT }}
            />
          ) : null}
        </span>
      ) : null}

      <span aria-hidden="true" className="absolute start-0 top-1 grid size-8 place-items-center">
        {step.status === 'current' && !reduce ? (
          <span className="absolute inset-0 animate-ping rounded-pill bg-brand/25 [animation-duration:2s]" />
        ) : null}
        <span
          className={cn(
            'relative grid size-8 place-items-center rounded-pill',
            step.status === 'done' && 'bg-brand text-surface',
            step.status === 'current' && 'bg-surface ring-[3px] ring-brand ring-inset',
            step.status === 'upcoming' && 'bg-surface ring-2 ring-ink-300 ring-inset',
          )}
        >
          {step.status === 'done' ? <Check className="size-4" strokeWidth={2.5} /> : null}
          {step.status === 'current' ? <span className="size-2.5 rounded-pill bg-brand" /> : null}
        </span>
      </span>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex min-h-11 w-full items-center gap-3 rounded-input text-start focus-ring outline-none"
      >
        <span className="flex min-w-0 flex-1 flex-col gap-1">
          <span
            className={cn('text-h4', step.status === 'upcoming' ? 'text-ink-400' : 'text-ink-900')}
          >
            {t(`steps.${step.id}.title`)}
          </span>
          <Badge variant={BADGE[step.status]}>{t(`status.${step.status}`)}</Badge>
        </span>
        <m.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={SPRING.snappy}
          className="text-ink-400"
        >
          <ChevronDown className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </m.span>
      </button>

      <AnimatePresence initial={false}>
        {open ? (
          <m.div
            id={panelId}
            key="panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : SPRING.smooth}
            className="overflow-hidden"
          >
            <ul className="flex flex-col gap-2 pt-3 pb-1">
              {step.items.map((item) => (
                <li
                  key={item.id}
                  className="flex items-center gap-3 rounded-input bg-surface p-3 shadow-soft"
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      'grid size-5 shrink-0 place-items-center rounded-pill',
                      item.done
                        ? 'bg-success-tint text-success-ink'
                        : 'ring-[1.5px] ring-ink-300 ring-inset',
                    )}
                  >
                    {item.done ? <Check className="size-3" strokeWidth={3} /> : null}
                  </span>
                  <span
                    className={cn('flex-1 text-small', item.done ? 'text-ink-900' : 'text-ink-600')}
                  >
                    {t(`steps.${step.id}.items.${item.id}` as never)}
                  </span>
                  <span className="shrink-0 text-caption text-ink-600 tabular-nums">
                    {item.date ? formatDate(item.date, locale, 'medium') : t('toConfirm')}
                  </span>
                </li>
              ))}
            </ul>
          </m.div>
        ) : null}
      </AnimatePresence>
      <span className="block h-6" aria-hidden="true" />
    </li>
  );
}
