'use client';

import { Gauge, ListChecks, Timer } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { BrandCurve } from '@/components/motion/BrandCurve';
import { FillButton } from '@/components/motion/FillButton';
import { Reveal } from '@/components/motion/Reveal';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';

const LANGUAGES = ['english', 'french', 'german', 'spanish', 'turkish'] as const;
const LANG_CODE = {
  english: 'en',
  french: 'fr',
  german: 'de',
  spanish: 'es',
  turkish: 'tr',
} as const;

interface IntroScreenProps {
  /** Where the visitor stopped (1-based), when a test was left mid-way. */
  resumeAt: number | null;
  total: number;
  onStart: () => void;
  onRestart: () => void;
}

/** Intro: heading, test language (English live, others soon), facts, skills, start. */
export function IntroScreen({ resumeAt, total, onStart, onRestart }: IntroScreenProps) {
  const t = useTranslations('placementTest.intro');
  const ts = useTranslations('placementTest.skills');

  return (
    <div className="relative isolate flex flex-col gap-10">
      <BrandCurve
        variant="b"
        mode="mount"
        className="-end-[30%] -top-[12%] h-[45%] w-[150%] text-brand/[0.13]"
      />
      <RevealHeading as="h1" muted={t('muted')} strong={t('strong')} />

      <Reveal delay={0.25} className="flex flex-col gap-3">
        <span className="text-small font-medium text-ink-900">{t('languageLabel')}</span>
        <div
          role="radiogroup"
          aria-label={t('languageLabel')}
          className="flex w-full gap-1 overflow-x-auto rounded-pill bg-surface-inset p-1"
        >
          {LANGUAGES.map((language) => {
            const active = language === 'english';
            const pill = (
              <span
                role="radio"
                aria-checked={active}
                aria-disabled={!active}
                tabIndex={active ? 0 : -1}
                lang={LANG_CODE[language]}
                className={cn(
                  'inline-flex h-10 shrink-0 items-center gap-2 rounded-pill px-4 text-small focus-ring outline-none',
                  active ? 'bg-ink-900 text-surface' : 'cursor-not-allowed text-ink-600',
                )}
              >
                {t(`languages.${language}`)}
                {active ? null : (
                  <span className="inline-flex h-5 items-center rounded-pill bg-surface px-2 text-[0.6875rem] text-ink-600">
                    {t('soon')}
                  </span>
                )}
              </span>
            );
            return active ? (
              <span key={language}>{pill}</span>
            ) : (
              <Tooltip key={language}>
                <TooltipTrigger asChild>{pill}</TooltipTrigger>
                <TooltipContent>{t('soonTooltip')}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      </Reveal>

      <Reveal delay={0.35}>
        <ul className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: ListChecks, label: t('facts.questions') },
            { icon: Timer, label: t('facts.minutes') },
            { icon: Gauge, label: t('facts.result') },
          ].map(({ icon: Icon, label }) => (
            <li
              key={label}
              className="flex items-center gap-3 rounded-card bg-surface-inset p-4 text-body"
            >
              <Icon className="size-5 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.45} className="flex flex-col gap-3">
        <span className="text-small font-medium text-ink-900">{t('skillsLabel')}</span>
        <ul className="flex flex-wrap gap-2">
          {(['grammar', 'vocabulary', 'reading'] as const).map((skill) => (
            <li
              key={skill}
              className="inline-flex h-9 items-center rounded-pill bg-sky px-4 text-small text-ink-900"
            >
              {ts(skill)}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal delay={0.55} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <FillButton onClick={onStart} arrow>
            {resumeAt ? t('resume') : t('start')}
          </FillButton>
          {resumeAt ? (
            <FillButton variant="ghost" onClick={onRestart}>
              {t('restart')}
            </FillButton>
          ) : null}
          <p className={cn('hidden text-small text-ink-600', !resumeAt && 'md:block')}>
            {t.rich('hint', {
              keys: (chunks) => (
                <kbd className="rounded-input bg-surface-inset px-1.5 py-0.5 text-caption text-ink-900">
                  {chunks}
                </kbd>
              ),
              enter: (chunks) => (
                <kbd className="rounded-input bg-surface-inset px-1.5 py-0.5 text-caption text-ink-900">
                  {chunks}
                </kbd>
              ),
            })}
          </p>
        </div>
        {resumeAt ? (
          <p className="text-small text-ink-900">{t('resumeNote', { n: resumeAt, total })}</p>
        ) : null}
        <p className="text-small text-ink-600">{t('note')}</p>
      </Reveal>
    </div>
  );
}
