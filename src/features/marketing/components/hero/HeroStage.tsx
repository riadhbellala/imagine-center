'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react';
import * as m from 'motion/react-m';
import {
  AnimatePresence,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useLocale } from 'next-intl';

import { FillButton } from '@/components/motion/FillButton';
import { Magnetic } from '@/components/motion/Magnetic';
import { useFinePointer } from '@/components/motion/useFinePointer';
import { getDirection, type AppLocale } from '@/i18n/routing';
import { DURATION, EASE_OUT, SPRING_CONFIG } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';
import { INTL_LOCALE } from '@/lib/utils/format';

import type { HeroPair } from '../../lib/hero-pairs';
import { ArchStage } from './ArchStage';
import { DepartureBoard } from './DepartureBoard';
import { FlightPath } from './FlightPath';
import { LanguagePicker } from './LanguagePicker';

const CYCLE_MS = 3600;
const USER_PAUSE_MS = 10_000;
const INTRO_MS = 2200;
const PIN_QUERY =
  '(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)';

export interface HeroPairView extends HeroPair {
  name: string;
  board: string;
  city: string;
  cta: string;
  announce: string;
  alt: string;
}

interface HeroStageProps {
  /** Server-rendered headline (word-mask reveal). */
  headline: ReactNode;
  paragraph: string;
  pairs: HeroPairView[];
  photo: ImageAsset | null;
  labels: {
    learn: string;
    go: string;
    pick: string;
    pickGroup: string;
    test: string;
    coursesHref: string;
    batna: string;
    photoAlt: string;
    caption: string;
    discover: string;
    discoverHref: string;
    level: string;
    groups: string;
    levels: string;
  };
}

/**
 * The hero's single client orchestrator: the active pair (auto-cycle every 3.6s, paused off
 * screen / tab hidden / hovered / menu open / 10s after a pick), pointer depth, the intro and
 * the desktop pin (scroll: dream → reality).
 */
export function HeroStage({ headline, paragraph, pairs, photo, labels }: HeroStageProps) {
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const reduce = useReducedMotion() ?? false;
  const fine = useFinePointer();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<HTMLSpanElement | null>(null);

  const [active, setActive] = useState(0);
  const [changeKey, setChangeKey] = useState(0);
  const [announce, setAnnounce] = useState('');
  const [skipped, setSkipped] = useState(false);
  const [loadAll, setLoadAll] = useState(false);
  const [pinned, setPinned] = useState(false);
  const state = useRef({ inView: true, hover: false, pausedUntil: 0, introDone: false });

  // Desktop pin (mirrors the CSS `pin:` variant).
  useEffect(() => {
    const media = window.matchMedia(PIN_QUERY);
    const sync = () => setPinned(media.matches);
    const frame = requestAnimationFrame(sync);
    media.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      media.removeEventListener('change', sync);
    };
  }, []);

  // Intro: done after ~2.2s, or skipped by the first scroll / click / key.
  useEffect(() => {
    const done = window.setTimeout(() => {
      state.current.introDone = true;
      setLoadAll(true);
    }, INTRO_MS);
    function skip() {
      if (state.current.introDone) return;
      state.current.introDone = true;
      setSkipped(true);
      setLoadAll(true);
    }
    window.addEventListener('wheel', skip, { once: true, passive: true });
    window.addEventListener('pointerdown', skip, { once: true });
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      window.clearTimeout(done);
      window.removeEventListener('wheel', skip);
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
  }, []);

  // Visibility of the hero.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      state.current.inView = entry?.isIntersecting ?? false;
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const go = useCallback((index: number) => {
    setActive(index);
    setChangeKey((k) => k + 1);
  }, []);

  // Auto-cycle.
  useEffect(() => {
    const id = window.setInterval(() => {
      const s = state.current;
      const menuOpen = document.documentElement.dataset.menu === 'open';
      if (!s.introDone || !s.inView || s.hover || menuOpen || document.hidden) return;
      if (Date.now() < s.pausedUntil) return;
      setActive((current) => (current + 1) % pairs.length);
      setChangeKey((k) => k + 1);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [pairs.length]);

  function pick(index: number) {
    state.current.pausedUntil = Date.now() + USER_PAUSE_MS;
    if (index !== active) go(index);
    const pair = pairs[index];
    if (pair) setAnnounce(pair.announce);
  }

  // Pointer depth (desktop fine pointer only).
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, SPRING_CONFIG.float);
  const py = useSpring(rawY, SPRING_CONFIG.float);
  const depth = fine && !reduce;

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!depth) return;
    const box = event.currentTarget.getBoundingClientRect();
    rawX.set((event.clientX - box.left) / box.width - 0.5);
    rawY.set((event.clientY - box.top) / box.height - 0.5);
  }

  // Scroll: dream → reality (pinned only).
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ['start start', 'end end'] });
  const zero = useMotionValue(0);
  const progress = pinned ? scrollYProgress : zero;
  const startOpacity = useTransform(progress, [0, 0.45], [1, 0]);
  const startY = useTransform(progress, [0, 0.35], [0, -40]);
  const startEvents = useTransform(progress, (v) => (v > 0.4 ? 'none' : 'auto'));

  const pair = pairs[active] ?? pairs[0];
  if (!pair) return null;
  const first = changeKey === 0;
  const instant = reduce || (skipped && first);
  const boardDelay = first ? 700 : 0;

  return (
    <div ref={trackRef} className="relative pin:h-[165svh]">
      <div
        ref={stageRef}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          rawX.set(0);
          rawY.set(0);
        }}
        className="relative pin:sticky pin:top-0 pin:h-svh pin:pt-28 pin:pb-6"
      >
        {/* Blueprint grid. */}
        <m.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-x-6 inset-y-0 blueprint md:-inset-x-10 xl:-inset-x-16"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        />
        <FlightPath
          containerRef={stageRef}
          startRef={markerRef}
          endRef={slotRef}
          flightKey={changeKey}
          delay={first ? 0.9 : 0.25}
          disabled={reduce}
        />

        <div className="relative grid gap-12 lg:h-full lg:grid-cols-12 lg:items-center lg:gap-8">
          <m.div
            className="relative z-[2] flex flex-col gap-6 lg:col-span-7 xl:gap-7"
            style={{ opacity: startOpacity, y: startY, pointerEvents: startEvents }}
          >
            {headline}
            <div
              onPointerEnter={() => (state.current.hover = true)}
              onPointerLeave={() => (state.current.hover = false)}
              className="max-w-[36rem]"
            >
              <DepartureBoard
                learnLabel={labels.learn}
                goLabel={labels.go}
                language={pair.board}
                city={pair.city}
                changeKey={changeKey}
                delay={boardDelay}
                instant={instant}
                wordMode={locale === 'ar'}
                rtl={rtl}
                markerRef={(node) => {
                  markerRef.current = node;
                }}
                batnaLabel={labels.batna}
              />
            </div>
            <div className="pt-3 lg:pt-5">
              <LanguagePicker
                label={labels.pick}
                groupLabel={labels.pickGroup}
                options={pairs.map((p) => ({
                  id: p.id,
                  name: p.name,
                  flag: p.countryCodes[0] ?? 'GB',
                }))}
                value={active}
                onChange={pick}
                delay={reduce ? 0 : 1}
              />
            </div>
            <m.p
              className="max-w-[46ch] text-body-lg text-ink-600"
              initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: DURATION.reveal, delay: reduce ? 0 : 1.2, ease: EASE_OUT }}
            >
              {paragraph}
            </m.p>
            <m.div
              className="flex flex-wrap items-center gap-3"
              initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: DURATION.reveal, delay: reduce ? 0 : 1.3, ease: EASE_OUT }}
            >
              <Magnetic>
                <FillButton href={labels.coursesHref} arrow>
                  <span className="relative inline-grid overflow-hidden">
                    <AnimatePresence initial={false} mode="popLayout">
                      <m.span
                        key={pair.id}
                        className="block whitespace-nowrap"
                        initial={{ y: '110%' }}
                        animate={{ y: '0%' }}
                        exit={{ y: '-110%' }}
                        transition={{
                          duration: DURATION.ui + 0.1,
                          delay: first ? 0 : 1,
                          ease: EASE_OUT,
                        }}
                      >
                        {pair.cta}
                      </m.span>
                    </AnimatePresence>
                  </span>
                </FillButton>
              </Magnetic>
              <FillButton href="/placement-test" variant="outline">
                {labels.test}
              </FillButton>
            </m.div>
          </m.div>

          <div
            className="relative z-[2] lg:col-span-5"
            onPointerEnter={() => (state.current.hover = true)}
            onPointerLeave={() => (state.current.hover = false)}
          >
            {/* The arch slot: only measured; ArchStage draws on top of it. */}
            <div
              ref={slotRef}
              className="relative mx-auto mt-[18%] aspect-[4/5.2] w-[min(100%,17rem)] sm:w-[min(100%,20rem)] lg:mt-[12%] lg:w-[min(100%,22rem)] xl:w-[min(100%,25rem)]"
            />
          </div>
        </div>

        <ArchStage
          stageRef={stageRef}
          slotRef={slotRef}
          pairs={pairs}
          active={active}
          changeKey={changeKey}
          swapDelay={0.85}
          pinned={pinned}
          progress={progress}
          px={depth ? px : zero}
          py={depth ? py : zero}
          reduce={reduce}
          photo={photo}
          intlLocale={INTL_LOCALE[locale]}
          loadAll={loadAll}
          rtl={rtl}
          labels={{
            photoAlt: labels.photoAlt,
            caption: labels.caption,
            discover: labels.discover,
            discoverHref: labels.discoverHref,
            level: labels.level,
            groups: labels.groups,
            levels: labels.levels,
            from: 'ALG',
          }}
        />

        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}
