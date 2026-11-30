'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';

import { FillButton } from '@/components/motion/FillButton';
import { DURATION, EASE_OUT, SPRING } from '@/lib/config/motion';
import type { Overview } from '@/lib/data';
import { cn } from '@/lib/utils/cn';

import { DashCard } from './DashCard';

const NEXT: Record<string, string> = { A1: 'A2', A2: 'B1', B1: 'B2', B2: 'C1', C1: 'C2', C2: 'C2' };

interface NextLevelListProps {
  students: Overview['nextLevel'];
  className?: string;
  /** Render without the card (inside a Disclosure). */
  bare?: boolean;
}

/**
 * Students finishing their level. "Inscrire" morphs to a check, the row leaves with a layout
 * animation, and the toast offers "Annuler" to put it back (demo only).
 */
export function NextLevelList({ students, className, bare = false }: NextLevelListProps) {
  const t = useTranslations('dashboard.overview.nextLevel');
  const tl = useTranslations('home.languageNames');
  const reduce = useReducedMotion() ?? false;
  const [enrolled, setEnrolled] = useState<string[]>([]);
  const [confirming, setConfirming] = useState<string | null>(null);

  const visible = students.filter((student) => !enrolled.includes(student.id));

  function enroll(student: Overview['nextLevel'][number]) {
    setConfirming(student.id);
    const level = `${tl(student.languageId)} ${NEXT[student.level]}`;
    window.setTimeout(
      () => {
        setConfirming(null);
        setEnrolled((prev) => [...prev, student.id]);
        toast(t('toast', { name: student.name, level }), {
          action: {
            label: t('undo'),
            onClick: () => setEnrolled((prev) => prev.filter((id) => id !== student.id)),
          },
        });
      },
      reduce ? 0 : 650,
    );
  }

  return (
    <DashCard
      title={bare ? undefined : t('title')}
      description={bare ? undefined : t('description')}
      className={cn(bare && 'bg-transparent p-0 shadow-none md:p-0', className)}
    >
      {visible.length === 0 ? (
        <p className="py-6 text-small text-ink-600">{t('empty')}</p>
      ) : (
        <ul className="flex flex-col">
          <AnimatePresence initial={false}>
            {visible.map((student) => {
              const ratio = student.sessionsDone / student.totalSessions;
              const done = confirming === student.id;
              return (
                <m.li
                  key={student.id}
                  layout
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{
                    opacity: 0,
                    height: 0,
                    transition: { duration: DURATION.ui, ease: EASE_OUT },
                  }}
                  transition={SPRING.smooth}
                  className="overflow-hidden"
                >
                  <div className="flex flex-wrap items-center gap-4 border-b border-line py-3.5">
                    <span
                      aria-hidden="true"
                      className="inline-flex size-10 shrink-0 items-center justify-center rounded-pill bg-sky text-small font-medium text-brand"
                    >
                      {student.initials}
                    </span>
                    <span className="flex min-w-[min(100%,13rem)] flex-1 flex-col gap-1.5">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate text-body font-medium text-ink-900">
                          {student.name}
                        </span>
                        <span className="shrink-0 text-small text-ink-600 tabular-nums">
                          {t('sessions', {
                            done: student.sessionsDone,
                            total: student.totalSessions,
                          })}
                        </span>
                      </span>
                      <span className="flex items-center gap-3">
                        <span className="shrink-0 text-small text-ink-600">
                          {tl(student.languageId)} {student.level}
                        </span>
                        <span
                          aria-hidden="true"
                          className="h-1.5 flex-1 overflow-hidden rounded-pill bg-surface-inset"
                        >
                          <span
                            className="block h-full rounded-pill bg-brand"
                            style={{ width: `${ratio * 100}%` }}
                          />
                        </span>
                      </span>
                    </span>
                    <span className="relative inline-flex">
                      <AnimatePresence mode="popLayout" initial={false}>
                        {done ? (
                          <m.span
                            key="done"
                            initial={{ scale: 0.6, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={SPRING.snappy}
                            className="inline-flex h-10 items-center gap-2 rounded-pill bg-success-tint px-4 text-small font-medium text-success-ink"
                            role="status"
                          >
                            <Check className="size-4" strokeWidth={2} aria-hidden="true" />
                            {t('done')}
                          </m.span>
                        ) : (
                          <m.span
                            key="cta"
                            exit={{
                              scale: 0.9,
                              opacity: 0,
                              transition: { duration: DURATION.micro },
                            }}
                          >
                            <FillButton
                              variant="outline"
                              size="md"
                              onClick={() => enroll(student)}
                              className={cn(confirming !== null && 'pointer-events-none')}
                            >
                              {t('cta')}
                            </FillButton>
                          </m.span>
                        )}
                      </AnimatePresence>
                    </span>
                  </div>
                </m.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </DashCard>
  );
}
