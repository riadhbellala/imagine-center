'use client';

import Image from 'next/image';
import * as m from 'motion/react-m';
import { useTransform, type MotionValue } from 'motion/react';

import { FillButton } from '@/components/motion/FillButton';
import type { ImageAsset } from '@/lib/types';

interface PortalPanelProps {
  clipPath: MotionValue<string>;
  /** The resting top edge as a path (inner shadow). */
  edge: string;
  /** Panel start in px from the inline-start edge (chip placement). */
  chipStart: number;
  progress: MotionValue<number>;
  pinned: boolean;
  photo: ImageAsset | null;
  labels: {
    chipGroups: string;
    chipLevels: string;
    photoAlt: string;
    captionMuted: string;
    captionStrong: string;
    captionSub: string;
    discover: string;
    discoverHref: string;
  };
}

/**
 * The blue portal: pure brand gradient + grain, an inner shadow along the angled top so the
 * students' pop-out reads as depth. One solid white chip at the panel's bottom-start corner, on
 * clean blue (the students fade out above it). Pinned scroll: it grows into the classroom
 * window (clip-path from the shared geometry) with the caption.
 */
export function PortalPanel({
  clipPath,
  edge,
  chipStart,
  progress,
  pinned,
  photo,
  labels,
}: PortalPanelProps) {
  const restOpacity = useTransform(progress, [0.05, 0.25], [1, 0]);
  const photoOpacity = useTransform(progress, [0.35, 0.7], [0, 1]);
  const photoScale = useTransform(progress, [0.35, 1], [1.15, 1]);
  const captionOpacity = useTransform(progress, [0.72, 0.9], [0, 1]);
  const captionY = useTransform(progress, [0.72, 0.9], [16, 0]);
  const captionEvents = useTransform(progress, (v) => (v > 0.8 ? 'auto' : 'none'));

  return (
    <>
      <m.div className="pointer-events-none absolute inset-0 z-[1]" style={{ clipPath }}>
        <div className="absolute inset-0 bg-linear-to-b from-brand to-brand-deep" />
        <div className="absolute inset-0 grain" />
        <m.svg
          aria-hidden="true"
          className="absolute inset-0 size-full blur-xl"
          style={{ opacity: restOpacity }}
        >
          <path
            d={edge}
            stroke="var(--color-ink-900)"
            strokeOpacity={0.35}
            strokeWidth={36}
            fill="none"
          />
        </m.svg>
        {pinned && photo ? (
          <>
            <m.div
              className="absolute inset-0"
              style={{ opacity: photoOpacity, scale: photoScale }}
            >
              <Image
                src={photo.src}
                alt={labels.photoAlt}
                fill
                sizes="100vw"
                className="object-cover"
              />
              <span className="absolute inset-0 bg-linear-to-t from-ink-900/70 via-ink-900/10 to-transparent" />
            </m.div>
            <m.div
              className="absolute start-6 bottom-8 flex max-w-2xl flex-col items-start gap-3 text-surface md:start-10 md:bottom-10 md:gap-4 xl:start-16 xl:bottom-14"
              style={{ opacity: captionOpacity, y: captionY, pointerEvents: captionEvents }}
            >
              <p className="text-h3 tracking-[-0.03em] md:text-h2">
                <span className="text-surface/55">{labels.captionMuted}</span>{' '}
                {labels.captionStrong}
              </p>
              <p className="text-body-lg text-surface/80">{labels.captionSub}</p>
              <FillButton href={labels.discoverHref} variant="light" size="md" arrow>
                {labels.discover}
              </FillButton>
            </m.div>
          </>
        ) : null}
      </m.div>
      <m.span
        className="pointer-events-none absolute bottom-6 z-[4] inline-flex h-9 items-center gap-2 rounded-pill bg-surface px-3.5 text-caption text-ink-900 shadow-soft"
        style={{ insetInlineStart: chipStart + 24, opacity: restOpacity }}
      >
        <span className="font-medium">{labels.chipGroups}</span>
        <span dir="ltr" className="text-ink-600 tabular-nums">
          {labels.chipLevels}
        </span>
      </m.span>
    </>
  );
}
