'use client';

import { Lock } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { Badge } from '@/components/ui/badge';
import type { LibraryItem } from '@/lib/types';

import { PortalSheet } from './PortalSheet';
import { ReaderPage } from './ReaderPage';

interface ReaderSheetProps {
  item: LibraryItem | null;
  open: boolean;
  studentName: string;
  onOpenChange: (open: boolean) => void;
}

/**
 * Read-only reader: cover + two sample pages, each watermarked with the student's name.
 * No download, no selection, no context menu — the owner's material stays protected.
 */
export function ReaderSheet({ item, open, studentName, onOpenChange }: ReaderSheetProps) {
  const t = useTranslations('portal.library.reader');
  const watermark = t('watermark', { name: studentName });

  return (
    <PortalSheet
      open={open && item !== null}
      onOpenChange={onOpenChange}
      title={item?.title ?? ''}
      size="full"
      aside={
        <Badge variant="default" className="mt-1">
          <Lock aria-hidden="true" />
          {t('readOnly')}
        </Badge>
      }
      footer={
        <p className="flex items-center gap-2 text-caption text-ink-600">
          <Lock className="size-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
          {t('notice')}
        </p>
      }
    >
      {item ? (
        <div
          className="flex flex-col gap-4 rounded-card bg-surface-inset p-3"
          onContextMenu={(event) => event.preventDefault()}
          lang="en"
        >
          <p className="sr-only" lang={undefined}>
            {t('preview', { from: 1, to: 3 })}
          </p>
          <ReaderPage
            watermark={watermark}
            pageLabel={t('page', { current: 1, total: item.pages })}
          >
            <div className="flex flex-1 flex-col justify-between rounded-input tile-blue p-5 text-surface">
              <span className="text-caption text-surface/70">Imagine Center</span>
              <div className="flex flex-col gap-2">
                <span className="text-caption text-surface/70" lang={undefined}>
                  {t('level', { level: item.level })}
                </span>
                <h3 className="text-h3">{item.title}</h3>
                <p className="font-accent-italic text-h4 text-surface/80">{item.subtitle}</p>
              </div>
            </div>
          </ReaderPage>
          {item.sample.map((page, index) => (
            <ReaderPage
              key={page.heading}
              watermark={watermark}
              pageLabel={t('page', { current: index + 2, total: item.pages })}
            >
              <h3 className="text-h4">{page.heading}</h3>
              {page.paragraphs.map((paragraph) => (
                <p key={paragraph} className="text-small leading-relaxed text-ink-800">
                  {paragraph}
                </p>
              ))}
              {page.list ? (
                <ul className="flex flex-col gap-2">
                  {page.list.map((entry) => (
                    <li key={entry} className="flex gap-2 text-small text-ink-800">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-1.5 shrink-0 rounded-pill bg-brand"
                      />
                      {entry}
                    </li>
                  ))}
                </ul>
              ) : null}
            </ReaderPage>
          ))}
        </div>
      ) : null}
    </PortalSheet>
  );
}
