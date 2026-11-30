import type { ReactNode } from 'react';

import { cn } from '@/lib/utils/cn';

interface DashCardProps {
  title?: string;
  /** Short line under the title. */
  description?: string;
  /** Element at the end of the title row (link, control). */
  action?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}

/** The dashboard's white card: r-card, shadow-soft, padding 20/24, title row. */
export function DashCard({ title, description, action, id, className, children }: DashCardProps) {
  return (
    <section
      id={id}
      aria-label={title}
      className={cn(
        'flex scroll-mt-24 flex-col gap-5 rounded-card bg-surface p-5 shadow-soft md:p-6',
        className,
      )}
    >
      {title ? (
        <header className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-h4 text-ink-900">{title}</h3>
            {description ? <p className="text-small text-ink-600">{description}</p> : null}
          </div>
          {action}
        </header>
      ) : null}
      {children}
    </section>
  );
}
