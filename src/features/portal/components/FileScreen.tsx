'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';

import { usePortal } from '../lib/portal-context';
import { ScreenTitle } from './ScreenTitle';
import { TimelineStep } from './TimelineStep';

/** The four steps of Karim's file as a vertical timeline; the current one opens first. */
export function FileScreen() {
  const t = useTranslations('portal.file');
  const { data } = usePortal();
  const steps = data.abroad.steps;
  const [open, setOpen] = useState<ReadonlySet<string>>(
    () => new Set(steps.filter((s) => s.status === 'current').map((s) => s.id)),
  );

  function toggle(id: string) {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-3 lg:mx-auto lg:w-full lg:max-w-3xl">
      <ScreenTitle muted={t('titleMuted')} strong={t('titleStrong')} />
      <Reveal delay={0.05} blur={6} className="px-5 pt-5">
        <ol>
          {steps.map((step, index) => (
            <TimelineStep
              key={step.id}
              step={step}
              index={index}
              last={index === steps.length - 1}
              open={open.has(step.id)}
              onToggle={() => toggle(step.id)}
            />
          ))}
        </ol>
      </Reveal>
    </div>
  );
}
