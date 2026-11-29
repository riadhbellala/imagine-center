'use client';

import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { Plane } from 'lucide-react';
import * as m from 'motion/react-m';
import { animate, useMotionValue } from 'motion/react';

interface FlightPathProps {
  /** Box the SVG covers (coordinates are measured relative to it). */
  containerRef: RefObject<HTMLElement | null>;
  startRef: RefObject<HTMLElement | null>;
  endRef: RefObject<HTMLElement | null>;
  /** Bumps on every pair change → one flight. */
  flightKey: number;
  /** Seconds before the plane leaves. */
  delay: number;
  disabled: boolean;
}

/**
 * Dashed arc from the BATNA marker to the top of the arch. Each change flies a plane along it
 * (getPointAtLength, rotated to the tangent, written straight to the DOM) while the dashes
 * behind it turn brand blue and fade back. Re-measured on resize; mirrors itself in RTL
 * because it is built from the elements' real positions.
 */
export function FlightPath({
  containerRef,
  startRef,
  endRef,
  flightKey,
  delay,
  disabled,
}: FlightPathProps) {
  const [d, setD] = useState<string | null>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<HTMLSpanElement>(null);
  const progress = useMotionValue(0);
  const trail = useMotionValue(0);
  const maskId = `flight-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    function measure() {
      const box = container?.getBoundingClientRect();
      const a = startRef.current?.getBoundingClientRect();
      const b = endRef.current?.getBoundingClientRect();
      if (!box || !a || !b || a.width === 0 || b.width === 0) return setD(null);
      const sx = a.left + a.width / 2 - box.left;
      const sy = a.top + a.height / 2 - box.top;
      const ex = b.left + b.width / 2 - box.left;
      const ey = b.top - box.top;
      const dx = ex - sx;
      const lift = Math.max(140, Math.abs(dx) * 0.35);
      setD(
        `M ${sx} ${sy} C ${sx + dx * 0.25} ${sy - lift}, ${ex - dx * 0.35} ${ey - lift * 0.9}, ${ex} ${ey}`,
      );
    }
    const frame = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(container);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [containerRef, startRef, endRef]);

  useEffect(() => {
    if (disabled || !d) return;
    const path = pathRef.current;
    const plane = planeRef.current;
    if (!path || !plane) return;
    const length = path.getTotalLength();
    const unsubscribe = progress.on('change', (t) => {
      const at = Math.max(0, Math.min(length, t * length));
      const p = path.getPointAtLength(at);
      const q = path.getPointAtLength(Math.min(length, at + 1));
      const angle = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI + 45;
      plane.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -50%) rotate(${angle}deg)`;
      plane.style.opacity = t <= 0 || t >= 1 ? '0' : '1';
    });
    progress.set(0);
    trail.set(1);
    const flight = animate(progress, 1, { duration: 1.1, delay, ease: [0.65, 0, 0.35, 1] });
    const fade = animate(trail, 0, { duration: 0.8, delay: delay + 1.1 });
    return () => {
      unsubscribe();
      flight.stop();
      fade.stop();
    };
  }, [flightKey, d, delay, disabled, progress, trail]);

  if (!d) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 hidden lg:block">
      <svg className="absolute inset-0 size-full overflow-visible">
        <path
          ref={pathRef}
          d={d}
          fill="none"
          stroke="var(--color-ink-900)"
          strokeOpacity={0.12}
          strokeWidth={1.5}
          strokeDasharray="2 6"
          strokeLinecap="round"
        />
        <defs>
          <mask id={maskId} maskUnits="userSpaceOnUse">
            <m.path
              d={d}
              fill="none"
              stroke="white"
              strokeWidth={8}
              strokeLinecap="round"
              style={{ pathLength: progress }}
            />
          </mask>
        </defs>
        <m.path
          d={d}
          fill="none"
          stroke="var(--color-brand)"
          strokeWidth={1.5}
          strokeDasharray="2 6"
          strokeLinecap="round"
          mask={`url(#${maskId})`}
          style={{ opacity: trail }}
        />
      </svg>
      <span ref={planeRef} className="absolute top-0 left-0 text-brand opacity-0">
        <Plane className="size-5 fill-brand" strokeWidth={1.5} />
      </span>
    </div>
  );
}
