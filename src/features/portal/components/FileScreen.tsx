'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';

import { Reveal } from '@/components/motion/Reveal';

import { usePortal } from '../lib/portal-context';
import { AdvisorCard } from './AdvisorCard';
import { NextStepCard } from './NextStepCard';
import { ScreenTitle } from './ScreenTitle';
import { TimelineStep } from './TimelineStep';

/** The four steps of Karim's file as a vertical timeline; the current one opens first. */
export function FileScreen() {
  const t = useTranslations('portal.file');
  const { data, documents, href } = usePortal();
  const missing = documents.filter((d) => d.status === 'missing').length;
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
    <div className="flex flex-col gap-3">
      <ScreenTitle muted={t('titleMuted')} strong={t('titleStrong')} />
      {/* Desktop: the timeline beside what to do next and who to ask. */}
      <div className="grid gap-3 lg:grid-cols-12 lg:items-start lg:gap-5 lg:px-4 lg:pt-3">
        <Reveal
          delay={0.05}
          blur={6}
          className="px-5 pt-5 lg:col-span-7 lg:rounded-card lg:bg-surface lg:p-8 lg:shadow-soft"
        >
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
        <div className="hidden lg:sticky lg:top-4 lg:col-span-5 lg:flex lg:flex-col lg:gap-5">
          {missing > 0 ? (
            <Reveal delay={0.12} blur={6}>
              <NextStepCard missing={missing} href={href('/portal/documents')} />
            </Reveal>
          ) : null}
          <Reveal delay={0.18} blur={6}>
            <AdvisorCard
              advisor={data.abroad.advisor}
              appointment={data.abroad.nextAppointment}
              phone={data.abroadPhone}
            />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
