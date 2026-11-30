'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Disclosure } from '@/components/motion/Disclosure';

/** Calm, factual FAQ: one item open at a time. */
export function CourseFaq() {
  const t = useTranslations('courses.faq');
  const items = t.raw('items') as Array<{ q: string; a: string }>;
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="flex flex-col gap-6">
      <h2 className="text-h2 text-ink-900">{t('title')}</h2>
      <div className="flex flex-col gap-3">
        {items.map((item, index) => (
          <Disclosure
            key={item.q}
            title={item.q}
            open={open === index}
            onOpenChange={(next) => setOpen(next ? index : null)}
          >
            <p className="max-w-[62ch] text-body text-ink-600">{item.a}</p>
          </Disclosure>
        ))}
      </div>
    </div>
  );
}
