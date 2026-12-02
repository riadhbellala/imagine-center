'use client';

import {
  useId,
  useRef,
  useState,
  useSyncExternalStore,
  ViewTransition,
  type FocusEvent,
  type PointerEvent,
} from 'react';
import { ArrowUpRight, Clock } from 'lucide-react';
import Image, { getImageProps } from 'next/image';
import * as m from 'motion/react-m';
import { useLocale } from 'next-intl';
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

import { FillButton } from '@/components/motion/FillButton';
import { FOCUS_ITEM } from '@/components/motion/FocusGroup';
import { useFinePointer } from '@/components/motion/useFinePointer';
import { FlagCircle } from '@/components/shared/FlagCircle';
import { Link } from '@/i18n/navigation';
import { getDirection } from '@/i18n/routing';
import { DURATION, EASE_OUT, SPRING, SPRING_CONFIG } from '@/lib/config/motion';
import type { FlagCode, ImageAsset, SkylineKey } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

import {
  getActiveCard,
  getMorphPhase,
  morphName,
  partName,
  saveOrigin,
  setActiveCard,
  subscribeActiveCard,
  type MorphPart,
} from '../lib/course-morph';
import { HEADER_LANDMARK_SIZES } from '../lib/header-landmark';
import { SkylineArt } from './SkylineArt';

export interface LandmarkCardData {
  id: string;
  /** Accessible name, e.g. "Cours d'anglais — niveaux A1 à C1". */
  label: string;
  name: string;
  light: string;
  nativeName: string;
  description: string;
  levels: string;
  formats: string[];
  schedule: string;
  flags: FlagCode[];
  landmark: ImageAsset | null;
  landmarkAlt: string;
  skyline: SkylineKey;
  featured: boolean;
  /** The course page (opens with the shared-element transition). */
  href: string;
}
interface LandmarkCardProps {
  item: LandmarkCardData;
  index: number;
  labels: { cta: string; featured: string; schedule: string };
}

const ITEM = {
  hidden: { opacity: 0, y: 12, filter: 'blur(6px)' },
  shown: { opacity: 1, y: 0, filter: 'blur(0px)' },
};

/**
 * A language as a poster: the landmark stands large in the middle of a deep-blue card, its base
 * hidden behind a torn paper strip that carries the levels and the native name. Fine pointer:
 * depth parallax (no tilt), the landmark rises; the strip lifts into a white panel with
 * formats, schedule and the CTA. Touch / reduced motion: static, arrow link on the strip.
 */
export function LandmarkCard({ item, index, labels }: LandmarkCardProps) {
  const ctaHref = item.href;
  const fine = useFinePointer();
  const reduce = useReducedMotion() ?? false;
  const rtl = getDirection(useLocale()) === 'rtl';
  const interactive = fine && !reduce;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const open = interactive && (hovered || focused);

  // Only the clicked card takes part in the morph.
  const key = useId();
  const active = useSyncExternalStore(subscribeActiveCard, getActiveCard, () => null) === key;
  const phase = useSyncExternalStore(subscribeActiveCard, getMorphPhase, () => 'open' as const);
  const warmed = useRef(false);
  const shared = () =>
    ({
      name: active ? morphName('card', item.id) : undefined,
      share: active ? 'morph-card' : 'none',
      default: 'none',
    }) as const;
  /**
   * Landmark, title and flags are named with plain CSS (not <ViewTransition>): their names come
   * and go with the direction, and React's duplicate check misreads a name changing on a
   * component that stays mounted (this page is kept alive in the background).
   */
  const partStyle = (part: Exclude<MorphPart, 'card'>) =>
    active && phase === 'open' ? partName(part, item.id) : undefined;

  /** Fetch and decode the course header's landmark before the click, so the morph never waits. */
  function warm() {
    if (warmed.current || !item.landmark) return;
    warmed.current = true;
    const { props } = getImageProps({
      src: item.landmark.src,
      alt: '',
      fill: true,
      sizes: HEADER_LANDMARK_SIZES,
    });
    const image = new window.Image();
    image.sizes = props.sizes ?? '';
    image.srcset = props.srcSet ?? '';
    image.src = props.src;
    image.decode().catch(() => undefined);
  }

  const px = useMotionValue(0);
  const sx = useSpring(px, SPRING_CONFIG.smooth);
  const skylineX = useTransform(sx, (v) => v * -12);
  const landmarkX = useTransform(sx, (v) => v * 18);

  function move(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - box.top}px`);
    if (!interactive) return;
    px.set((event.clientX - box.left) / box.width - 0.5);
  }

  function leave() {
    px.set(0);
    setHovered(false);
  }

  function focusIn(event: FocusEvent<HTMLElement>) {
    warm();
    if (event.target.matches(':focus-visible')) setFocused(true);
  }

  function focusOut(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
  }

  return (
    <m.div
      className="h-full"
      variants={{
        hidden: reduce ? { opacity: 0 } : { opacity: 0, x: rtl ? -48 : 48, filter: 'blur(10px)' },
        shown: {
          opacity: 1,
          x: 0,
          filter: 'blur(0px)',
          transition: { duration: DURATION.reveal, delay: index * 0.07, ease: EASE_OUT },
        },
      }}
    >
      <div className="h-full">
        <ViewTransition {...shared()}>
          <m.article
            aria-label={item.label}
            data-course-card={item.id}
            onClickCapture={(event) => {
              if (!(event.target as HTMLElement).closest('a')) return;
              setActiveCard(key);
              saveOrigin();
            }}
            onPointerEnter={(event) => {
              warm();
              if (event.pointerType === 'mouse') setHovered(true);
            }}
            onPointerMove={move}
            onPointerLeave={leave}
            onFocus={focusIn}
            onBlur={focusOut}
            className={cn(
              FOCUS_ITEM,
              'spotlight spotlight-dark relative isolate aspect-[3/4.4] overflow-hidden rounded-tile tile-deep text-surface focus-ring outline-none',
              open && 'will-change-transform',
            )}
          >
            {/* Skyline. */}
            <m.div
              style={interactive ? { x: skylineX } : undefined}
              className="pointer-events-none absolute inset-x-[-6%] bottom-[20%] h-[22%] text-surface/[0.12]"
            >
              <SkylineArt city={item.skyline} className="size-full" />
            </m.div>

            {/* Landmark: the subject. Rises from behind the strip on enter, lifts on hover. */}
            <m.div
              style={partStyle('landmark')}
              className="pointer-events-none absolute start-[10%] bottom-[13%] z-[1] h-[72%] w-[80%]"
              variants={{
                hidden: reduce ? { opacity: 0 } : { opacity: 0, y: '30%' },
                shown: {
                  opacity: 1,
                  y: 0,
                  transition: reduce
                    ? { duration: 0.3 }
                    : { ...SPRING.smooth, delay: 0.3 + index * 0.08 },
                },
              }}
            >
              <m.div className="size-full" style={interactive ? { x: landmarkX } : undefined}>
                <m.div
                  className="relative size-full"
                  style={{ originY: 1 }}
                  animate={{ scale: open ? 1.07 : 1, y: open ? '-7%' : 0 }}
                  transition={SPRING.smooth}
                >
                  <m.span
                    aria-hidden="true"
                    className="absolute start-1/2 -bottom-[1%] h-[4%] w-[62%] -translate-x-1/2 rounded-pill bg-ink-900/55 blur-md rtl:translate-x-1/2"
                    animate={{ scaleX: open ? 1.2 : 1, opacity: open ? 0.3 : 0.6 }}
                    transition={SPRING.smooth}
                  />
                  {item.landmark ? (
                    <Image
                      src={item.landmark.src}
                      alt={item.landmarkAlt}
                      fill
                      sizes="(min-width: 768px) 280px, 70vw"
                      className="object-contain object-bottom"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-[14%] text-center font-accent-italic text-h1 text-surface/10"
                    >
                      {item.nativeName}
                    </span>
                  )}
                </m.div>
              </m.div>
            </m.div>

            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[2] grain" />

            {/* The whole card opens the course (shared-element transition). */}
            <Link
              href={ctaHref}
              prefetch
              aria-label={item.label}
              className="absolute inset-0 z-[3] rounded-tile focus-ring outline-none focus-visible:outline-surface"
            />

            {/* Title + flags. */}
            <div className="pointer-events-none absolute inset-x-5 top-5 z-[3] flex items-start justify-between gap-3">
              <h3
                style={partStyle('title')}
                className="text-[clamp(2.25rem,3.4vw,2.75rem)] leading-[0.88] font-semibold tracking-[-0.035em] uppercase rtl:font-bold rtl:tracking-normal"
              >
                {item.name}
                <span className="block font-normal text-surface/65 normal-case rtl:font-light">
                  {item.light}
                </span>
              </h3>
              <span style={partStyle('flags')} className="flex shrink-0 pt-1">
                {item.flags.map((code, i) => (
                  <m.span
                    key={code}
                    animate={{ marginInlineStart: i === 0 ? 0 : open ? 4 : -8 }}
                    transition={SPRING.snappy}
                  >
                    <FlagCircle code={code} className="size-7" />
                  </m.span>
                ))}
              </span>
            </div>

            {/* Paper strip with levels + native name; lifts into the white panel on hover. */}
            <div className="absolute inset-x-0 bottom-0 z-[4]">
              <div className="absolute inset-x-[-8%] bottom-0 h-[5.25rem] -rotate-2 bg-canvas torn-top" />
              <div className="relative flex h-[4.75rem] items-center gap-3 px-5 text-ink-900">
                <span
                  dir="ltr"
                  className="inline-flex h-8 shrink-0 items-center rounded-pill bg-ink-900 px-3 text-caption font-medium text-surface tabular-nums"
                >
                  {item.levels}
                </span>
                <span className="min-w-0 flex-1 truncate font-accent-italic text-h3 text-ink-800">
                  {item.nativeName}
                </span>
                {interactive ? null : (
                  <Link
                    href={ctaHref}
                    aria-label={`${labels.cta} — ${item.name}`}
                    className="inline-flex size-10 shrink-0 items-center justify-center rounded-pill bg-ink-900 text-surface focus-ring outline-none active:scale-95"
                  >
                    <ArrowUpRight
                      className="size-4 rtl:-scale-x-100"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </Link>
                )}
              </div>
            </div>

            {interactive ? (
              <m.div
                className="absolute inset-x-2 bottom-2 z-[5] rounded-card bg-surface p-4 text-ink-900 shadow-float"
                initial={false}
                animate={open ? { y: 0, opacity: 1 } : { y: '110%', opacity: 0 }}
                transition={open ? SPRING.smooth : { duration: DURATION.ui, ease: EASE_OUT }}
                inert={!open}
              >
                <m.div
                  className="flex flex-col gap-3"
                  initial="hidden"
                  animate={open ? 'shown' : 'hidden'}
                  transition={{ staggerChildren: 0.05, delayChildren: open ? 0.08 : 0 }}
                >
                  <m.div variants={ITEM} className="flex items-center gap-2">
                    <span
                      dir="ltr"
                      className="inline-flex h-8 items-center rounded-pill bg-ink-900 px-3 text-caption font-medium text-surface tabular-nums"
                    >
                      {item.levels}
                    </span>
                    <span className="font-accent-italic text-h4 text-ink-600">
                      {item.nativeName}
                    </span>
                    {item.featured ? (
                      <span className="ms-auto inline-flex h-7 items-center rounded-pill bg-brand-50 px-2.5 text-caption font-medium text-brand">
                        {labels.featured}
                      </span>
                    ) : null}
                  </m.div>
                  <m.p variants={ITEM} className="text-small text-ink-600">
                    {item.description}
                  </m.p>
                  <m.ul variants={ITEM} className="flex flex-wrap gap-1.5">
                    {item.formats.map((format) => (
                      <li
                        key={format}
                        className="inline-flex h-7 items-center rounded-pill border border-ink-900/10 px-2.5 text-caption text-ink-800"
                      >
                        {format}
                      </li>
                    ))}
                  </m.ul>
                  <m.p variants={ITEM} className="flex items-center gap-2 text-small text-ink-600">
                    <Clock
                      className="size-4 shrink-0 text-brand"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                    <span className="sr-only">{labels.schedule} : </span>
                    {item.schedule}
                  </m.p>
                  <m.div variants={ITEM}>
                    <FillButton href={ctaHref} variant="dark" size="md" arrow className="w-full">
                      {labels.cta}
                    </FillButton>
                  </m.div>
                </m.div>
              </m.div>
            ) : null}
          </m.article>
        </ViewTransition>
      </div>
    </m.div>
  );
}
