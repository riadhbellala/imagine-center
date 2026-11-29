'use client';

import { useId, useState, type ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

interface DisclosureProps {
  title: string;
  /** One line shown while folded, so the gist is visible without opening. */
  summary?: ReactNode;
  defaultOpen?: boolean;
  /** Controlled mode. */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  id?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Accordion card for secondary content. Height animates with the grid-rows trick (no layout
 * measuring, interruptible CSS transition); the chevron turns; content is inert while folded.
 */
export function Disclosure({
  title,
  summary,
  defaultOpen = false,
  open: controlled,
  onOpenChange,
  id,
  className,
  children,
}: DisclosureProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const panelId = `${useId()}-panel`;

  function toggle() {
    const next = !open;
    if (controlled === undefined) setInner(next);
    onOpenChange?.(next);
  }

  return (
    <section id={id} className={cn('scroll-mt-24 rounded-card bg-surface shadow-soft', className)}>
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
          className="group/disclosure flex w-full items-center gap-4 rounded-card p-5 text-start focus-ring outline-none md:px-6"
        >
          <span className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="text-h4 text-ink-900">{title}</span>
            {summary ? <span className="truncate text-small text-ink-600">{summary}</span> : null}
          </span>
          <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-pill bg-surface-inset text-ink-900 transition-colors duration-ui group-hover/disclosure:bg-sky">
            <ChevronDown
              className={cn(
                'size-4 transition-transform duration-ui ease-out',
                open && 'rotate-180',
              )}
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </span>
        </button>
      </h3>
      <div
        id={panelId}
        inert={!open}
        className={cn(
          'grid transition-[grid-template-rows,opacity] duration-slow ease-out',
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="px-5 pb-5 md:px-6 md:pb-6">{children}</div>
        </div>
      </div>
    </section>
  );
}
