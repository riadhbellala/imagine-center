import Image from 'next/image';
import { ImageIcon } from 'lucide-react';

import type { ImageAsset } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface MediaImageProps {
  /** null when the file is missing → neutral sky block, never a broken image. */
  image: ImageAsset | null;
  alt: string;
  /** Shown to screen readers when the photo is missing. */
  fallbackLabel: string;
  sizes: string;
  priority?: boolean;
  /** Wrapper classes (size, radius, aspect). */
  className?: string;
  /** Classes for the <img> (object-position, hover zoom…). */
  imageClassName?: string;
}

/** Photo that fills its frame (object-cover) with a graceful placeholder. */
export function MediaImage({
  image,
  alt,
  fallbackLabel,
  sizes,
  priority = false,
  className,
  imageClassName,
}: MediaImageProps) {
  return (
    <div className={cn('relative overflow-hidden', className)}>
      {image ? (
        <Image
          src={image.src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn('object-cover', imageClassName)}
        />
      ) : (
        <div
          role="img"
          aria-label={fallbackLabel}
          className="absolute inset-0 flex items-center justify-center bg-sky text-brand/50"
        >
          <ImageIcon className="size-8" strokeWidth={1.5} aria-hidden="true" />
        </div>
      )}
    </div>
  );
}
