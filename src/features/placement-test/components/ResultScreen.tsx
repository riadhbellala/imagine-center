'use client';

import { useEffect, useRef, useState } from 'react';
import { MessageCircle, RotateCcw } from 'lucide-react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';
import { useLocale, useTranslations } from 'next-intl';

import { BrandCurve } from '@/components/motion/BrandCurve';
import { FillButton } from '@/components/motion/FillButton';
import { RevealHeading } from '@/components/motion/RevealHeading';
import { BookingForm } from '@/features/booking/components/BookingForm';
import { siteConfig } from '@/lib/config/site';
import { DURATION, EASE_OUT } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';

import type { TestResult } from '../lib/scoring';
import { LevelRing } from './LevelRing';
import { RecommendedCourse } from './RecommendedCourse';
import { SkillBreakdown } from './SkillBreakdown';

interface ResultScreenProps {
  result: TestResult;
  courseImage: ImageAsset | null;
  courseTags: string[];
  onRestart: () => void;
}

/**
 * The peak moment (~1.6s, skippable by any click): ring + stamp + count-up → level name →
 * skill bars → recommended course. Then the booking card, pre-filled with the course.
 */
export function ResultScreen({ result, courseImage, courseTags, onRestart }: ResultScreenProps) {
  const t = useTranslations('placementTest.result');
  const ts = useTranslations('placementTest.skills');
  const ti = useTranslations('home.images');
  const locale = useLocale();
  const reduce = useReducedMotion() ?? false;
  const intlLocale = locale === 'ar' ? 'ar-DZ-u-nu-latn' : 'fr-DZ';
  const headingRef = useRef<HTMLDivElement>(null);
  const [instant, setInstant] = useState(false);
  const [settled, setSettled] = useState(false);
  const skip = instant || reduce;

  useEffect(() => {
    headingRef.current?.querySelector('h1')?.focus({ preventScroll: true });
    const timer = window.setTimeout(() => setSettled(true), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  const level = result.level;
  const courseName = t('courseName', { level });
  const whatsappHref = `${siteConfig.whatsappUrl}?text=${encodeURIComponent(
    t('whatsappMessage', { level, score: result.scorePercent }),
  )}`;

  const appear = (delay: number) =>
    skip
      ? { initial: false as const, animate: { opacity: 1 } }
      : {
          initial: { opacity: 0, y: 16, filter: 'blur(8px)' },
          animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
          transition: { duration: DURATION.reveal, delay, ease: EASE_OUT },
        };

  return (
    <div className="flex flex-col gap-3">
      <section
        aria-labelledby="result-title"
        onClickCapture={() => {
          if (!settled && !instant) setInstant(true);
        }}
        className="relative isolate overflow-clip rounded-sheet bg-surface p-6 md:p-12"
      >
        <BrandCurve
          variant="c"
          mode="mount"
          className="-start-[20%] top-[2%] h-[32%] w-[140%] text-brand/[0.13]"
        />
        <div key={instant ? 'instant' : 'play'} className="flex flex-col gap-10">
          <div className="flex flex-col items-start gap-8 sm:flex-row sm:items-center">
            <LevelRing
              level={level}
              scorePercent={result.scorePercent}
              intlLocale={intlLocale}
              instant={skip}
            />
            <m.div ref={headingRef} className="flex flex-col gap-3" {...appear(0.9)}>
              <h1 id="result-title" tabIndex={-1} className="text-h1 outline-none">
                <span className="block text-ink-400">{t('eyebrow')}</span>
                <span className="block">{t(`levels.${level}.name`)}</span>
              </h1>
              <p className="max-w-[40ch] text-body-lg text-ink-600">
                {t(`levels.${level}.description`)}
              </p>
              <p className="text-small text-ink-600 tabular-nums">
                {t('correct', { correct: result.correctCount, total: 10 })}
              </p>
            </m.div>
          </div>

          <SkillBreakdown
            title={t('skillsTitle')}
            instant={skip}
            delay={1.1}
            skills={(['grammar', 'vocabulary', 'reading'] as const).map((id) => ({
              id,
              label: ts(id),
              score: result.perSkill[id],
            }))}
          />

          <m.div {...appear(1.4)}>
            <RecommendedCourse
              label={t('courseLabel')}
              name={courseName}
              tags={courseTags}
              cta={t('courseCta')}
              href="/#langues"
              image={courseImage}
              fallbackLabel={ti('placeholder')}
            />
          </m.div>

          <m.div {...appear(1.55)} className="flex flex-col gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <FillButton
                href={whatsappHref}
                external
                variant="dark"
                icon={<MessageCircle className="size-5" strokeWidth={1.75} aria-hidden="true" />}
              >
                {t('whatsapp')}
              </FillButton>
              <FillButton
                variant="ghost"
                onClick={onRestart}
                icon={<RotateCcw className="size-4" strokeWidth={1.75} aria-hidden="true" />}
              >
                {t('restart')}
              </FillButton>
            </div>
            <p className="text-small text-ink-600">{t('note')}</p>
          </m.div>
        </div>
      </section>

      <section
        aria-labelledby="result-booking-title"
        className="relative isolate overflow-clip rounded-sheet bg-surface p-6 md:p-12"
      >
        <BrandCurve variant="a" className="-end-[20%] top-0 h-[30%] w-[120%] text-brand/[0.13]" />
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <RevealHeading
              id="result-booking-title"
              size="h1"
              muted={t('bookMuted')}
              strong={t('bookStrong')}
            />
            <p className="max-w-[44ch] text-body-lg text-ink-600">{t('bookText')}</p>
          </div>
          <BookingForm defaultPole="languages" defaultInterest={courseName} />
        </div>
      </section>
    </div>
  );
}
