'use client';

import * as m from 'motion/react-m';
import { AnimatePresence, useSpring } from 'motion/react';
import { useEffect } from 'react';
import { useLocale, useTranslations } from 'next-intl';

import { getDirection } from '@/i18n/routing';
import { DURATION, EASE_OUT, SPRING_CONFIG } from '@/lib/config/motion';

interface ProgressHeaderProps {
  /** 1-based question number. */
  current: number;
  total: number;
  skill: string;
}

/** Thin progress bar (smooth spring) + "Question n / total" with a rolling number + skill pill. */
export function ProgressHeader({ current, total, skill }: ProgressHeaderProps) {
  const t = useTranslations('placementTest');
  const rtl = getDirection(useLocale()) === 'rtl';
  const fill = useSpring(current / total, SPRING_CONFIG.smooth);

  useEffect(() => {
    fill.set(current / total);
  }, [current, total, fill]);

  const [before, after] = t('question.counter', { n: '§', total }).split('§');

  return (
    <div className="flex w-full max-w-sm flex-col items-center gap-2">
      <div className="flex items-center gap-3 text-small">
        <span className="text-ink-900 tabular-nums">
          {before}
          <span className="relative inline-flex h-[1.5em] min-w-[1.2ch] justify-center overflow-hidden align-bottom">
            <AnimatePresence mode="popLayout" initial={false}>
              <m.span
                key={current}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '-100%', opacity: 0 }}
                transition={{ duration: DURATION.ui, ease: EASE_OUT }}
                className="inline-block"
              >
                {current}
              </m.span>
            </AnimatePresence>
          </span>
          {after}
        </span>
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={skill}
            initial={{ opacity: 0, filter: 'blur(4px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0 }}
            transition={{ duration: DURATION.ui }}
            className="inline-flex h-7 items-center rounded-pill bg-surface px-3 text-caption text-ink-600"
          >
            {skill}
          </m.span>
        </AnimatePresence>
      </div>
      <div
        role="progressbar"
        aria-label={t('topbar.progressLabel')}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={current}
        className="h-1.5 w-full overflow-hidden rounded-pill bg-surface"
      >
        <m.div
          className="h-full rounded-pill bg-brand"
          style={{ scaleX: fill, transformOrigin: rtl ? 'right' : 'left' }}
        />
      </div>
    </div>
  );
}
