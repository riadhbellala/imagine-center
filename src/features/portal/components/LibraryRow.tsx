'use client';

import { BookOpen, ChevronRight, FileText } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';

import { FOCUS_ITEM } from '@/components/motion/FocusGroup';
import type { AppLocale } from '@/i18n/routing';
import type { LibraryItem } from '@/lib/types';
import { cn } from '@/lib/utils/cn';
import { formatRelativeDate, formatStatValue } from '@/lib/utils/format';

import { noon } from '../lib/dates';

interface LibraryRowProps {
  item: LibraryItem;
  today: string;
  isNew: boolean;
  onOpen: (item: LibraryItem) => void;
}

/** File-type tile (PDF = sky, book = blue), title, meta, chevron; opens the reader. */
export function LibraryRow({ item, today, isNew, onOpen }: LibraryRowProps) {
  const t = useTranslations('portal');
  const locale = useLocale() as AppLocale;
  const Icon = item.type === 'pdf' ? FileText : BookOpen;

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      aria-label={t('library.open', { title: item.title })}
      className={cn(
        FOCUS_ITEM,
        'flex w-full items-center gap-3 rounded-card bg-surface p-3 pe-4 text-start shadow-soft focus-ring transition-[scale,box-shadow] duration-ui outline-none hover:shadow-float active:scale-[0.98]',
      )}
    >
      <span
        className={cn(
          'inline-flex size-12 shrink-0 flex-col items-center justify-center gap-0.5 rounded-input',
          item.type === 'pdf' ? 'bg-sky text-brand' : 'tile-blue text-surface',
        )}
      >
        <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
        <span className="text-[0.625rem] leading-none font-medium uppercase">
          {t(`library.types.${item.type}`)}
        </span>
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-body font-medium text-ink-900" lang="en">
            {item.title}
          </span>
          {isNew ? (
            <span className="inline-flex h-5 shrink-0 items-center rounded-pill bg-brand px-2 text-[0.6875rem] font-medium text-surface">
              {t('isNew')}
            </span>
          ) : null}
        </span>
        <span className="flex flex-wrap gap-x-3 text-caption text-ink-600 tabular-nums">
          <span>{t('library.pages', { count: item.pages })}</span>
          <span>{t('library.size', { size: formatStatValue(item.sizeMB, locale, 1) })}</span>
          <span>
            {t('library.added', { when: formatRelativeDate(item.addedAt, locale, noon(today)) })}
          </span>
        </span>
      </span>
      <ChevronRight
        className="size-4 shrink-0 text-ink-400 rtl:-scale-x-100"
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </button>
  );
}
