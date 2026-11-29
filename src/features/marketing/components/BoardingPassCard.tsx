import { Plane } from 'lucide-react';

import { FOCUS_ITEM } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { MediaImage } from '@/components/shared/MediaImage';
import type { ImageAsset } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface BoardingPassCardProps {
  country: string;
  route: { from: string; to: string };
  routeLabel: string;
  programs: string[];
  image: ImageAsset | null;
  imageAlt: string;
  fallbackLabel: string;
  index: number;
}

/**
 * Boarding pass: photo stub (country over a scrim) · ticket (route, programs). Dashed perforation
 * and two half-circle notches cut out of the card with a mask. Hover: lift + tilt, and the plane
 * flies along the route line ALG → destination, reversing on leave.
 */
export function BoardingPassCard({
  country,
  route,
  routeLabel,
  programs,
  image,
  imageAlt,
  fallbackLabel,
  index,
}: BoardingPassCardProps) {
  return (
    <Reveal from="end" delay={index * 0.08} blur={10} className="h-full">
      <article
        className={cn(
          FOCUS_ITEM,
          'group/pass relative grid h-full min-h-48 grid-cols-[38%_1fr] rounded-card bg-surface text-ink-900 boarding-pass can-hover:hover:-rotate-[1.5deg] rtl:can-hover:hover:rotate-[1.5deg]',
        )}
      >
        <div className="relative overflow-hidden rounded-s-card">
          <MediaImage
            image={image}
            alt={imageAlt}
            fallbackLabel={fallbackLabel}
            sizes="(min-width: 1280px) 170px, 40vw"
            className="absolute inset-0"
            imageClassName="transition-[scale] duration-reveal ease-out group-hover/pass:scale-105"
          />
          <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink-900/75 to-transparent p-3 pt-10">
            <h3 className="text-small font-medium text-surface">{country}</h3>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-5 p-4 ps-6">
          <p
            className="flex items-center gap-3 text-h3 tabular-nums"
            dir="ltr"
            aria-label={routeLabel}
          >
            <span>{route.from}</span>
            <span aria-hidden="true" className="relative h-4 flex-1">
              <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
              <span className="absolute inset-x-0 top-1/2 h-px origin-left scale-x-0 bg-brand transition-[scale] duration-reveal ease-in-out group-hover/pass:scale-x-100" />
              <span className="absolute inset-0 transition-[translate] duration-reveal ease-in-out group-hover/pass:translate-x-[calc(100%-1rem)]">
                <Plane
                  className="size-4 text-ink-400 transition-colors duration-ui group-hover/pass:text-brand"
                  strokeWidth={1.75}
                />
              </span>
            </span>
            <span>{route.to}</span>
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {programs.map((program) => (
              <li
                key={program}
                className="inline-flex h-7 items-center rounded-pill bg-surface-inset px-2.5 text-caption text-ink-600"
              >
                {program}
              </li>
            ))}
          </ul>
        </div>

        <Reveal
          delay={index * 0.08 + 0.4}
          blur={0}
          className="pointer-events-none absolute inset-y-4 start-[38%] w-0"
        >
          <span aria-hidden="true" className="block h-full border-s-2 border-dashed border-line" />
        </Reveal>
      </article>
    </Reveal>
  );
}
