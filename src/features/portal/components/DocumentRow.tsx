'use client';

import { CircleAlert, CircleCheck, CircleX, Clock, Upload } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';

import { SPRING } from '@/lib/config/motion';
import type { AbroadDocument } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

const STATUS = {
  validated: { icon: CircleCheck, tone: 'bg-success-tint text-success-ink' },
  review: { icon: CircleAlert, tone: 'bg-warning-tint text-warning-ink' },
  missing: { icon: CircleX, tone: 'bg-danger-tint text-danger-ink' },
  pending: { icon: Clock, tone: 'bg-sky text-brand' },
} as const;

interface DocumentRowProps {
  document: AbroadDocument;
  onUpload: (document: AbroadDocument, origin: HTMLElement) => void;
}

/** Status icon, name, status (+ advisor note), and "Téléverser" for missing documents. */
export function DocumentRow({ document, onUpload }: DocumentRowProps) {
  const t = useTranslations('portal.documents');
  const { icon: Icon, tone } = STATUS[document.status];
  const note =
    document.status === 'review' && document.id === 'motivation' ? t('notes.motivation') : null;

  return (
    <m.li
      layout
      transition={SPRING.smooth}
      className="flex flex-col gap-3 rounded-card bg-surface p-4 shadow-soft"
    >
      <div className="flex items-center gap-3">
        <AnimatePresence mode="popLayout" initial={false}>
          <m.span
            key={document.status}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.4, opacity: 0 }}
            transition={SPRING.snappy}
            className={cn(
              'inline-flex size-10 shrink-0 items-center justify-center rounded-pill',
              tone,
            )}
          >
            <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
          </m.span>
        </AnimatePresence>
        <m.span layout="position" className="flex min-w-0 flex-1 flex-col">
          <span className="text-body font-medium text-ink-900">{t(`items.${document.id}`)}</span>
          <span className={cn('text-small', tone.split(' ')[1])}>
            {t(`status.${document.status}`)}
          </span>
        </m.span>
        {document.status === 'missing' ? (
          <button
            type="button"
            onClick={(event) => onUpload(document, event.currentTarget)}
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-pill bg-ink-900 px-4 text-small font-medium text-surface focus-ring transition-[scale,box-shadow] duration-ui outline-none hover:shadow-float active:scale-95"
          >
            <Upload className="size-4" strokeWidth={1.75} aria-hidden="true" />
            {t('upload')}
          </button>
        ) : null}
      </div>
      {note ? (
        <p className="rounded-input bg-warning-tint/60 px-3 py-2 text-small text-warning-ink">
          {note}
        </p>
      ) : null}
    </m.li>
  );
}
