'use client';

import Image from 'next/image';
import * as m from 'motion/react-m';
import { AnimatePresence } from 'motion/react';

import { DURATION, EASE_OUT } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

import type { NavEntry } from './types';

interface MenuPreviewProps {
  item: NavEntry | undefined;
}

/** Preview of the highlighted link: photo (cover) or landmark (on deep blue), crossfading. */
export function MenuPreview({ item }: MenuPreviewProps) {
  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-tile bg-brand-deep">
      <AnimatePresence initial={false}>
        {item?.preview ? (
          <m.div
            key={item.id}
            className={cn('absolute inset-0', item.preview.fit === 'contain' && 'tile-deep')}
            initial={{ opacity: 0, scale: 1.05, filter: 'blur(8px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, transition: { duration: DURATION.ui } }}
            transition={{ duration: DURATION.reveal, ease: EASE_OUT }}
          >
            <Image
              src={item.preview.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 34vw, 0px"
              className={cn(
                item.preview.fit === 'contain'
                  ? 'object-contain object-bottom pt-6'
                  : 'object-cover',
              )}
            />
          </m.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
