'use client';

import { useEffect, useId, useRef } from 'react';
import * as m from 'motion/react-m';
import { animate, useMotionValue, type MotionValue } from 'motion/react';

import { insidePanel, type PortalBox } from '../../lib/portal-geometry';

interface GreetingPathProps {
  d: string | null;
  box: PortalBox | null;
  outsideClip: MotionValue<string>;
  insideClip: MotionValue<string>;
  /** Bumps on every change → the dot travels flag → hand. */
  travelKey: number;
  /** First run waits for the intro (s). */
  delay: number;
  opacity: MotionValue<number>;
}

const DASH = '2 7';

/**
 * Dashed path from the active flag, under the word, into the portal, to the waving hand. Ink on
 * white and white on blue (same split clips as the word). A dot travels it on each change and
 * the dashes behind it light up brand blue, then fade.
 */
export function GreetingPath({
  d,
  box,
  outsideClip,
  insideClip,
  travelKey,
  delay,
  opacity,
}: GreetingPathProps) {
  const pathRef = useRef<SVGPathElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);
  const ringRef = useRef<HTMLSpanElement>(null);
  const progress = useMotionValue(0);
  const trail = useMotionValue(0);
  const draw = useMotionValue(0);
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, '');

  useEffect(() => {
    const controls = animate(draw, 1, { duration: 0.9, delay, ease: [0.65, 0, 0.35, 1] });
    return () => controls.stop();
  }, [draw, delay]);

  useEffect(() => {
    const path = pathRef.current;
    const dot = dotRef.current;
    if (!d || !path || !dot || !box) return;
    const length = path.getTotalLength();
    const unsubscribe = progress.on('change', (t) => {
      const p = path.getPointAtLength(Math.max(0, Math.min(length, t * length)));
      dot.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%)`;
      dot.style.opacity = t <= 0 || t >= 1 ? '0' : '1';
      dot.dataset.inside = insidePanel(box, p.x, p.y) ? 'true' : 'false';
    });
    progress.set(0);
    trail.set(1);
    const wait = travelKey === 0 ? delay + 0.3 : 0;
    const end = path.getPointAtLength(length);
    const ring = ringRef.current;
    if (ring) {
      ring.style.left = `${end.x}px`;
      ring.style.top = `${end.y}px`;
    }
    const flight = animate(progress, 1, { duration: 0.9, delay: wait, ease: [0.65, 0, 0.35, 1] });
    const pulse = ring
      ? animate(
          ring,
          { scale: [0, 1.6], opacity: [0.9, 0] },
          { duration: 0.7, delay: wait + 0.85, ease: [0.2, 0.8, 0.2, 1] },
        )
      : null;
    const fade = animate(trail, 0, { duration: 0.8, delay: wait + 0.9 });
    return () => {
      unsubscribe();
      flight.stop();
      fade.stop();
      pulse?.stop();
    };
    // re-run per travel; d / box changes only re-measure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travelKey, d]);

  if (!d) return null;
  const mask = `greeting-path-${uid}`;

  return (
    <m.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[4]"
      style={{ opacity }}
    >
      <svg className="absolute inset-0 size-full overflow-visible">
        <defs>
          <mask id={`${mask}-draw`} maskUnits="userSpaceOnUse">
            <m.path
              d={d}
              fill="none"
              stroke="white"
              strokeWidth={10}
              style={{ pathLength: draw }}
            />
          </mask>
          <mask id={`${mask}-trail`} maskUnits="userSpaceOnUse">
            <m.path
              d={d}
              fill="none"
              stroke="white"
              strokeWidth={10}
              style={{ pathLength: progress }}
            />
          </mask>
        </defs>
        <path ref={pathRef} d={d} fill="none" stroke="none" />
      </svg>
      <m.svg
        className="absolute inset-0 size-full overflow-visible"
        style={{ clipPath: outsideClip }}
      >
        <path
          d={d}
          fill="none"
          stroke="var(--color-ink-900)"
          strokeOpacity={0.28}
          strokeWidth={1.5}
          strokeDasharray={DASH}
          strokeLinecap="round"
          mask={`url(#${mask}-draw)`}
        />
        <m.path
          d={d}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth={1.5}
          strokeDasharray={DASH}
          strokeLinecap="round"
          mask={`url(#${mask}-trail)`}
          style={{ opacity: trail }}
        />
      </m.svg>
      <m.svg
        className="absolute inset-0 size-full overflow-visible"
        style={{ clipPath: insideClip }}
      >
        <path
          d={d}
          fill="none"
          stroke="var(--color-surface)"
          strokeOpacity={0.35}
          strokeWidth={1.5}
          strokeDasharray={DASH}
          strokeLinecap="round"
          mask={`url(#${mask}-draw)`}
        />
        <m.path
          d={d}
          fill="none"
          stroke="var(--color-surface)"
          strokeWidth={1.5}
          strokeDasharray={DASH}
          strokeLinecap="round"
          mask={`url(#${mask}-trail)`}
          style={{ opacity: trail }}
        />
      </m.svg>
      <span
        ref={ringRef}
        className="absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-pill border-2 border-surface opacity-0"
      />
      <span
        ref={dotRef}
        className="absolute top-0 left-0 size-2.5 rounded-pill bg-brand opacity-0 shadow-soft data-[inside=true]:bg-surface"
      />
    </m.div>
  );
}
