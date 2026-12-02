/**
 * Hero "portal" geometry. The numbers come from the CSS custom properties on `.hero-portal`
 * (globals.css — the single source of truth); this module turns them into px shapes for the
 * panel, the word colour split and the students' clip, mirrored in RTL.
 */
/**
 * The students cut-out: aspect ratio and anchors as fractions of its box. Adjust `hand` if the
 * image is re-exported (the path ends there and the arrival ring pulses there).
 */
export const studentsArt = {
  ratio: 1024 / 1310,
  hand: { x: 0.37, y: 0.45 },
  /** Top of the highest head. */
  headTop: 0.04,
  /** Faces as [start, end] fractions of the width, left → right. */
  faces: [
    [0.1, 0.33],
    [0.41, 0.59],
    [0.66, 0.88],
  ],
  /** Chest level (fraction of the height): the word's baseline sits here or lower. */
  chest: 0.46,
} as const;

/**
 * Faces measured from the side that faces the word: the image is not mirrored, so in RTL the
 * word meets its right edge. Returns the nearest face start and the farthest face end.
 */
export function faceSpan(rtl: boolean): { near: number; far: number } {
  const starts = studentsArt.faces.map(([a, b]) => (rtl ? 1 - b : a));
  const ends = studentsArt.faces.map(([a, b]) => (rtl ? 1 - a : b));
  return { near: Math.min(...starts), far: Math.max(...ends) };
}

export interface PortalVars {
  xStart: number;
  topStart: number;
  topEnd: number;
  radius: number;
}

export interface PortalBox {
  w: number;
  h: number;
  rtl: boolean;
  vars: PortalVars;
}

function pct(value: string, fallback: number): number {
  const n = parseFloat(value);
  return Number.isFinite(n) ? n / 100 : fallback;
}

export function readPortalVars(el: Element): PortalVars {
  const style = getComputedStyle(el);
  return {
    xStart: pct(style.getPropertyValue('--portal-x-start'), 0.46),
    topStart: pct(style.getPropertyValue('--portal-top-start'), 0.48),
    topEnd: pct(style.getPropertyValue('--portal-top-end'), 0.34),
    radius: parseFloat(style.getPropertyValue('--portal-radius')) || 40,
  };
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/** Panel corners in LTR px for a morph value (0 = portal, 1 = full window) and intro (0 → 1). */
export function panelPoints(box: PortalBox, morph: number, intro: number) {
  const { w, h, vars } = box;
  const x0 = lerp(w * vars.xStart, 0, morph);
  const rise = (1 - intro) * h * 0.7;
  const yStart = Math.min(h, lerp(h * vars.topStart, 0, morph) + rise);
  const angle = (h * vars.topStart - h * vars.topEnd) * (1 - morph) * intro;
  const yEnd = Math.min(h, yStart - angle);
  return { x0, yStart, yEnd, rTop: vars.radius * morph, rBottom: vars.radius };
}

/** Mirror an LTR x in RTL. */
export function mx(box: PortalBox, x: number): number {
  return box.rtl ? box.w - x : x;
}

/** The panel outline as an SVG path (rounded bottom-start corner, rounded top when morphing). */
export function panelPath(box: PortalBox, morph: number, intro: number): string {
  const { w, h } = box;
  const { x0, yStart, yEnd, rTop, rBottom } = panelPoints(box, morph, intro);
  const slope = (yEnd - yStart) / Math.max(1, w - x0);
  const p = (x: number, y: number) => `${mx(box, x)} ${y}`;
  return [
    `M ${p(x0, yStart + rTop)}`,
    `Q ${p(x0, yStart)} ${p(x0 + rTop, yStart + slope * rTop)}`,
    `L ${p(w - rTop, yEnd - slope * rTop)}`,
    `Q ${p(w, yEnd)} ${p(w, yEnd + rTop)}`,
    `L ${p(w, h)}`,
    `L ${p(x0 + rBottom, h)}`,
    `Q ${p(x0, h)} ${p(x0, h - rBottom)}`,
    'Z',
  ].join(' ');
}

/** Everything outside the panel (even-odd hole). */
export function outsidePath(box: PortalBox, morph: number, intro: number): string {
  return `M 0 0 H ${box.w} V ${box.h} H 0 Z ${panelPath(box, morph, intro)}`;
}

/** The panel's vertical strip, open upward: clips the students on the sides and bottom only. */
export function stripPath(box: PortalBox): string {
  const { x0 } = panelPoints(box, 0, 1);
  const a = mx(box, x0);
  const b = mx(box, box.w);
  const left = Math.min(a, b);
  const right = Math.max(a, b);
  return `M ${left} -4000 L ${right} -4000 L ${right} ${box.h} L ${left} ${box.h} Z`;
}

/** The region above the panel's top edge, inside its strip (where heads pop out). */
export function abovePath(box: PortalBox, intro: number): string {
  const { x0, yStart, yEnd } = panelPoints(box, 0, intro);
  const p = (x: number, y: number) => `${mx(box, x)} ${y}`;
  return `M ${p(x0, -4000)} L ${p(box.w, -4000)} L ${p(box.w, yEnd)} L ${p(x0, yStart)} Z`;
}

/** Edge y at an LTR x of the resting panel. */
export function edgeAt(box: PortalBox, ltrX: number): number {
  const { x0, yStart, yEnd } = panelPoints(box, 0, 1);
  return yStart + ((yEnd - yStart) * (ltrX - x0)) / Math.max(1, box.w - x0);
}

/** Is a point inside the resting panel? (for the travelling dot's colour) */
export function insidePanel(box: PortalBox, x: number, y: number): boolean {
  const lx = box.rtl ? box.w - x : x;
  const { x0, yStart, yEnd } = panelPoints(box, 0, 1);
  if (lx < x0) return false;
  const edge = yStart + ((yEnd - yStart) * (lx - x0)) / Math.max(1, box.w - x0);
  return y >= edge;
}
