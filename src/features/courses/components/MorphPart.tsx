'use client';

import { cloneElement, useSyncExternalStore, type CSSProperties, type ReactElement } from 'react';

import {
  getMorphPhase,
  partName,
  subscribeActiveCard,
  type MorphPart as Part,
} from '../lib/course-morph';

interface MorphPartProps {
  part: Exclude<Part, 'card'>;
  id: string;
  /** One element that accepts `style`. */
  children: ReactElement<{ style?: CSSProperties }>;
}

/**
 * Names a part of the course header (landmark, title, flags) with plain CSS while the page is
 * opening from a card; going back it stays inside the header's morphing block. Plain CSS, not
 * <ViewTransition>: React's duplicate check misreads a name that changes on a mounted component.
 */
export function MorphPart({ part, id, children }: MorphPartProps) {
  const phase = useSyncExternalStore(subscribeActiveCard, getMorphPhase, () => 'open' as const);
  if (phase !== 'open') return children;
  return cloneElement(children, { style: { ...children.props.style, ...partName(part, id) } });
}
