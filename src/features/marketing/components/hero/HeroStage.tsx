'use client';

import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import * as m from 'motion/react-m';
import {
  AnimatePresence,
  animate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import { useLocale } from 'next-intl';

import { UnderlineBar, underlineLink } from '@/components/motion/AnimatedUnderline';
import { FillButton } from '@/components/motion/FillButton';
import { Magnetic } from '@/components/motion/Magnetic';
import { useFinePointer } from '@/components/motion/useFinePointer';
import { Link } from '@/i18n/navigation';
import { getDirection, type AppLocale } from '@/i18n/routing';
import { DURATION, EASE_OUT, SPRING, SPRING_CONFIG } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import type { HeroGreeting } from '../../lib/hero-greetings';
import {
  abovePath,
  edgeAt,
  faceSpan,
  insidePanel,
  mx,
  outsidePath,
  panelPath,
  panelPoints,
  readPortalVars,
  studentsArt,
  type PortalBox,
} from '../../lib/portal-geometry';
import { FlagSelector } from './FlagSelector';
import { GREETING_DESKTOP_SIZE, GreetingWord } from './GreetingWord';
import { GreetingPath } from './GreetingPath';
import { PortalPanel } from './PortalPanel';
import { PortalStudents } from './PortalStudents';

const CYCLE_MS = 3600;
const USER_PAUSE_MS = 10_000;
/** The word rolls when the dot is ~70% along the path. */
const ARRIVE_MS = 630;
/** Mirrors the CSS `pin:` variant: phones ≥700px tall, larger screens ≥760px tall, motion OK. */
const PIN_QUERY =
  '(prefers-reduced-motion: no-preference) and (((max-width: 1023px) and (min-height: 700px)) or (min-height: 760px))';
const DESKTOP_QUERY = '(min-width: 1024px)';
/** Outgoing elements start moving only after this much scroll (full opacity at rest). */
const REST = 0.06;

export interface HeroGreetingView extends HeroGreeting {
  name: string;
  lower: string;
  cta: string;
  announce: string;
}

interface HeroStageProps {
  greetings: HeroGreetingView[];
  photo: ImageAsset | null;
  students: ImageAsset | null;
  labels: {
    eyebrow: string;
    sayIn: string;
    pickGroup: string;
    sentence: string;
    sentenceId: string;
    test: string;
    coursesHref: string;
    chipGroups: string;
    chipLevels: string;
    photoAlt: string;
    studentsAlt: string;
    captionMuted: string;
    captionStrong: string;
    captionSub: string;
    discover: string;
    discoverHref: string;
  };
}

interface Layout {
  box: PortalBox;
  /** Desktop base word size (0 on phones); each greeting is scaled from it. */
  fontSize: number;
  /** Per greeting at the base size: width (period included), glyph ascent and descent. */
  widths: number[];
  ascents: number[];
  descents: number[];
  /** Baseline offset from the word box top at the base size. */
  baseline: number;
  /** Word zone: content padding x, and the selector's bottom (zone top without its margin). */
  zoneLeft: number;
  zoneTop: number;
}

/** Every word ends this share of the panel width inside the blue. */
const OVERLAP = 0.18;
/** Word size floor (6rem). */
const MIN_WORD_PX = 96;
/** Students at 85% of the portal width on desktop; heads rise this share of the hero. */
const STUDENTS_SCALE = 0.85;
const HEAD_RISE = { desktop: 0.11, phone: 0.1 };
/** Tallest head (hair, ~3% above `headTop`) stays ≥ 48px under the corner nav (20 + 48). */
const NAV_CLEAR = 140;
/** Space between the selector and the tallest letter. */
const ABOVE_GAP = 40;
/** The path runs this far under the lowest descender. */
const PATH_GAP = 24;
/** The students fade out this far above the panel bottom (the chip sits on clean blue). */
const CHIP_CLEAR = 68;
const FADE = 140;

/** Glyph metrics of a word at the measurer's font (canvas; DOM width stays the source). */
function wordMetrics(el: HTMLElement, text: string) {
  const cs = getComputedStyle(el);
  const fs = parseFloat(cs.fontSize);
  const ctx = document.createElement('canvas').getContext('2d');
  if (!ctx || !fs) return { ascent: fs * 0.75, descent: 0, baseline: fs * 0.8 };
  ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
  const m = ctx.measureText(text);
  const fa = m.fontBoundingBoxAscent;
  const fd = m.fontBoundingBoxDescent;
  // GreetingWord: box 0.98em, letters at line-height 0.9 with 0.06em bottom padding.
  const baseline = 0.02 * fs + (0.9 * fs - (fa + fd)) / 2 + fa;
  return {
    ascent: m.actualBoundingBoxAscent,
    descent: Math.max(0, m.actualBoundingBoxDescent),
    baseline,
  };
}

/**
 * "The portal" — six elements: eyebrow, flag selector, giant greeting, blue portal with the
 * students, one sentence (h1), actions. Desktop: the word is drawn twice (ink outside / white
 * inside the portal), the students pop out above the angled edge, a dotted path links the
 * active flag to the waving hand. Phones: stacked, the portal below; both pin and morph into
 * the classroom window when there is room.
 */
export function HeroStage({ greetings, photo, students, labels }: HeroStageProps) {
  const locale = useLocale() as AppLocale;
  const rtl = getDirection(locale) === 'rtl';
  const reduce = useReducedMotion() ?? false;
  const fine = useFinePointer();
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const columnRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const measureRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const flagRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const arriveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const activeRef = useRef(0);

  const [active, setActive] = useState(0);
  const [shown, setShown] = useState(0);
  const [changeKey, setChangeKey] = useState(0);
  const [announce, setAnnounce] = useState('');
  const [pinned, setPinned] = useState(false);
  const [desktop, setDesktop] = useState(false);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [pathD, setPathD] = useState<string | null>(null);
  const state = useRef({ inView: true, hover: false, pausedUntil: 0, introDone: false });

  useEffect(() => {
    const pin = window.matchMedia(PIN_QUERY);
    const wide = window.matchMedia(DESKTOP_QUERY);
    const sync = () => {
      setPinned(pin.matches);
      setDesktop(wide.matches);
    };
    const frame = requestAnimationFrame(sync);
    pin.addEventListener('change', sync);
    wide.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      pin.removeEventListener('change', sync);
      wide.removeEventListener('change', sync);
    };
  }, []);

  // One measurement pass: stage box, portal geometry (CSS variables on desktop; on phones the
  // portal starts under the content), word metrics and the word zone (resize + font load).
  const boxMv = useMotionValue<PortalBox | null>(null);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    function measure() {
      const column = columnRef.current;
      const zone = zoneRef.current;
      const content = contentRef.current;
      if (!stage || !column) return;
      const w = stage.offsetWidth;
      const h = stage.offsetHeight;
      let vars = readPortalVars(stage);
      if (!desktop && content) {
        const bottom = column.offsetTop + content.offsetTop + content.offsetHeight;
        const topEnd = Math.min(0.9, (bottom + 56) / h);
        vars = { ...vars, xStart: 0, topEnd, topStart: Math.min(0.94, topEnd + 0.06) };
      }
      const box: PortalBox = { w, h, rtl, vars };
      boxMv.set(box);
      const first = measureRefs.current[0];
      const zoneMargin = zone ? parseFloat(getComputedStyle(zone).marginTop) || 0 : 0;
      const metrics = measureRefs.current.map((el, i) =>
        el ? wordMetrics(el, `${greetings[i]?.word ?? ''}.`) : null,
      );
      setLayout({
        box,
        fontSize: desktop && first ? parseFloat(getComputedStyle(first).fontSize) : 0,
        widths: measureRefs.current.map((el) => el?.offsetWidth ?? 0),
        ascents: metrics.map((m) => m?.ascent ?? 0),
        descents: metrics.map((m) => m?.descent ?? 0),
        baseline: metrics[0]?.baseline ?? 0,
        zoneLeft: zone ? column.offsetLeft + zone.offsetLeft : 0,
        zoneTop: zone ? column.offsetTop + zone.offsetTop - zoneMargin : 0,
      });
    }
    const frame = requestAnimationFrame(measure);
    void document.fonts?.ready.then(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    if (contentRef.current) observer.observe(contentRef.current);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [rtl, desktop, boxMv, greetings]);

  // Intro: the portal rises while its angle settles (final value at once for reduced motion).
  const intro = useMotionValue(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) {
      intro.set(1);
      state.current.introDone = true;
      return;
    }
    const controls = animate(intro, 1, { ...SPRING.smooth, delay: 0.1 });
    const done = window.setTimeout(() => (state.current.introDone = true), 1500);
    return () => {
      controls.stop();
      intro.set(1);
      window.clearTimeout(done);
    };
  }, [intro, reduce]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(([entry]) => {
      state.current.inView = entry?.isIntersecting ?? false;
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  /** flag activates → dot travels → word rolls at ~70% (instantly without the path). */
  const change = useCallback(
    (next: number) => {
      activeRef.current = next;
      setActive(next);
      setChangeKey((k) => k + 1);
      clearTimeout(arriveTimer.current);
      arriveTimer.current = setTimeout(() => setShown(next), desktop && !reduce ? ARRIVE_MS : 0);
    },
    [desktop, reduce],
  );

  useEffect(() => () => clearTimeout(arriveTimer.current), []);

  useEffect(() => {
    const id = window.setInterval(() => {
      const s = state.current;
      const menuOpen = document.documentElement.dataset.menu === 'open';
      if (!s.introDone || !s.inView || s.hover || menuOpen || document.hidden) return;
      if (Date.now() < s.pausedUntil) return;
      change((activeRef.current + 1) % greetings.length);
    }, CYCLE_MS);
    return () => window.clearInterval(id);
  }, [greetings.length, change]);

  function pick(index: number) {
    state.current.pausedUntil = Date.now() + USER_PAUSE_MS;
    if (index !== active) change(index);
    const greeting = greetings[index];
    if (greeting) setAnnounce(greeting.announce);
  }

  const box = layout?.box ?? null;

  // Word: from the content edge to one target point (panel start + 18% of its width). Each
  // greeting gets its own scale of the base size (≥ 6rem), animated on a wrapper.
  const fs = layout?.fontSize ?? 0;
  let scales: number[] = [];
  let wordEnd = 0;
  if (box && fs > 0 && layout) {
    const x0 = box.w * box.vars.xStart;
    wordEnd = x0 + (box.w - x0) * OVERLAP;
    const span = wordEnd - layout.zoneLeft;
    scales = layout.widths.map((width) =>
      width > 0 ? Math.max(MIN_WORD_PX / fs, span / width) : 1,
    );
  }
  const wordScale = scales[shown] ?? 1;

  // Students: 85% of the portal on desktop, anchored to the end side (the photo's cut edges stay
  // outside the panel or past the word's end, so no fade ever sits on a letter); faces inside the
  // stage; heads ~11% of the hero above the edge (10% on phones) and clear of the nav. Their
  // bottom fades into the blue above the chip.
  let studentsBox = { left: 0, top: 0, width: 0, height: 0 };
  let studentsFade: { start: number; end: number } | null = null;
  if (box) {
    const p = panelPoints(box, 0, 1);
    const panelW = box.w - p.x0;
    const rise = box.h * (desktop ? HEAD_RISE.desktop : HEAD_RISE.phone);
    let width: number;
    let ltrLeft: number;
    if (desktop) {
      const faces = faceSpan(rtl);
      const full = (panelW + 16) * STUDENTS_SCALE;
      ltrLeft = Math.max(box.w + 8 - full, wordEnd + 6);
      width = Math.min(full, (box.w - 8 - ltrLeft) / faces.far);
    } else {
      width = panelW + 16;
      ltrLeft = Math.min(p.x0 - 8, p.x0 + panelW / 2 - width / 2);
    }
    let height = width / studentsArt.ratio;
    const headY = Math.max(desktop ? NAV_CLEAR : 0, edgeAt(box, ltrLeft + width / 2) - rise);
    const top = headY - studentsArt.headTop * height;
    if (!desktop && top + height < box.h + 8) {
      height = box.h + 8 - top;
      width = height * studentsArt.ratio;
      ltrLeft = Math.min(p.x0 - 8, p.x0 + panelW / 2 - width / 2);
    }
    studentsBox = { left: rtl ? box.w - ltrLeft - width : ltrLeft, top, width, height };
    const end = Math.min(height, box.h - CHIP_CLEAR - top);
    studentsFade = { start: end - FADE, end };
  }

  // Vertical: the baseline sits at chest level or lower, so the tallest greeting clears the
  // selector; the zone reserves room down to the path lane under the lowest descender.
  const zoneTop = layout?.zoneTop ?? 0;
  const zoneLeft = layout?.zoneLeft ?? 0;
  let baselineY = zoneTop;
  let lettersTop = zoneTop;
  let pathLane = zoneTop;
  if (desktop && fs > 0 && layout && studentsBox.height > 0) {
    const chest = studentsBox.top + studentsArt.chest * studentsBox.height;
    const ascent = Math.max(...layout.ascents.map((a, i) => a * (scales[i] ?? 1)));
    const descent = Math.max(...layout.descents.map((d, i) => d * (scales[i] ?? 1)));
    baselineY = Math.max(chest, zoneTop + ABOVE_GAP + ascent);
    lettersTop = baselineY - ascent;
    pathLane = baselineY + descent + PATH_GAP;
  }
  const wordTop = baselineY - (layout?.baseline ?? 0);
  const zoneStyle =
    desktop && fs > 0 ? { marginTop: wordTop - zoneTop, height: pathLane - wordTop } : undefined;

  // Path: centre-bottom of the active flag → under the word → the waving hand.
  useEffect(() => {
    const stage = stageRef.current;
    const flag = flagRefs.current[active];
    if (!stage || !flag || !box || !desktop || studentsBox.width === 0 || wordEnd === 0) {
      const frame = requestAnimationFrame(() => setPathD(null));
      return () => cancelAnimationFrame(frame);
    }
    // Built in LTR coordinates, mirrored in RTL: flag → a lane just under the selector → down
    // the content gutter (before the word starts) → under the lowest descender → up to the hand
    // only once past the word's end. It never crosses a letter.
    const s = stage.getBoundingClientRect();
    const f = flag.getBoundingClientRect();
    const toLtr = (x: number) => (rtl ? box.w - x : x);
    const sx = toLtr(f.left + f.width / 2 - s.left);
    const sy = f.top + f.height - s.top + 4;
    const hx = toLtr(studentsBox.left + studentsBox.width * studentsArt.hand.x);
    const hy = studentsBox.top + studentsBox.height * studentsArt.hand.y;
    const gx = zoneLeft / 2;
    const lane = sy + 14;
    const r = Math.min(24, (sx - gx) / 2, (pathLane - lane) / 2);
    const run = Math.min(hx - 60, Math.max(wordEnd + 40, hx - 200));
    const P = (x: number, y: number) => `${mx(box, x)} ${y}`;
    const d = [
      `M ${P(sx, sy)}`,
      `Q ${P(sx, lane)} ${P(sx - r, lane)}`,
      `L ${P(gx + r, lane)}`,
      `Q ${P(gx, lane)} ${P(gx, lane + r)}`,
      `L ${P(gx, pathLane - r)}`,
      `Q ${P(gx, pathLane)} ${P(gx + r, pathLane)}`,
      `L ${P(run, pathLane)}`,
      `C ${P(run + (hx - run) * 0.7, pathLane)} ${P(hx, pathLane - (pathLane - hy) * 0.25)} ${P(hx, hy)}`,
    ].join(' ');
    const frame = requestAnimationFrame(() => setPathD(d));
    return () => cancelAnimationFrame(frame);
  }, [
    active,
    box,
    desktop,
    rtl,
    studentsBox.left,
    studentsBox.top,
    studentsBox.width,
    studentsBox.height,
    zoneLeft,
    wordEnd,
    pathLane,
  ]);

  // Scroll: dream → reality (pinned). Progress is computed from the window scroll and the
  // track's measured position (0 while the track's top is at or below the viewport top), so
  // everything rests at full opacity until REST.
  const { scrollY } = useScroll();
  const track = useMotionValue({ top: 0, length: 1 });
  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    const measure = () => {
      const top = el.getBoundingClientRect().top + window.scrollY;
      track.set({ top, length: Math.max(1, el.offsetHeight - window.innerHeight) });
    };
    const frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [track, pinned]);
  const progress = useTransform((): number => {
    if (!pinned) return 0;
    const { top, length } = track.get();
    return Math.min(1, Math.max(0, (scrollY.get() - top) / length));
  });
  const morph = useTransform(progress, [0.2, 0.8], [0, 1], { clamp: true });
  const panelClip = useTransform((): string => {
    const b = boxMv.get();
    return b ? `path('${panelPath(b, morph.get(), intro.get())}')` : 'inset(100% 0 0 0)';
  });
  const outsideClip = useTransform((): string => {
    const b = boxMv.get();
    return b ? `path(evenodd, '${outsidePath(b, 0, 1)}')` : 'none';
  });
  const insideClip = useTransform((): string => {
    const b = boxMv.get();
    return b ? `path('${panelPath(b, 0, intro.get())}')` : 'inset(100% 0 0 0)';
  });
  const aboveClip = useTransform((): string => {
    const b = boxMv.get();
    return b ? `path('${abovePath(b, intro.get())}')` : 'inset(100% 0 0 0)';
  });
  const startOpacity = useTransform(progress, [REST, 0.35], [1, 0]);
  const startY = useTransform(progress, [REST, 0.35], [0, -40]);
  const whiteWordOpacity = useTransform(progress, [0.15, 0.35], [1, 0]);
  const studentsY = useTransform(progress, [REST, 0.4], [0, 40]);
  const studentsOpacity = useTransform(progress, [0.1, 0.4], [1, 0]);
  const pathOpacity = useTransform(progress, [REST, 0.25], [1, 0]);
  const startEvents = useTransform(progress, (v) => (v > 0.3 ? 'none' : 'auto'));

  // Pointer depth: students only (+10px).
  const rawX = useMotionValue(0);
  const px = useSpring(rawX, SPRING_CONFIG.float);
  const studentsX = useTransform(px, (v) => (fine && !reduce ? v * 20 : 0));

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const r = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - r.left;
    const y = event.clientY - r.top;
    if (fine && !reduce) rawX.set(x / r.width - 0.5);
    const overWord = desktop && y >= lettersTop && y <= pathLane;
    state.current.hover = Boolean(box && (overWord || insidePanel(box, x, y)));
  }

  const greeting = greetings[active] ?? greetings[0];
  const shownGreeting = greetings[shown] ?? greetings[0];
  if (!greeting || !shownGreeting) return null;
  const wordDelay = changeKey === 0 ? 0.6 : 0;
  const fadeUp = (delay: number) => ({
    initial: reduce ? { opacity: 1 } : { opacity: 0, y: 12, filter: 'blur(6px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
    transition: reduce ? { duration: 0 } : { duration: DURATION.reveal, delay, ease: EASE_OUT },
  });
  const edge = box
    ? (() => {
        const p = panelPoints(box, 0, 1);
        return `M ${mx(box, p.x0)} ${p.yStart} L ${mx(box, box.w)} ${p.yEnd}`;
      })()
    : '';

  return (
    <div ref={trackRef} className="relative pin:h-[165svh]">
      <div
        ref={stageRef}
        onPointerMove={onPointerMove}
        onPointerLeave={() => {
          rawX.set(0);
          state.current.hover = false;
        }}
        className="hero-portal relative isolate flex flex-col lg:h-[max(46rem,100svh)] pin:sticky pin:top-0 pin:h-svh"
      >
        {/* A — canvas. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
        >
          <div className="absolute inset-0 blueprint opacity-75" />
          <div className="absolute end-[10%] bottom-[10%] size-[min(60vw,42rem)] rounded-pill bg-brand-50 blur-[100px]" />
        </div>

        {/* Measurers (desktop word size). */}
        <div
          aria-hidden="true"
          className="pointer-events-none invisible absolute start-0 top-0 hidden lg:block"
        >
          {greetings.map((g, i) => (
            <span
              key={g.id}
              ref={(node) => {
                measureRefs.current[i] = node;
              }}
              className={cn(
                'absolute flex leading-[0.9] font-semibold tracking-[-0.05em] whitespace-nowrap',
                GREETING_DESKTOP_SIZE,
              )}
            >
              {/* Same structure as GreetingWord (one inline-block per glyph, period included). */}
              {[...`${g.word}.`].map((glyph, j) => (
                <span key={j} className="inline-block">
                  {glyph}
                </span>
              ))}
            </span>
          ))}
        </div>

        {/* B portal, D word split (desktop), C students, E path (desktop), chip. */}
        {box ? (
          <>
            <PortalPanel
              clipPath={panelClip}
              edge={edge}
              chipStart={box.w * box.vars.xStart}
              progress={progress}
              pinned={pinned}
              photo={photo}
              labels={{
                chipGroups: labels.chipGroups,
                chipLevels: labels.chipLevels,
                photoAlt: labels.photoAlt,
                captionMuted: labels.captionMuted,
                captionStrong: labels.captionStrong,
                captionSub: labels.captionSub,
                discover: labels.discover,
                discoverHref: labels.discoverHref,
              }}
            />
            {/* D — the word split, behind the students (letters never cover a face). */}
            {desktop && fs > 0 ? (
              <>
                <m.div
                  className="pointer-events-none absolute inset-0 z-[2]"
                  style={{ clipPath: outsideClip, opacity: startOpacity }}
                >
                  <m.div
                    className="absolute"
                    style={{
                      top: wordTop,
                      insetInlineStart: zoneLeft,
                      transformOrigin: `0px ${layout?.baseline ?? 0}px`,
                    }}
                    initial={false}
                    animate={{ scale: wordScale }}
                    transition={reduce ? { duration: 0 } : SPRING.smooth}
                  >
                    <GreetingWord
                      word={shownGreeting.word}
                      delay={wordDelay}
                      reduce={reduce}
                      className={cn(GREETING_DESKTOP_SIZE, 'text-ink-900')}
                      align={rtl ? 'end' : 'start'}
                    />
                  </m.div>
                </m.div>
                <m.div
                  className="pointer-events-none absolute inset-0 z-[2]"
                  style={{ clipPath: insideClip, opacity: whiteWordOpacity }}
                >
                  <m.div
                    className="absolute"
                    style={{
                      top: wordTop,
                      insetInlineStart: zoneLeft,
                      transformOrigin: `0px ${layout?.baseline ?? 0}px`,
                    }}
                    initial={false}
                    animate={{ scale: wordScale }}
                    transition={reduce ? { duration: 0 } : SPRING.smooth}
                  >
                    <GreetingWord
                      word={shownGreeting.word}
                      delay={wordDelay}
                      reduce={reduce}
                      className={cn(GREETING_DESKTOP_SIZE, 'text-surface')}
                      dotClassName="text-surface"
                      align={rtl ? 'end' : 'start'}
                    />
                  </m.div>
                </m.div>
              </>
            ) : null}
            {students ? (
              <PortalStudents
                image={students}
                alt={labels.studentsAlt}
                insideClip={insideClip}
                aboveClip={aboveClip}
                box={studentsBox}
                x={studentsX}
                y={studentsY}
                opacity={studentsOpacity}
                reduce={reduce}
                rtl={rtl}
                fade={studentsFade}
              />
            ) : null}
            {desktop && fs > 0 ? (
              <>
                {!reduce ? (
                  <GreetingPath
                    d={pathD}
                    box={box}
                    outsideClip={outsideClip}
                    insideClip={insideClip}
                    travelKey={changeKey}
                    delay={0.9}
                    opacity={pathOpacity}
                  />
                ) : null}
              </>
            ) : null}
          </>
        ) : null}

        {/* Elements 1, 2, (3 on phones), 5, 6 — vertically centred on desktop. */}
        <m.div
          ref={columnRef}
          className="pointer-events-none relative z-[5] flex flex-col px-4 pt-[5.5rem] md:px-10 lg:h-full lg:pt-[7.5rem] lg:pb-12 xl:px-16"
          style={{ opacity: startOpacity, y: startY }}
        >
          <div ref={contentRef} className="flex flex-col">
            <m.p
              className="pointer-events-auto flex items-center gap-2.5 text-caption font-medium tracking-[0.12em] text-ink-600 uppercase rtl:tracking-normal"
              {...fadeUp(1)}
            >
              <span aria-hidden="true" className="size-2 shrink-0 rounded-pill bg-brand" />
              {labels.eyebrow}
            </m.p>
            <m.div
              className="pointer-events-auto mt-6"
              style={{ pointerEvents: startEvents }}
              {...fadeUp(1.05)}
            >
              <FlagSelector
                label={labels.sayIn}
                groupLabel={labels.pickGroup}
                options={greetings.map((g) => ({
                  id: g.id,
                  name: g.name,
                  lower: g.lower,
                  flag: g.countryCodes[0] ?? 'GB',
                }))}
                value={active}
                onChange={pick}
                flagRefs={flagRefs}
                pulseKey={changeKey}
              />
            </m.div>

            {/* Desktop: the word zone (the split word is drawn on top of it). Phones: the word. */}
            <div
              ref={zoneRef}
              aria-hidden="true"
              className={cn('mt-12 hidden h-[0.98em] lg:block', GREETING_DESKTOP_SIZE)}
              style={zoneStyle}
            />
            <div className="mt-8 lg:hidden">
              <GreetingWord
                word={shownGreeting.word}
                delay={wordDelay}
                reduce={reduce}
                className="text-[clamp(3.5rem,17vw,7rem)] text-ink-900"
              />
            </div>

            <div className="pointer-events-auto mt-8 flex flex-col gap-6 lg:mt-12 lg:w-[min(34rem,calc(var(--portal-x-start)-6rem))]">
              <m.h1
                id={labels.sentenceId}
                className="max-w-[34ch] text-h3 text-ink-800"
                {...fadeUp(1.1)}
              >
                {labels.sentence}
              </m.h1>
              <m.div
                className="flex flex-wrap items-center gap-x-6 gap-y-4"
                style={{ pointerEvents: startEvents }}
                {...fadeUp(1.2)}
              >
                <Magnetic>
                  <FillButton href="/placement-test" arrow>
                    {labels.test}
                  </FillButton>
                </Magnetic>
                <Link
                  href={labels.coursesHref}
                  className={cn(
                    underlineLink,
                    'rounded-pill text-small font-medium text-ink-900 focus-ring outline-none',
                  )}
                >
                  <span className="relative inline-grid overflow-hidden">
                    <AnimatePresence initial={false} mode="popLayout">
                      <m.span
                        key={shownGreeting.id}
                        className="block whitespace-nowrap"
                        initial={{ y: '110%' }}
                        animate={{ y: '0%' }}
                        exit={{ y: '-110%' }}
                        transition={{ duration: DURATION.ui + 0.1, delay: 0.15, ease: EASE_OUT }}
                      >
                        {shownGreeting.cta}
                      </m.span>
                    </AnimatePresence>
                  </span>
                  <ArrowUpRight
                    className="size-4 rtl:-scale-x-100"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                  <UnderlineBar />
                </Link>
              </m.div>
            </div>
          </div>
        </m.div>

        {/* Phones: room for the portal under the content (the portal itself is the layer above). */}
        <div
          aria-hidden="true"
          className="min-h-[96vw] flex-1 sm:min-h-[64vw] lg:hidden pin:min-h-0"
        />

        <p className="sr-only" aria-live="polite">
          {announce}
        </p>
      </div>
    </div>
  );
}
