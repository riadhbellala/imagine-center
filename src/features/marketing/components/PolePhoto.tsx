'use client';

import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';

import { MediaImage } from '@/components/shared/MediaImage';
import { DURATION, EASE_OUT } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface PolePhotoProps {
  /** Key of the photo shown (changes trigger the crossfade). */
  photoKey: string;
  image: ImageAsset | null;
  alt: string;
  fallbackLabel: string;
  /** Caption pill at the bottom-start (e.g. the hovered language). */
  caption?: string;
  sizes: string;
  className?: string;
  imageClassName?: string;
}

/** Photo panel of an expanded pole; crossfades (with a soft blur/zoom) when its subject changes. */
export function PolePhoto({
  photoKey,
  image,
  alt,
  fallbackLabel,
  caption,
  sizes,
  className,
  imageClassName,
}: PolePhotoProps) {
  return (
    <div className={cn('relative overflow-hidden rounded-card', className)}>
      <AnimatePresence initial={false}>
        <m.div
          key={photoKey}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.06, filter: 'blur(8px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, transition: { duration: DURATION.ui } }}
          transition={{ duration: DURATION.reveal, ease: EASE_OUT }}
        >
          <MediaImage
            image={image}
            alt={alt}
            fallbackLabel={fallbackLabel}
            sizes={sizes}
            className="absolute inset-0"
            imageClassName={imageClassName}
          />
        </m.div>
      </AnimatePresence>
      <AnimatePresence mode="popLayout" initial={false}>
        {caption ? (
          <m.span
            key={caption}
            initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -6, transition: { duration: DURATION.micro } }}
            transition={{ duration: DURATION.ui, ease: EASE_OUT }}
            className="absolute start-3 bottom-3 z-10 inline-flex h-9 items-center rounded-pill bg-surface px-4 text-small font-medium text-ink-900 shadow-soft"
          >
            {caption}
          </m.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
