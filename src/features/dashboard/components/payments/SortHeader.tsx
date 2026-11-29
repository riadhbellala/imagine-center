'use client';

import { ArrowUpDown } from 'lucide-react';

import { cn } from '@/lib/utils/cn';

import type { Sort, SortKey } from '../../lib/payments';

interface SortHeaderProps {
  k: SortKey;
  label: string;
  sort: Sort | null;
  onSort: (key: SortKey) => void;
  className?: string;
}

/** Sortable column header: aria-sort + an indicator that turns with the direction. */
export function SortHeader({ k, label, sort, onSort, className }: SortHeaderProps) {
  const active = sort?.key === k;
  return (
    <th
      scope="col"
      aria-sort={active ? (sort?.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
      className={cn('px-3 font-medium', className)}
    >
      <button
        type="button"
        onClick={() => onSort(k)}
        className={cn(
          'inline-flex items-center gap-1 rounded-pill focus-ring outline-none hover:text-ink-900',
          active && 'text-ink-900',
        )}
      >
        {label}
        <ArrowUpDown
          aria-hidden="true"
          strokeWidth={1.75}
          className={cn(
            'size-3.5 transition-[rotate,opacity] duration-ui ease-out',
            active ? 'opacity-100' : 'opacity-40',
            active && sort?.dir === 'asc' && 'rotate-180',
          )}
        />
      </button>
    </th>
  );
}
