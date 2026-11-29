'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';

import { SPRING } from '@/lib/config/motion';
import type { PersonaKey } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import { usePortal } from '../lib/portal-context';

const PERSONAS: PersonaKey[] = ['languages', 'abroad'];

/** Demo persona toggle: "Yasmine Langues / Karim Étranger" with the ink pill (layoutId). */
export function PersonaSwitch({ className }: { className?: string }) {
  const t = useTranslations('portal.presentation');
  const { persona, setPersona } = usePortal();
  const uid = useId();

  return (
    <div
      role="radiogroup"
      aria-label={t('personaLabel')}
      className={cn(
        'inline-flex h-11 items-center gap-0.5 rounded-pill bg-surface p-1 shadow-soft',
        className,
      )}
    >
      {PERSONAS.map((key) => {
        const active = key === persona;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => {
              if (!active) setPersona(key);
            }}
            className={cn(
              'relative isolate inline-flex h-full flex-1 items-center justify-center gap-1.5 rounded-pill px-3.5 text-small whitespace-nowrap focus-ring transition-[color,scale] duration-ui outline-none active:scale-[0.97]',
              active ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
            )}
          >
            {active ? (
              <m.span
                layoutId={`${uid}-persona`}
                transition={SPRING.snappy}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
              />
            ) : null}
            <span className="font-medium">{t(`personas.${key}.name`)}</span>
            <span className={active ? 'text-surface/60' : 'text-ink-400'}>
              {t(`personas.${key}.role`)}
            </span>
          </button>
        );
      })}
    </div>
  );
}
