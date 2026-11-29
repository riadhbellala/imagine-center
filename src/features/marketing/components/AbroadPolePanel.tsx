'use client';

import { useState } from 'react';

import { FillButton } from '@/components/motion/FillButton';

import { BoardingPassStrip } from './BoardingPassStrip';
import { PolePhoto } from './PolePhoto';
import type { AbroadPoleContent } from './PolesCards';
import { PoleStagger } from './PoleStagger';

interface AbroadPolePanelProps {
  content: AbroadPoleContent;
  fallbackLabel: string;
}

/**
 * Expanded "Études à l'étranger". Hovering a destination re-routes the boarding pass and
 * previews the city; the stepper's progress line draws in when the card opens.
 */
export function AbroadPolePanel({ content, fallbackLabel }: AbroadPolePanelProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const destination = content.destinations.find((item) => item.id === selected);

  return (
    <div className="grid gap-2 p-2 pt-0 md:h-full md:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] md:pt-2">
      <PoleStagger index={0} className="max-md:order-last">
        <PolePhoto
          photoKey={destination?.image ? destination.id : 'pole'}
          image={destination?.image ?? content.image}
          alt={destination?.image ? destination.name : content.imageAlt}
          caption={destination?.name}
          fallbackLabel={fallbackLabel}
          sizes="(min-width: 768px) 300px, 100vw"
          className="aspect-[16/10] md:aspect-auto md:h-full"
          imageClassName="object-[50%_30%]"
        />
      </PoleStagger>

      <div className="flex flex-col justify-between gap-10 p-4 md:p-9">
        <div className="flex flex-col gap-7">
          <PoleStagger index={1}>
            <h3 className="hidden text-h2 tracking-[-0.03em] md:block">{content.title}</h3>
          </PoleStagger>
          <PoleStagger index={2}>
            <p className="max-w-[34ch] text-body-lg text-surface/70">{content.description}</p>
          </PoleStagger>
          <PoleStagger index={3}>
            <BoardingPassStrip
              from={content.from}
              destinations={content.destinations}
              selected={selected ?? content.destinations[0]?.id ?? ''}
              onSelect={setSelected}
            />
          </PoleStagger>
          <PoleStagger index={4}>
            <ol aria-label={content.stepsLabel} className="relative grid grid-cols-4 gap-2">
              <span aria-hidden="true" className="absolute inset-x-3 top-3 h-px bg-surface/15" />
              <span
                aria-hidden="true"
                className="absolute inset-x-3 top-3 h-px origin-left scale-x-0 bg-surface/70 transition-[scale] delay-0 duration-hero ease-out group-data-[active=true]/pole:scale-x-100 group-data-[active=true]/pole:delay-500 rtl:origin-right"
              />
              {content.steps.map((step, index) => (
                <li key={step} className="group/step relative flex flex-col items-start gap-2.5">
                  <span className="inline-flex size-6 items-center justify-center rounded-pill bg-ink-800 text-caption tabular-nums ring-1 ring-surface/30 transition-[background-color,color,scale] duration-[450ms] group-hover/step:scale-110 group-hover/step:bg-surface group-hover/step:text-ink-900">
                    {index + 1}
                  </span>
                  <span className="text-small text-surface/75 transition-colors duration-[450ms] group-hover/step:text-surface">
                    {step}
                  </span>
                </li>
              ))}
            </ol>
          </PoleStagger>
        </div>
        <PoleStagger index={5}>
          <FillButton href={content.cta.href} variant="light" arrow>
            {content.cta.label}
          </FillButton>
        </PoleStagger>
      </div>
    </div>
  );
}
