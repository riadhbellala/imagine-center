'use client';

import { useId } from 'react';
import Image from 'next/image';
import * as m from 'motion/react-m';
import type { MotionValue } from 'motion/react';

import { SPRING } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';

/** Soft depth over the word: 0 20px 40px ink-900 at 18%. */
const SHADOW = 'drop-shadow(0 20px 40px color-mix(in srgb, var(--color-ink-900) 18%, transparent))';

interface PortalStudentsProps {
  image: ImageAsset;
  alt: string;
  /** Inside the portal (bodies). */
  insideClip: MotionValue<string>;
  /** Above the edge, within the portal strip (heads): strong alpha only. */
  aboveClip: MotionValue<string>;
  box: { left: number; top: number; width: number; height: number };
  x: MotionValue<number>;
  y: MotionValue<number>;
  opacity: MotionValue<number>;
  reduce: boolean;
  rtl: boolean;
  /** Bottom fade in px from the box top (bodies dissolve into the blue above the chip). */
  fade: { start: number; end: number } | null;
}

/**
 * The students pop out of the portal. Drawn twice from the same box: inside the panel as is,
 * and above the edge through an alpha threshold (feComponentTransfer) so the cut-out's faint
 * leftovers never show on white; a 0.5px alpha blur keeps the edge smooth. The photo's side
 * cuts sit outside the panel or past the word's end: a 16px soft edge there, over blue only.
 * Drawn in front of the greeting word with a soft drop shadow, so letters pass behind bodies.
 */
export function PortalStudents({
  image,
  alt,
  insideClip,
  aboveClip,
  box,
  x,
  y,
  opacity,
  reduce,
  rtl,
  fade,
}: PortalStudentsProps) {
  const filterId = `students-alpha-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  // 16px soft edge at the photo's start cut (always over blue, past the word's end) and the
  // bottom fade; both masks intersect.
  const side = `linear-gradient(to ${rtl ? 'left' : 'right'}, transparent, black 16px)`;
  const bottom = fade
    ? `linear-gradient(to bottom, black ${Math.max(0, fade.start)}px, transparent ${fade.end}px)`
    : null;
  const mask = bottom
    ? {
        maskImage: `${side}, ${bottom}`,
        maskComposite: 'intersect',
        WebkitMaskComposite: 'source-in',
      }
    : { maskImage: side };

  const art = (filtered: boolean) => (
    <m.div
      className="absolute"
      style={{
        left: box.left,
        top: box.top,
        width: box.width,
        height: box.height,
        x,
        y,
        opacity,
        filter: SHADOW,
      }}
    >
      <m.div
        className="relative size-full"
        style={{ ...mask, ...(filtered ? { filter: `url(#${filterId})` } : {}) }}
        initial={
          reduce
            ? { opacity: 1 }
            : { opacity: 0, y: 60, filter: filtered ? undefined : 'blur(10px)' }
        }
        animate={{ opacity: 1, y: 0, ...(filtered ? {} : { filter: 'blur(0px)' }) }}
        transition={reduce ? { duration: 0 } : { ...SPRING.smooth, delay: 0.35 }}
      >
        <Image
          src={image.src}
          alt={filtered ? '' : alt}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="object-contain object-bottom"
        />
      </m.div>
    </m.div>
  );

  return (
    <>
      <svg aria-hidden="true" className="absolute size-0">
        <filter id={filterId} colorInterpolationFilters="sRGB">
          <feComponentTransfer>
            <feFuncA type="table" tableValues="0 0 0 1 1" />
          </feComponentTransfer>
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
      </svg>
      <m.div
        className="pointer-events-none absolute inset-0 z-[3]"
        style={{ clipPath: insideClip }}
      >
        {art(false)}
      </m.div>
      <m.div className="pointer-events-none absolute inset-0 z-[3]" style={{ clipPath: aboveClip }}>
        {art(true)}
      </m.div>
    </>
  );
}
