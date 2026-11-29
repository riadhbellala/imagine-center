'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';

import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface GroupPillsProps {
  groups: Array<{ id: string; label: string; meta: string; risk: number }>;
  value: string;
  onChange: (id: string) => void;
}

/** One pill per group (scrolls horizontally); active pill glides with layoutId. */
export function GroupPills({ groups, value, onChange }: GroupPillsProps) {
  const t = useTranslations('dashboard.attendance');
  const uid = useId();
  return (
    <div
      role="tablist"
      aria-label={t('groupsLabel')}
      className="-mx-1 flex [scrollbar-width:none] gap-1 overflow-x-auto rounded-pill bg-surface p-1 shadow-soft"
    >
      {groups.map((group) => {
        const active = group.id === value;
        return (
          <button
            key={group.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(group.id)}
            className={cn(
              'relative isolate inline-flex h-11 shrink-0 items-center gap-2 rounded-pill px-4 text-small focus-ring transition-[color,scale] duration-ui outline-none active:scale-[0.97]',
              active ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
            )}
          >
            {active ? (
              <m.span
                layoutId={`${uid}-group`}
                transition={SPRING.snappy}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
              />
            ) : null}
            <span className="font-medium">{group.label}</span>
            <span className={cn('text-caption', active ? 'text-surface/60' : 'text-ink-400')}>
              {group.meta}
            </span>
            {group.risk > 0 ? (
              <span
                className="inline-flex size-5 items-center justify-center rounded-pill bg-warning-tint text-[0.6875rem] text-warning-ink tabular-nums"
                aria-label={`${group.risk}`}
              >
                {group.risk}
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
