'use client';

import type { PointerEvent } from 'react';
import * as m from 'motion/react-m';
import { useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react';

import { useFinePointer } from '@/components/motion/useFinePointer';
import { MediaImage } from '@/components/shared/MediaImage';
import { SPRING_CONFIG } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';

interface TestPhotoProps {
  image: ImageAsset | null;
  alt: string;
  fallbackLabel: string;
  level: string;
  levelLabel: string;
}

/** Photo card with a floating CEFR badge. Pointer parallax: photo −8px, badge +8px (depth). */
export function TestPhoto({ image, alt, fallbackLabel, level, levelLabel }: TestPhotoProps) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const nx = useSpring(useMotionValue(0), SPRING_CONFIG.float);
  const ny = useSpring(useMotionValue(0), SPRING_CONFIG.float);
  const photoX = useTransform(nx, (v) => v * -8);
  const photoY = useTransform(ny, (v) => v * -8);
  const badgeX = useTransform(nx, (v) => v * 8);
  const badgeY = useTransform(ny, (v) => v * 8);

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!fine || reduce) return;
    const rect = event.currentTarget.getBoundingClientRect();
    nx.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
    ny.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
  }

  return (
    <div
      className="relative h-full min-h-[24rem] overflow-hidden rounded-sheet"
      onPointerMove={move}
      onPointerLeave={() => {
        nx.set(0);
        ny.set(0);
      }}
    >
      <m.div className="absolute -inset-4" style={{ x: photoX, y: photoY }}>
        <MediaImage
          image={image}
          alt={alt}
          fallbackLabel={fallbackLabel}
          sizes="(min-width: 1280px) 60vw, 100vw"
          className="absolute inset-0"
          imageClassName="object-[50%_30%]"
        />
      </m.div>
      <m.div className="absolute end-5 top-5 md:end-8 md:top-8" style={{ x: badgeX, y: badgeY }}>
        <m.div
          className="flex items-center gap-3 rounded-card bg-surface p-2 pe-5 text-ink-900 shadow-float"
          animate={reduce ? undefined : { y: [-4, 4] }}
          transition={{ duration: 4.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
        >
          <span
            dir="ltr"
            className="inline-flex size-14 items-center justify-center rounded-pill border-4 border-brand text-h4 tabular-nums"
          >
            {level}
          </span>
          <span className="text-small font-medium">{levelLabel}</span>
        </m.div>
      </m.div>
    </div>
  );
}
