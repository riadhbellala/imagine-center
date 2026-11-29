import type { ReactNode } from 'react';

import { Watermark } from './Watermark';

interface ReaderPageProps {
  children: ReactNode;
  watermark: string;
  pageLabel: string;
}

/** A paper page of the read-only reader, watermarked with the student's name. */
export function ReaderPage({ children, watermark, pageLabel }: ReaderPageProps) {
  return (
    <article className="relative flex aspect-[1/1.3] flex-col gap-4 overflow-hidden rounded-input bg-surface p-6 text-ink-900 shadow-soft ring-1 ring-line select-none">
      {children}
      <span className="mt-auto self-center text-caption text-ink-400 tabular-nums" dir="ltr">
        {pageLabel}
      </span>
      <Watermark text={watermark} />
    </article>
  );
}
