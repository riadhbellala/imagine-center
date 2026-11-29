import type { ReactNode } from 'react';

interface SectionTitleProps {
  id: string;
  title: string;
  /** Control at the end of the row (period switch, action). */
  action?: ReactNode;
}

/** Group heading on the canvas: names a cluster of related cards (no eyebrow, no pill). */
export function SectionTitle({ id, title, action }: SectionTitleProps) {
  return (
    <div className="flex min-h-10 items-center justify-between gap-4 pt-4">
      <h2 id={id} className="text-h4 text-ink-900">
        {title}
      </h2>
      {action}
    </div>
  );
}
