'use client';

import { useEffect, useRef, type KeyboardEvent } from 'react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { DURATION, EASE_OUT } from '@/lib/config/motion';

import type { Question } from '../lib/questions';
import { OptionButton } from './OptionButton';

const LETTERS = ['A', 'B', 'C', 'D'] as const;

interface QuestionScreenProps {
  question: Question;
  index: number;
  total: number;
  selected: number | null;
  onSelect: (option: number) => void;
  onNext: () => void;
  onBack: () => void;
}

/**
 * One question per screen. English content stays LTR (dir="ltr", lang="en") inside the
 * mirrored UI. Keyboard: A–D or 1–4 select, arrows move within the group, Enter continues.
 * No right/wrong feedback (placement tests don't reveal answers).
 */
export function QuestionScreen({
  question,
  index,
  total,
  selected,
  onSelect,
  onNext,
  onBack,
}: QuestionScreenProps) {
  const t = useTranslations('placementTest');
  const headingRef = useRef<HTMLHeadingElement>(null);
  const optionRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const isLast = index === total - 1;
  const headingId = `question-${question.id}`;

  // Move focus to the question for keyboard and screen-reader users.
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    function onKey(event: globalThis.KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, [role="dialog"]')) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      const letter = ['a', 'b', 'c', 'd'].indexOf(key);
      const digit = ['1', '2', '3', '4'].indexOf(key);
      const option = letter >= 0 ? letter : digit;
      if (option >= 0) {
        event.preventDefault();
        onSelect(option);
        optionRefs.current[option]?.focus({ preventScroll: true });
      } else if (key === 'enter' && selected != null && !target?.closest('button, a')) {
        event.preventDefault();
        onNext();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSelect, onNext, selected]);

  function onOptionKey(event: KeyboardEvent<HTMLButtonElement>, option: number) {
    const keys: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
    };
    const step = keys[event.key];
    if (step) {
      event.preventDefault();
      const next = (option + step + LETTERS.length) % LETTERS.length;
      onSelect(next);
      optionRefs.current[next]?.focus();
    } else if (event.key === 'Enter' && selected != null) {
      event.preventDefault();
      onNext();
    }
  }

  const skill = t(`skills.${question.skill}`);

  return (
    <div className="flex flex-col gap-8">
      <div dir="ltr" lang="en" className="flex flex-col gap-5 text-start">
        <span className="text-caption text-ink-600" dir="auto" lang="">
          {skill}
        </span>
        {question.passage ? (
          <figure className="flex flex-col gap-2 rounded-card bg-surface-inset p-5">
            <figcaption className="text-caption text-ink-600" dir="auto" lang="">
              {t('question.passageLabel')}
            </figcaption>
            <p className="text-body text-ink-900">{question.passage}</p>
          </figure>
        ) : null}
        <h2 ref={headingRef} id={headingId} tabIndex={-1} className="text-h3 outline-none">
          {question.prompt}
        </h2>
        <div role="radiogroup" aria-labelledby={headingId} className="flex flex-col gap-2.5">
          {question.options.map((option, optionIndex) => (
            <m.div
              key={option}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: DURATION.ui,
                delay: 0.08 + optionIndex * 0.04,
                ease: EASE_OUT,
              }}
            >
              <OptionButton
                buttonRef={(node) => {
                  optionRefs.current[optionIndex] = node;
                }}
                letter={LETTERS[optionIndex]}
                label={option}
                selected={selected === optionIndex}
                tabbable={selected == null ? optionIndex === 0 : selected === optionIndex}
                onSelect={() => onSelect(optionIndex)}
                onKeyDown={(event) => onOptionKey(event, optionIndex)}
              />
            </m.div>
          ))}
        </div>
      </div>

      <div className="sticky bottom-2 z-10 -mx-2 flex items-center justify-between gap-3 rounded-pill bg-surface p-2 md:static md:mx-0 md:p-0">
        <FillButton variant="ghost" onClick={onBack}>
          {t('question.back')}
        </FillButton>
        <FillButton onClick={onNext} disabled={selected == null} arrow>
          {isLast ? t('question.seeResult') : t('question.next')}
        </FillButton>
      </div>
    </div>
  );
}
