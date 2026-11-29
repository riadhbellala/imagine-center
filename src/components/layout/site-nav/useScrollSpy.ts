'use client';

import { useEffect, useState } from 'react';

import type { NavEntry } from './types';

/**
 * Current nav entry from the sections in view (a thin band around the viewport middle) and
 * whether the hero has left the viewport. Pages without the hero count as "past hero".
 */
export function useScrollSpy(items: NavEntry[], heroId: string) {
  const [activeId, setActiveId] = useState<string | null>(items[0]?.id ?? null);
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    const owner = new Map<string, string>();
    items.forEach((item) => item.watch.forEach((id) => owner.set(id, item.id)));
    const elements = [...owner.keys()]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const spy = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((entry) => entry.isIntersecting);
        if (hit) setActiveId(owner.get(hit.target.id) ?? null);
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    elements.forEach((el) => spy.observe(el));

    const hero = document.getElementById(heroId);
    let heroObserver: IntersectionObserver | null = null;
    let frame = 0;
    if (hero) {
      heroObserver = new IntersectionObserver(
        ([entry]) => setPastHero(entry ? !entry.isIntersecting : true),
        { rootMargin: '-96px 0px 0px 0px' },
      );
      heroObserver.observe(hero);
    } else {
      // No hero on this page: show the corner extras straight away.
      frame = requestAnimationFrame(() => {
        setPastHero(true);
        setActiveId(null);
      });
    }
    return () => {
      cancelAnimationFrame(frame);
      spy.disconnect();
      heroObserver?.disconnect();
    };
  }, [items, heroId]);

  return { activeId, pastHero };
}
