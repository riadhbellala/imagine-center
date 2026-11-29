'use client';

import { useState, useSyncExternalStore } from 'react';
import { X } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';

import { RESULT_KEY } from '@/features/placement-test/lib/test-machine';
import { EASE_OUT } from '@/lib/config/motion';

interface StoredResult {
  level: string;
  scorePercent: number;
  completedAt: string;
}

const noop = () => () => {};

/**
 * Demo moment: a test just taken on this device (saved in sessionStorage by the placement test)
 * appears here as the newest lead. Renders nothing otherwise.
 */
export function LiveLead() {
  const t = useTranslations('dashboard.overview.lead');
  const [hidden, setHidden] = useState(false);
  const raw = useSyncExternalStore(
    noop,
    () => {
      try {
        return window.sessionStorage.getItem(RESULT_KEY);
      } catch {
        return null;
      }
    },
    () => null,
  );

  let result: StoredResult | null = null;
  try {
    result = raw ? (JSON.parse(raw) as StoredResult) : null;
  } catch {
    result = null;
  }

  return (
    <AnimatePresence>
      {result && !hidden ? (
        <m.div
          role="status"
          initial={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.4, ease: EASE_OUT }}
          className="flex items-center gap-3 rounded-card bg-surface p-3 ps-4 shadow-soft"
        >
          <span className="size-2.5 shrink-0 rounded-pill bg-brand" aria-hidden="true" />
          <span className="text-small font-medium text-ink-900">{t('title')}</span>
          <span className="truncate text-small text-ink-600 tabular-nums">
            {t('text', { level: result.level, score: result.scorePercent })}
          </span>
          <button
            type="button"
            onClick={() => setHidden(true)}
            aria-label={t('dismiss')}
            className="ms-auto inline-flex size-8 shrink-0 items-center justify-center rounded-pill text-ink-600 focus-ring outline-none hover:bg-surface-inset hover:text-ink-900"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
