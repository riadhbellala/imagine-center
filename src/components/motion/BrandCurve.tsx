'use client';

import { useEffect, useId, useRef, useState } from 'react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';

import { EASE_IN_OUT } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

/**
 * The Imagine brand line: one loose hand-drawn stroke that loops back on itself.
 * Three cuts of the same gesture so sections feel related without repeating.
 */
const CURVES = {
  a: 'M-10 180 C 90 60, 210 40, 250 120 C 280 180, 200 230, 170 170 C 140 110, 260 40, 380 70 C 470 92, 520 150, 610 110',
  b: 'M-10 90 C 120 200, 220 220, 290 140 C 340 80, 280 20, 240 70 C 200 120, 300 210, 420 190 C 520 172, 560 110, 610 140',
  c: 'M-10 150 C 80 40, 170 40, 200 110 C 225 170, 160 190, 150 140 C 140 80, 240 60, 320 120 C 380 165, 430 170, 460 120 C 485 80, 440 50, 425 90 C 410 130, 520 170, 610 90',
} as const;

/** Narrowest width/height ratio the stretched loop may take (viewBox is 600/260 ≈ 2.3). */
const MIN_RATIO = 1.7;

export type BrandCurveVariant = keyof typeof CURVES;

interface BrandCurveProps {
  variant?: BrandCurveVariant;
  /** "inView" draws once when scrolled into view; "mount" draws once on load (hero). */
  mode?: 'inView' | 'mount';
  /** Positioning + colour (currentColor), e.g. "inset-x-0 top-0 h-2/3 text-brand/12". */
  className?: string;
  /** Rendered stroke width in px (constant whatever the box size). */
  strokeWidth?: number;
  /** Seconds before drawing starts. */
  delay?: number;
}

/**
 * Brand background drawn behind a section's writing. The visible stroke stretches to its box
 * with a constant pixel width (non-scaling-stroke). It is revealed through a mask stroked in
 * SVG units — dash-based drawing on a non-scaling stroke is measured in screen pixels and stops
 * short, the mask's is measured in path units and always completes.
 */
export function BrandCurve({
  variant = 'a',
  mode = 'inView',
  className,
  strokeWidth = 2.5,
  delay = 0.15,
}: BrandCurveProps) {
  const reduce = useReducedMotion();
  const maskId = `brand-curve-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;
  const d = CURVES[variant];
  const boxRef = useRef<HTMLDivElement>(null);
  // On narrow screens the box turns tall and thin and the loop gets squashed sideways.
  // Cap the drawing's height so its proportions stay close to the original gesture.
  const [height, setHeight] = useState<number | null>(null);

  useEffect(() => {
    const box = boxRef.current;
    if (!box) return;
    const observer = new ResizeObserver(([entry]) => {
      if (!entry) return;
      const { width, height: h } = entry.contentRect;
      setHeight(width / h < MIN_RATIO ? width / MIN_RATIO : null);
    });
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  const play =
    mode === 'mount'
      ? { initial: { pathLength: 0 }, animate: { pathLength: 1 } }
      : {
          initial: { pathLength: 0 },
          whileInView: { pathLength: 1 },
          viewport: { once: true, amount: 0.2 },
        };

  return (
    <div
      ref={boxRef}
      aria-hidden="true"
      className={cn('pointer-events-none absolute -z-10', className)}
    >
      <svg
        style={height === null ? undefined : { height }}
        viewBox="0 0 600 260"
        preserveAspectRatio="none"
        fill="none"
        className="block size-full overflow-visible"
      >
        {reduce ? null : (
          <defs>
            <mask id={maskId} maskUnits="userSpaceOnUse" x="-60" y="-60" width="720" height="380">
              <m.path
                d={d}
                stroke="white"
                strokeWidth={26}
                strokeLinecap="round"
                {...play}
                transition={{ duration: 2.4, delay, ease: EASE_IN_OUT }}
              />
            </mask>
          </defs>
        )}
        <path
          d={d}
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          mask={reduce ? undefined : `url(#${maskId})`}
        />
      </svg>
    </div>
  );
}
