'use client';

import { useEffect, useRef, useState } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion, type Variants } from 'motion/react';
import { useRouter as useNextRouter } from 'next/navigation';
import { useLocale, useTranslations } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { Logo } from '@/components/shared/Logo';
import { Link, useRouter } from '@/i18n/navigation';
import { getDirection } from '@/i18n/routing';
import { DURATION, SPRING } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';

import { QUESTIONS } from '../lib/questions';
import { computeResult } from '../lib/scoring';
import { RESULT_KEY, useTestMachine, write } from '../lib/test-machine';
import { IntroScreen } from './IntroScreen';
import { ProgressHeader } from './ProgressHeader';
import { QuestionScreen } from './QuestionScreen';
import { QuitDialog } from './QuitDialog';
import { ResultScreen } from './ResultScreen';

interface TestShellProps {
  courseImage: ImageAsset | null;
  courseTags: string[];
}

/**
 * Focus-mode shell: minimal top bar (logo · progress · quit) and one screen at a time.
 * Screens slide direction-aware (next → enters from the end side; back → reversed; mirrored in RTL).
 */
export function TestShell({ courseImage, courseTags }: TestShellProps) {
  const t = useTranslations('placementTest');
  const [state, dispatch] = useTestMachine(QUESTIONS.length);
  const reduce = useReducedMotion() ?? false;
  const rtl = getDirection(useLocale()) === 'rtl';
  const router = useRouter();
  const nextRouter = useNextRouter();
  const locale = useLocale();
  const quitRef = useRef<HTMLDivElement>(null);
  /** Where the visitor wants to go while a test is running: a URL, or "back" (browser history). */
  const [leaveTarget, setLeaveTarget] = useState<string | null>(null);
  const leavingRef = useRef(false);
  const inTest = state.phase === 'question';

  const total = QUESTIONS.length;
  const question = QUESTIONS[state.index];
  const result = state.phase === 'result' ? computeResult(QUESTIONS, state.answers) : null;
  const resumeAt =
    state.phase === 'intro' && state.answers.some((answer) => answer != null)
      ? state.index + 1
      : null;

  /*
   * Leave guard while a question is on screen:
   * - any same-origin link (logo, demo switcher…) is intercepted → confirm dialog;
   * - the browser Back button is caught with a guard history entry → confirm dialog;
   * - reload / close tab / external navigation → the browser's own "leave site?" prompt.
   */
  useEffect(() => {
    if (!inTest) return;
    leavingRef.current = false;

    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = (event.target as Element | null)?.closest('a');
      if (!anchor || anchor.target === '_blank' || anchor.hasAttribute('download')) return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      event.preventDefault();
      event.stopPropagation();
      setLeaveTarget(url.pathname + url.search + url.hash);
    }

    function onBeforeUnload(event: BeforeUnloadEvent) {
      if (leavingRef.current) return;
      event.preventDefault();
      event.returnValue = '';
    }

    function onPopState() {
      if (leavingRef.current) return;
      // Stay on the test (re-arm the guard entry) and ask first.
      window.history.pushState(
        { ...window.history.state, imagineGuard: true },
        '',
        window.location.href,
      );
      setLeaveTarget('back');
    }

    if (!window.history.state?.imagineGuard) {
      window.history.pushState(
        { ...window.history.state, imagineGuard: true },
        '',
        window.location.href,
      );
    }
    document.addEventListener('click', onClick, true);
    window.addEventListener('beforeunload', onBeforeUnload);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick, true);
      window.removeEventListener('beforeunload', onBeforeUnload);
      window.removeEventListener('popstate', onPopState);
      // Test ended normally (result / back to intro): drop the guard entry so Back isn't "stuck".
      if (!leavingRef.current && window.history.state?.imagineGuard) window.history.back();
    };
  }, [inTest]);

  function leave() {
    const target = leaveTarget;
    leavingRef.current = true;
    setLeaveTarget(null);
    if (target === 'back') window.history.go(-2);
    else if (target) nextRouter.push(target);
  }

  // Persist the result for the dashboard. TODO: save to Supabase "placement_results".
  useEffect(() => {
    if (state.phase !== 'result' || !state.completedAt) return;
    const computed = computeResult(QUESTIONS, state.answers);
    write(RESULT_KEY, { ...computed, language: 'english', completedAt: state.completedAt });
  }, [state.phase, state.completedAt, state.answers]);

  // Bring each new screen into view on phones.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [state.phase, state.index, reduce]);

  const sign = rtl ? -1 : 1;
  const screen: Variants = {
    enter: (direction: number) =>
      reduce ? { opacity: 0 } : { opacity: 0, x: 72 * direction * sign, filter: 'blur(6px)' },
    center: { opacity: 1, x: 0, filter: 'blur(0px)' },
    exit: (direction: number) =>
      reduce
        ? { opacity: 0 }
        : {
            opacity: 0,
            x: -72 * direction * sign,
            filter: 'blur(6px)',
            transition: { duration: DURATION.ui },
          },
  };

  function restart() {
    write(RESULT_KEY, null);
    dispatch({ type: 'RESTART' });
  }

  function quit() {
    if (inTest) setLeaveTarget(`/${locale}`);
    else router.push('/');
  }

  const screenKey = state.phase === 'question' ? `q-${state.index}` : state.phase;

  return (
    <div className="flex min-h-dvh flex-col gap-4 p-2 pb-16 md:p-3">
      <header className="sticky top-2 z-40 grid grid-cols-[auto_1fr_auto] items-center gap-4 px-2 py-2 md:top-3">
        <Link
          href="/"
          aria-label={t('topbar.home')}
          className="inline-flex h-12 items-center rounded-pill bg-surface px-4 focus-ring outline-none"
        >
          <Logo />
        </Link>
        <div className="flex justify-center">
          {state.phase === 'question' && question ? (
            <ProgressHeader
              current={state.index + 1}
              total={total}
              skill={t(`skills.${question.skill}`)}
            />
          ) : null}
        </div>
        <div ref={quitRef}>
          <FillButton variant="ghost" size="md" onClick={quit} className="bg-surface">
            {t('topbar.quit')}
          </FillButton>
        </div>
      </header>

      <p aria-live="polite" className="sr-only">
        {state.phase === 'question' ? t('question.live', { n: state.index + 1, total }) : ''}
      </p>

      <main id="main" className="relative mx-auto w-full max-w-[680px]">
        <AnimatePresence mode="popLayout" custom={state.direction} initial={false}>
          <m.div
            key={screenKey}
            custom={state.direction}
            variants={screen}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: SPRING.smooth,
              opacity: { duration: DURATION.ui },
              filter: { duration: DURATION.ui },
            }}
          >
            {state.phase === 'intro' ? (
              <div className="relative isolate overflow-clip rounded-sheet bg-surface p-6 md:p-12">
                <IntroScreen
                  resumeAt={resumeAt}
                  total={total}
                  onStart={() => dispatch({ type: 'START' })}
                  onRestart={restart}
                />
              </div>
            ) : null}
            {state.phase === 'question' && question ? (
              <div className="rounded-sheet bg-surface p-6 md:p-12">
                <QuestionScreen
                  question={question}
                  index={state.index}
                  total={total}
                  selected={state.answers[state.index] ?? null}
                  onSelect={(option) => dispatch({ type: 'ANSWER', option })}
                  onNext={() => dispatch({ type: 'NEXT' })}
                  onBack={() => dispatch({ type: 'BACK' })}
                />
              </div>
            ) : null}
            {result ? (
              <ResultScreen
                result={result}
                courseImage={courseImage}
                courseTags={courseTags}
                onRestart={restart}
              />
            ) : null}
          </m.div>
        </AnimatePresence>
      </main>

      <QuitDialog
        open={leaveTarget !== null}
        onOpenChange={(open) => {
          if (!open) setLeaveTarget(null);
        }}
        onConfirm={leave}
        originRef={quitRef}
      />
    </div>
  );
}
