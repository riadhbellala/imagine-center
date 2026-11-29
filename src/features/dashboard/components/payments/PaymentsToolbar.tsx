'use client';

import { useId } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';

import { Input } from '@/components/ui/input';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

import type { StatusFilter } from '../../lib/payments';

interface Option {
  value: string;
  label: string;
}

interface Chip {
  key: string;
  label: string;
  onRemove: () => void;
}

interface PaymentsToolbarProps {
  status: StatusFilter;
  counts: Record<StatusFilter, number>;
  onStatus: (status: StatusFilter) => void;
  query: string;
  onQuery: (q: string) => void;
  group: string | null;
  groups: Option[];
  onGroup: (group: string | null) => void;
  month: string;
  months: Option[];
  onMonth: (month: string) => void;
  chips: Chip[];
  onReset: () => void;
}

const STATUSES: StatusFilter[] = ['all', 'paid', 'partial', 'unpaid'];

/** Status tabs with counts · debounced search · group and month menus · removable chips. */
export function PaymentsToolbar(props: PaymentsToolbarProps) {
  const t = useTranslations('dashboard.payments');
  const uid = useId();
  const groupLabel =
    props.groups.find((option) => option.value === props.group)?.label ?? t('allGroups');
  const monthLabel = props.months.find((option) => option.value === props.month)?.label ?? '';
  const trigger =
    'focus-ring inline-flex h-10 items-center gap-2 rounded-pill bg-surface px-4 text-small text-ink-900 shadow-soft outline-none transition-colors hover:bg-surface-inset data-[state=open]:bg-surface-inset';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <div
          role="tablist"
          aria-label={t('filtersLabel')}
          className="flex h-11 w-full gap-1 overflow-x-auto rounded-pill bg-surface p-1 shadow-soft xl:w-fit"
        >
          {STATUSES.map((status) => {
            const active = status === props.status;
            return (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => props.onStatus(status)}
                className={cn(
                  'relative isolate inline-flex h-full shrink-0 items-center gap-2 rounded-pill px-4 text-small focus-ring transition-[color,scale] duration-ui outline-none active:scale-[0.97]',
                  active ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
                )}
              >
                {active ? (
                  <m.span
                    layoutId={`${uid}-status`}
                    transition={SPRING.snappy}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
                  />
                ) : null}
                {t(`status.${status}`)}
                <span
                  className={cn(
                    'inline-flex h-5 min-w-5 items-center justify-center rounded-pill px-1.5 text-[0.6875rem] tabular-nums',
                    active ? 'bg-surface/15 text-surface' : 'bg-surface-inset text-ink-600',
                  )}
                >
                  {props.counts[status]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div role="search" className="relative w-full sm:w-64">
            <label htmlFor={`${uid}-q`} className="sr-only">
              {t('searchLabel')}
            </label>
            <Search
              className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-ink-600"
              strokeWidth={1.75}
              aria-hidden="true"
            />
            <Input
              id={`${uid}-q`}
              type="search"
              value={props.query}
              onChange={(event) => props.onQuery(event.target.value)}
              placeholder={t('search')}
              className="h-10 rounded-pill bg-surface ps-10 text-small shadow-soft"
            />
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger className={trigger}>
              <span className="text-ink-600">{t('group')}</span>
              {groupLabel}
              <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-52">
              {[{ value: '', label: t('allGroups') }, ...props.groups].map((option) => (
                <DropdownMenuItem
                  key={option.value || 'all'}
                  onSelect={() => props.onGroup(option.value || null)}
                >
                  <Check
                    className={cn(
                      'size-4',
                      (props.group ?? '') === option.value ? 'opacity-100' : 'opacity-0',
                    )}
                    aria-hidden="true"
                  />
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger className={trigger}>
              <span className="text-ink-600">{t('month')}</span>
              <span className="capitalize">{monthLabel}</span>
              <ChevronDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-44">
              {props.months.map((option) => (
                <DropdownMenuItem
                  key={option.value}
                  onSelect={() => props.onMonth(option.value)}
                  className="capitalize"
                >
                  <Check
                    className={cn(
                      'size-4',
                      props.month === option.value ? 'opacity-100' : 'opacity-0',
                    )}
                    aria-hidden="true"
                  />
                  {option.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <AnimatePresence initial={false}>
        {props.chips.length > 0 ? (
          <m.ul
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap items-center gap-2 overflow-hidden"
          >
            {props.chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  onClick={chip.onRemove}
                  aria-label={t('removeFilter', { label: chip.label })}
                  className="inline-flex h-8 items-center gap-1.5 rounded-pill bg-sky ps-3 pe-2 text-caption text-ink-900 focus-ring transition-colors outline-none hover:bg-brand-50"
                >
                  {chip.label}
                  <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={props.onReset}
                className="rounded-pill px-2 text-caption font-medium text-ink-600 underline-offset-4 focus-ring outline-none hover:text-ink-900 hover:underline"
              >
                {t('reset')}
              </button>
            </li>
          </m.ul>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
