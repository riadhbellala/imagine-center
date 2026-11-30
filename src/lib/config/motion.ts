/** Motion tokens (DESIGN.md › Motion & Interaction) for `motion/react`. */

export const EASE_OUT = [0.2, 0.8, 0.2, 1] as const;
export const EASE_IN_OUT = [0.65, 0, 0.35, 1] as const;

/** Seconds. */
export const DURATION = {
  micro: 0.15,
  ui: 0.22,
  slow: 0.5,
  reveal: 0.6,
  hero: 0.9,
} as const;

/** Spring presets. `snappy` hover/press/tabs · `smooth` expand/layout · `float` parallax follow. */
export const SPRING = {
  snappy: { type: 'spring', stiffness: 420, damping: 34 },
  smooth: { type: 'spring', stiffness: 180, damping: 26 },
  float: { type: 'spring', stiffness: 60, damping: 18 },
} as const;

/** Same presets without `type`, for `useSpring`. */
export const SPRING_CONFIG = {
  snappy: { stiffness: 420, damping: 34 },
  smooth: { stiffness: 180, damping: 26 },
  float: { stiffness: 60, damping: 18 },
} as const;

/** Over-damped settle for the self-assembling form: no visible bounce. */
export const SPRING_SETTLE = { type: 'spring', stiffness: 140, damping: 26, mass: 1 } as const;

/**
 * Entrances run once, as soon as the element's top is ~12% inside the viewport. Not an
 * area ratio: very tall elements (long lists on phones) could never reach one.
 */
export const VIEWPORT = { once: true, amount: 'some', margin: '0px 0px -12% 0px' } as const;

/** Stagger between words / list items (seconds). */
export const STAGGER = 0.06;
