'use client';

import { useDeferredValue, useState } from 'react';
import { Search } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';
import { useTranslations } from 'next-intl';

import { FocusGroup } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { SegmentedControl } from '@/components/shared/SegmentedControl';
import { SPRING } from '@/lib/config/motion';
import type { LibraryItem, LibraryItemType } from '@/lib/types';

import { addDaysIso } from '../lib/dates';
import { usePortal } from '../lib/portal-context';
import { LibraryRow } from './LibraryRow';
import { ReaderSheet } from './ReaderSheet';
import { ScreenTitle } from './ScreenTitle';

type Filter = 'all' | LibraryItemType;

/** Search + type filter over the group's material; rows open the read-only reader. */
export function LibraryScreen() {
  const t = useTranslations('portal.library');
  const { data } = usePortal();
  const lang = data.languages;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [reading, setReading] = useState<LibraryItem | null>(null);
  const [readerOpen, setReaderOpen] = useState(false);
  const deferred = useDeferredValue(query.trim().toLowerCase());
  const newSince = addDaysIso(data.today, -7);

  const items = lang.library.filter(
    (item) =>
      (filter === 'all' || item.type === filter) &&
      (!deferred || item.title.toLowerCase().includes(deferred)),
  );

  return (
    <div className="flex flex-col gap-3">
      <ScreenTitle muted={t('titleMuted')} strong={t('titleStrong')} />
      <div className="flex flex-col gap-3 px-4 pt-3">
        <Reveal delay={0.05} blur={6}>
          <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-3">
            <label className="relative block lg:flex-1">
              <span className="sr-only">{t('search')}</span>
              <Search
                className="pointer-events-none absolute start-4 top-1/2 size-4 -translate-y-1/2 text-ink-400"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('search')}
                className="h-12 w-full rounded-pill bg-surface-inset ps-11 pe-4 text-body text-ink-900 focus-ring outline-none placeholder:text-ink-400"
              />
            </label>
            <SegmentedControl<Filter>
              className="lg:w-80"
              label={t('filters.label')}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'all', label: t('filters.all') },
                { value: 'pdf', label: t('filters.pdf') },
                { value: 'book', label: t('filters.book') },
              ]}
            />
          </div>
        </Reveal>
        <FocusGroup as="ul" className="flex flex-col gap-2 lg:grid lg:grid-cols-2 lg:gap-3">
          <AnimatePresence initial={false} mode="popLayout">
            {items.map((item, index) => (
              <m.li
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
                transition={{ ...SPRING.smooth, delay: Math.min(index, 6) * 0.04 }}
              >
                <LibraryRow
                  item={item}
                  today={data.today}
                  isNew={item.addedAt >= newSince}
                  onOpen={(next) => {
                    setReading(next);
                    setReaderOpen(true);
                  }}
                />
              </m.li>
            ))}
          </AnimatePresence>
          {items.length === 0 ? (
            <li className="rounded-card bg-surface p-6 text-center text-small text-ink-600 shadow-soft">
              {t('empty')}
            </li>
          ) : null}
        </FocusGroup>
      </div>
      <ReaderSheet
        item={reading}
        open={readerOpen}
        studentName={`${lang.student.firstName} ${lang.student.lastName}`}
        onOpenChange={setReaderOpen}
      />
    </div>
  );
}
