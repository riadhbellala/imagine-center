'use client';

import { useEffect, useState, type RefObject } from 'react';
import Image from 'next/image';
import * as m from 'motion/react-m';
import {
  AnimatePresence,
  animate,
  useMotionValue,
  useTransform,
  type MotionValue,
} from 'motion/react';

import { FillButton } from '@/components/motion/FillButton';
import { LevelRing } from '@/features/placement-test/components/LevelRing';
import { DURATION, EASE_OUT, SPRING } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';

import type { HeroPair } from '../../lib/hero-pairs';
import { SkylineArt } from '../SkylineArt';
import { HeroFragment } from './HeroFragment';

interface Box {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Rects {
  arch: Box;
  /** Final window (pinned): the stage box minus its vertical padding. */
  target: Box;
  stageW: number;
  stageH: number;
}

interface ArchStageProps {
  stageRef: RefObject<HTMLElement | null>;
  slotRef: RefObject<HTMLElement | null>;
  pairs: Array<HeroPair & { alt: string }>;
  active: number;
  changeKey: number;
  /** Seconds after a change before the landmark swaps (after the city row flips). */
  swapDelay: number;
  pinned: boolean;
  /** Scroll progress of the pinned hero (0 → 1). */
  progress: MotionValue<number>;
  /** Pointer position over the stage, −0.5 → 0.5. */
  px: MotionValue<number>;
  py: MotionValue<number>;
  reduce: boolean;
  photo: ImageAsset | null;
  labels: {
    photoAlt: string;
    caption: string;
    discover: string;
    discoverHref: string;
    level: string;
    groups: string;
    levels: string;
    from: string;
  };
  intlLocale: string;
  /** Extra landmarks mount after the intro (lazy preload). */
  loadAll: boolean;
  rtl: boolean;
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * The arch window. One absolutely-positioned layer covers the stage; its clip-path is built
 * from the measured arch slot: the intro opens it from the bottom, and (pinned, desktop) the
 * scroll interpolates it to a full-width 40px-rounded window — clip-path only, no layout.
 * The landmark and the floating fragments sit on top, positioned on the same measured box.
 */
export function ArchStage({
  stageRef,
  slotRef,
  pairs,
  active,
  changeKey,
  swapDelay,
  pinned,
  progress,
  px,
  py,
  reduce,
  photo,
  labels,
  intlLocale,
  loadAll,
  rtl,
}: ArchStageProps) {
  const [rects, setRects] = useState<Rects | null>(null);
  const rectsMv = useMotionValue<Rects | null>(null);
  const open = useMotionValue(reduce ? 1 : 0);
  const still = useMotionValue(0);
  const morph = pinned ? progress : still;

  useEffect(() => {
    const stage = stageRef.current;
    const slot = slotRef.current;
    if (!stage || !slot) return;
    function measure() {
      if (!stage || !slot) return;
      const s = stage.getBoundingClientRect();
      const a = slot.getBoundingClientRect();
      const style = getComputedStyle(stage);
      const pt = parseFloat(style.paddingTop) || 0;
      const pb = parseFloat(style.paddingBottom) || 0;
      const next: Rects = {
        arch: { top: a.top - s.top, left: a.left - s.left, width: a.width, height: a.height },
        target: { top: pt, left: 0, width: s.width, height: s.height - pt - pb },
        stageW: s.width,
        stageH: s.height,
      };
      rectsMv.set(next);
      setRects(next);
    }
    const frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    observer.observe(slot);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [stageRef, slotRef, rectsMv]);

  useEffect(() => {
    if (reduce) return;
    const controls = animate(open, 1, { ...SPRING.smooth, delay: 0.3 });
    return () => controls.stop();
  }, [open, reduce]);

  // 0.2 → 0.8 of the scroll: arch → full window.
  const t = useTransform(morph, [0.2, 0.8], [0, 1], { clamp: true });
  const clipPath = useTransform((): string => {
    const o = open.get();
    const k = t.get();
    const r = rectsMv.get();
    if (!r) return 'inset(100% 0 0 0)';
    const { arch, target, stageW, stageH } = r;
    const top = lerp(arch.top, target.top, k);
    const left = lerp(arch.left, target.left, k);
    const width = lerp(arch.width, target.width, k);
    const height = lerp(arch.height, target.height, k);
    const openTop = top + (1 - o) * height;
    const right = stageW - (left + width);
    const bottom = stageH - (top + height);
    const rTop = lerp(arch.width / 2, 40, k);
    return `inset(${openTop}px ${right}px ${bottom}px ${left}px round ${rTop}px ${rTop}px 40px 40px)`;
  });

  // Depth: arch back, landmark forward, fragments in between.
  const archX = useTransform(px, (v) => v * -12);
  const landX = useTransform(px, (v) => v * 24);
  const landY = useTransform(py, (v) => v * 12);
  const fragX = useTransform(px, (v) => v * 28);
  const fragY = useTransform(py, (v) => v * 20);
  const rotateY = useTransform(px, (v) => v * 8);
  const rotateX = useTransform(py, (v) => v * -8);

  // Scroll morph (pinned only).
  const landmarkOpacity = useTransform(morph, [0.2, 0.5], [1, 0]);
  const landmarkScale = useTransform(morph, [0.2, 0.5], [1, 0.86]);
  const fragOpacity = useTransform(morph, [0, 0.3], [1, 0]);
  const fragSpread = useTransform(morph, [0, 0.35], [0, 60]);
  const skyOpacity = useTransform(morph, [0.2, 0.45], [1, 0]);
  const photoOpacity = useTransform(morph, [0.35, 0.7], [0, 1]);
  const photoScale = useTransform(morph, [0.35, 1], [1.15, 1]);
  const captionOpacity = useTransform(morph, [0.72, 0.9], [0, 1]);
  const captionY = useTransform(morph, [0.72, 0.9], [16, 0]);
  const captionEvents = useTransform(morph, (v) => (v > 0.8 ? 'auto' : 'none'));

  const pair = pairs[active] ?? pairs[0];
  if (!pair) return null;
  const arch = rects?.arch;

  return (
    <div aria-hidden={false} className="pointer-events-none absolute inset-0 z-[1]">
      {/* Window layer (clip-path morph). */}
      <m.div className="absolute inset-0" style={{ clipPath, x: reduce || pinned ? 0 : archX }}>
        <div className="absolute inset-0 tile-deep" />
        {arch ? (
          <m.div
            className="absolute text-surface/[0.1]"
            style={{
              left: arch.left - arch.width * 0.1,
              width: arch.width * 1.2,
              top: arch.top + arch.height * 0.5,
              height: arch.height * 0.3,
              opacity: skyOpacity,
            }}
          >
            <AnimatePresence initial={false}>
              <m.div
                key={pair.skyline}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: DURATION.slow, delay: swapDelay }}
              >
                <SkylineArt city={pair.skyline} className="size-full" />
              </m.div>
            </AnimatePresence>
          </m.div>
        ) : null}
        <div aria-hidden="true" className="absolute inset-0 grain" />
        {pinned && photo ? (
          <m.div className="absolute inset-0" style={{ opacity: photoOpacity, scale: photoScale }}>
            <Image
              src={photo.src}
              alt={labels.photoAlt}
              fill
              sizes="100vw"
              className="object-cover"
            />
            <span className="absolute inset-0 bg-linear-to-t from-ink-900/60 via-transparent to-transparent" />
          </m.div>
        ) : null}
      </m.div>

      {/* Caption over the photo (end of the morph). */}
      {pinned && rects ? (
        <m.div
          className="absolute flex max-w-xl flex-col items-start gap-4 text-surface"
          style={{
            insetInlineStart: rects.target.left + 40,
            top: rects.target.top + rects.target.height - 170,
            opacity: captionOpacity,
            y: captionY,
            pointerEvents: captionEvents,
          }}
        >
          <p className="text-h2 tracking-[-0.03em]">{labels.caption}</p>
          <FillButton href={labels.discoverHref} variant="light" size="md" arrow>
            {labels.discover}
          </FillButton>
        </m.div>
      ) : null}

      {/* Front group on the arch box: landmark + fragments, tilts toward the pointer. */}
      {arch ? (
        <div
          className="absolute [perspective:1200px]"
          style={{ left: arch.left, top: arch.top, width: arch.width, height: arch.height }}
        >
          <m.div className="relative size-full" style={reduce ? undefined : { rotateX, rotateY }}>
            {/* Landmark: pops 15% above the arch, swaps from the bottom. */}
            <m.div
              className="absolute inset-x-[10%] -top-[15%] bottom-[7%]"
              style={{ opacity: landmarkOpacity, scale: landmarkScale, originY: 1 }}
            >
              <m.div
                className="relative size-full"
                style={reduce ? undefined : { x: landX, y: landY }}
              >
                <span className="absolute start-1/2 -bottom-[1%] h-[4%] w-[60%] -translate-x-1/2 rounded-pill bg-ink-900/40 blur-md rtl:translate-x-1/2" />
                {pairs.map((p, index) => {
                  if (index !== 0 && !loadAll && index !== active) return null;
                  const on = index === active;
                  return (
                    <m.div
                      key={p.id}
                      className="absolute inset-0"
                      style={{ originY: 1 }}
                      initial={
                        reduce
                          ? { opacity: on ? 1 : 0 }
                          : { opacity: 0, y: '30%', scale: 0.92, filter: 'blur(8px)' }
                      }
                      animate={
                        on
                          ? { opacity: 1, y: '0%', scale: 1, filter: 'blur(0px)' }
                          : reduce
                            ? { opacity: 0 }
                            : { opacity: 0, y: '30%', scale: 0.92, filter: 'blur(8px)' }
                      }
                      transition={
                        reduce
                          ? { duration: 0.2 }
                          : on
                            ? { ...SPRING.smooth, delay: changeKey === 0 ? 0.6 : swapDelay }
                            : { duration: 0.35, ease: EASE_OUT }
                      }
                    >
                      <Image
                        src={p.landmark.src}
                        alt={on ? p.alt : ''}
                        fill
                        priority={index === 0}
                        sizes="(min-width: 1024px) 340px, 60vw"
                        className="object-contain object-bottom"
                      />
                    </m.div>
                  );
                })}
              </m.div>
            </m.div>

            {/* Fragments. */}
            <HeroFragment
              className="-start-8 top-[10%] sm:-start-14"
              from={-1}
              delay={1}
              floatDuration={6}
              spread={fragSpread}
              opacity={fragOpacity}
              x={fragX}
              y={fragY}
              depth={0.6}
              reduce={reduce}
              rtl={rtl}
            >
              <div className="relative flex w-44 flex-col gap-2 rounded-card bg-surface p-3.5 text-ink-900 shadow-float boarding-pass [--notch-x:62%] sm:w-52">
                <div
                  className="flex items-center gap-2 text-h4 font-semibold tabular-nums"
                  dir="ltr"
                >
                  <span>{labels.from}</span>
                  <span className="h-px flex-1 border-t border-dashed border-ink-300" />
                  <span className="relative inline-flex h-[1.3em] w-[2.4em] overflow-hidden">
                    <AnimatePresence initial={false} mode="popLayout">
                      <m.span
                        key={pair.airport}
                        className="absolute inset-0 text-brand"
                        initial={{ y: '100%', opacity: 0 }}
                        animate={{ y: '0%', opacity: 1 }}
                        exit={{ y: '-100%', opacity: 0 }}
                        transition={{
                          duration: DURATION.ui + 0.1,
                          delay: changeKey === 0 ? 0 : swapDelay,
                          ease: EASE_OUT,
                        }}
                      >
                        {pair.airport}
                      </m.span>
                    </AnimatePresence>
                  </span>
                </div>
                <div className="border-t border-dashed border-ink-200" />
                <span className="text-caption text-ink-600">{labels.groups}</span>
              </div>
            </HeroFragment>

            <HeroFragment
              className="-end-6 bottom-[16%] hidden sm:-end-12 sm:block"
              from={1}
              delay={1.1}
              floatDuration={7}
              spread={fragSpread}
              opacity={fragOpacity}
              x={fragX}
              y={fragY}
              depth={1}
              reduce={reduce}
              rtl={rtl}
            >
              <div className="flex items-center gap-3 rounded-card bg-surface p-3 pe-5 text-ink-900 shadow-float">
                <div className="-m-5 origin-center scale-[0.62]">
                  <LevelRing
                    level="B1"
                    scorePercent={68}
                    intlLocale={intlLocale}
                    instant={reduce}
                    variant="compact"
                  />
                </div>
                <span className="text-small font-medium">{labels.level}</span>
              </div>
            </HeroFragment>

            <HeroFragment
              className="-start-4 bottom-[3%] sm:-start-8"
              from={-1}
              delay={1.2}
              floatDuration={5}
              spread={fragSpread}
              opacity={fragOpacity}
              x={fragX}
              y={fragY}
              depth={0.4}
              reduce={reduce}
              rtl={rtl}
            >
              <span className="inline-flex h-10 items-center gap-2 rounded-pill bg-surface px-4 text-small text-ink-900 shadow-float">
                <span className="font-medium">{labels.groups}</span>
                <span dir="ltr" className="text-ink-600 tabular-nums">
                  {labels.levels}
                </span>
              </span>
            </HeroFragment>
          </m.div>
        </div>
      ) : null}
    </div>
  );
}
