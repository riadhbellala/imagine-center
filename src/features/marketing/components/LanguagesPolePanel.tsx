'use client';

import { useState } from 'react';

import { FillButton } from '@/components/motion/FillButton';
import { cn } from '@/lib/utils/cn';

import { PolePhoto } from './PolePhoto';
import type { LanguagesPoleContent } from './PolesCards';
import { PoleStagger } from './PoleStagger';

interface LanguagesPolePanelProps {
  content: LanguagesPoleContent;
  fallbackLabel: string;
}

/**
 * Expanded "Cours de langues", editorial: title, one sentence, three facts on hairlines,
 * the five languages as quiet pills. Hovering / focusing / tapping a language crossfades the
 * photo to it and names it.
 */
export function LanguagesPolePanel({ content, fallbackLabel }: LanguagesPolePanelProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const language = content.languages.find((item) => item.id === selected);

  return (
    <div className="grid gap-2 p-2 pt-0 md:h-full md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] md:pt-2">
      <div className="flex flex-col justify-between gap-10 p-4 md:p-9">
        <div className="flex flex-col gap-7">
          <div className="flex flex-col gap-4">
            <PoleStagger index={0}>
              <h3 className="hidden text-h2 tracking-[-0.03em] md:block">{content.title}</h3>
            </PoleStagger>
            <PoleStagger index={1}>
              <p className="max-w-[34ch] text-body-lg text-ink-600">{content.description}</p>
            </PoleStagger>
          </div>
          <PoleStagger index={2}>
            <ul className="grid grid-cols-3 gap-4">
              {content.facts.map((fact) => (
                <li key={fact} className="border-t border-ink-900/15 pt-3 text-small text-ink-900">
                  {fact}
                </li>
              ))}
            </ul>
          </PoleStagger>
          <PoleStagger index={3}>
            <ul
              className="flex flex-wrap gap-2"
              onPointerLeave={() => setSelected(null)}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setSelected(null);
              }}
            >
              {content.languages.map((item) => {
                const on = item.id === selected;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onPointerEnter={() => setSelected(item.id)}
                      onFocus={() => setSelected(item.id)}
                      onClick={() => setSelected(on ? null : item.id)}
                      className={cn(
                        'inline-flex h-10 items-center rounded-pill border px-4 text-small focus-ring transition-[background-color,border-color,color] duration-[450ms] ease-out outline-none active:scale-[0.97]',
                        on
                          ? 'border-ink-900 bg-ink-900 text-surface'
                          : 'border-ink-900/15 text-ink-900 hover:border-ink-900/50',
                      )}
                    >
                      {item.name}
                    </button>
                  </li>
                );
              })}
            </ul>
          </PoleStagger>
        </div>
        <PoleStagger index={4}>
          <FillButton href={content.cta.href} arrow>
            {content.cta.label}
          </FillButton>
        </PoleStagger>
      </div>

      <PoleStagger index={1} className="max-md:order-first md:h-full">
        <PolePhoto
          photoKey={language?.id ?? 'pole'}
          image={language?.image ?? content.image}
          alt={language ? language.name : content.imageAlt}
          caption={language?.name}
          fallbackLabel={fallbackLabel}
          sizes="(min-width: 768px) 360px, 100vw"
          className="aspect-[16/10] md:aspect-auto md:h-full"
        />
      </PoleStagger>
    </div>
  );
}
