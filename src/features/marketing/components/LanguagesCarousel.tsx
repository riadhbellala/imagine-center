'use client';

import { useCallback, useEffect, useState, type ReactNode } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import * as m from 'motion/react-m';
import { useLocale } from 'next-intl';

import { DragCursor } from '@/components/motion/DragCursor';
import { FillButton } from '@/components/motion/FillButton';
import { FocusGroup } from '@/components/motion/FocusGroup';
import { getDirection } from '@/i18n/routing';

import { LanguagePosterCard, type LanguagePosterData } from './LanguagePosterCard';

interface LanguagesCarouselProps {
  heading: ReactNode;
  aside?: ReactNode;
  items: LanguagePosterData[];
  slideLabels: string[];
  labels: {
    carousel: string;
    prev: string;
    next: string;
    drag: string;
    cta: string;
    featured: string;
    schedule: string;
  };
  ctaHref: string;
}

/** Embla carousel (drag + snap + trimSnaps, RTL-aware), drag cursor, arrows + progress. */
export function LanguagesCarousel({
  heading,
  aside,
  items,
  slideLabels,
  labels,
  ctaHref,
}: LanguagesCarouselProps) {
  const rtl = getDirection(useLocale()) === 'rtl';
  const [viewportRef, api] = useEmblaCarousel({
    direction: rtl ? 'rtl' : 'ltr',
    align: 'start',
    containScroll: 'trimSnaps',
  });
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const sync = useCallback(() => {
    if (!api) return;
    setCanPrev(api.canScrollPrev());
    setCanNext(api.canScrollNext());
    setProgress(Math.min(1, Math.max(0, api.scrollProgress())));
  }, [api]);

  useEffect(() => {
    if (!api) return;
    api.on('init', sync).on('reInit', sync).on('select', sync).on('scroll', sync);
    const frame = requestAnimationFrame(sync);
    return () => {
      cancelAnimationFrame(frame);
      api.off('init', sync).off('reInit', sync).off('select', sync).off('scroll', sync);
    };
  }, [api, sync]);

  const PrevIcon = rtl ? ArrowRight : ArrowLeft;
  const NextIcon = rtl ? ArrowLeft : ArrowRight;

  return (
    <div className="flex flex-col gap-10 md:gap-14">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        {heading}
        <div className="flex flex-col items-start gap-5 md:items-end">
          {aside}
          <div className="flex items-center gap-4">
            <div
              aria-hidden="true"
              className="hidden h-1 w-28 overflow-hidden rounded-pill bg-surface-inset md:block"
            >
              <div
                className="h-full rounded-pill bg-ink-900 transition-transform duration-micro ease-out"
                style={{
                  transform: `scaleX(${Math.max(0.15, progress)})`,
                  transformOrigin: rtl ? 'right' : 'left',
                }}
              />
            </div>
            <div className="flex gap-2">
              <FillButton
                variant="dark"
                size="icon"
                aria-label={labels.prev}
                disabled={!canPrev}
                onClick={() => api?.scrollPrev()}
                icon={<PrevIcon className="size-5" strokeWidth={1.75} aria-hidden="true" />}
              />
              <FillButton
                variant="dark"
                size="icon"
                aria-label={labels.next}
                disabled={!canNext}
                onClick={() => api?.scrollNext()}
                icon={<NextIcon className="size-5" strokeWidth={1.75} aria-hidden="true" />}
              />
            </div>
          </div>
        </div>
      </div>

      <DragCursor label={labels.drag}>
        <div role="region" aria-roledescription="carousel" aria-label={labels.carousel}>
          {/* The sheet clips horizontally; vertical room lets tilted cards breathe. */}
          {/* Reveals every card at once when the carousel enters view (off-screen cards too),
              so the peeking next card is visible on phones. */}
          <m.div
            ref={viewportRef}
            dir={rtl ? 'rtl' : 'ltr'}
            className="-my-8 py-8"
            initial="hidden"
            whileInView="shown"
            viewport={{ once: true, amount: 0.2 }}
          >
            <FocusGroup className="flex touch-pan-y gap-4 md:gap-5">
              {items.map((item, index) => (
                <div
                  key={item.id}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={slideLabels[index]}
                  className="min-w-0 shrink-0 basis-[82%] sm:basis-[46%] md:basis-[330px]"
                >
                  <LanguagePosterCard
                    item={item}
                    index={index}
                    ctaHref={ctaHref}
                    labels={{
                      cta: labels.cta,
                      featured: labels.featured,
                      schedule: labels.schedule,
                    }}
                  />
                </div>
              ))}
            </FocusGroup>
          </m.div>
        </div>
      </DragCursor>
    </div>
  );
}
