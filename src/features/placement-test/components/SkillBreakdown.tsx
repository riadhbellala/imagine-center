'use client';

import * as m from 'motion/react-m';
import { useLocale } from 'next-intl';

import { getDirection } from '@/i18n/routing';
import { EASE_OUT } from '@/lib/config/motion';

import type { Skill } from '../lib/questions';
import type { SkillScore } from '../lib/scoring';

interface SkillBreakdownProps {
  title: string;
  skills: Array<{ id: Skill; label: string; score: SkillScore }>;
  instant: boolean;
  /** Seconds before the first bar fills. */
  delay: number;
}

/** Three horizontal bars filling with a stagger; values shown as "x/y". */
export function SkillBreakdown({ title, skills, instant, delay }: SkillBreakdownProps) {
  const rtl = getDirection(useLocale()) === 'rtl';
  return (
    <section aria-label={title} className="flex flex-col gap-4">
      <h3 className="text-h4">{title}</h3>
      <dl className="flex flex-col gap-4">
        {skills.map((skill, index) => {
          const ratio = skill.score.total === 0 ? 0 : skill.score.correct / skill.score.total;
          return (
            <div key={skill.id} className="flex flex-col gap-2">
              <div className="flex items-baseline justify-between gap-4 text-small">
                <dt className="text-ink-900">{skill.label}</dt>
                <dd className="text-ink-600 tabular-nums" dir="ltr">
                  {skill.score.correct}/{skill.score.total}
                </dd>
              </div>
              <div aria-hidden="true" className="h-2 overflow-hidden rounded-pill bg-surface-inset">
                <m.div
                  className="h-full rounded-pill bg-brand"
                  style={{ transformOrigin: rtl ? 'right' : 'left' }}
                  initial={{ scaleX: instant ? ratio : 0 }}
                  animate={{ scaleX: ratio }}
                  transition={
                    instant
                      ? { duration: 0 }
                      : { duration: 0.7, delay: delay + index * 0.12, ease: EASE_OUT }
                  }
                />
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
