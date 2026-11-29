'use client';

import { Copy, Download, X } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { SPRING } from '@/lib/config/motion';

interface BulkBarProps {
  count: number;
  onCopy: () => void;
  onExport: () => void;
  onClear: () => void;
}

/** Floating action bar that rises from the bottom while rows are selected. */
export function BulkBar({ count, onCopy, onExport, onClear }: BulkBarProps) {
  const t = useTranslations('dashboard.payments.bulk');
  return (
    <AnimatePresence>
      {count > 0 ? (
        <m.div
          role="toolbar"
          aria-label={t('selected', { count })}
          initial={{ y: 96, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 96, opacity: 0 }}
          transition={SPRING.smooth}
          className="fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-2xl flex-wrap items-center gap-2 rounded-tile bg-ink-900 p-2 ps-5 text-surface shadow-float md:bottom-6"
        >
          <span className="me-auto text-small font-medium tabular-nums" aria-live="polite">
            {t('selected', { count })}
          </span>
          <FillButton
            variant="light"
            size="md"
            onClick={onCopy}
            icon={<Copy className="size-4" strokeWidth={1.75} aria-hidden="true" />}
          >
            {t('copy')}
          </FillButton>
          <FillButton
            variant="outlineLight"
            size="md"
            onClick={onExport}
            icon={<Download className="size-4" strokeWidth={1.75} aria-hidden="true" />}
          >
            {t('export')}
          </FillButton>
          <button
            type="button"
            onClick={onClear}
            aria-label={t('clear')}
            className="inline-flex size-10 items-center justify-center rounded-pill text-surface/70 focus-ring outline-none hover:bg-surface/10 hover:text-surface"
          >
            <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
