'use client';

import type { ReactNode } from 'react';
import { ReactLenis } from 'lenis/react';
import { useReducedMotion } from 'motion/react';

/** Offset under the floating nav when scrolling to an anchor. */
export const NAV_OFFSET = -96;

interface SmoothScrollProps {
  children: ReactNode;
}

/** Lenis smooth scrolling (lerp 0.1), wired to in-page anchors. Off for reduced motion. */
export function SmoothScroll({ children }: SmoothScrollProps) {
  const reduce = useReducedMotion();
  if (reduce) return <>{children}</>;
  return (
    <ReactLenis root options={{ lerp: 0.1, anchors: { offset: NAV_OFFSET } }}>
      {children}
    </ReactLenis>
  );
}
