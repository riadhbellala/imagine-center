'use client';

import { useEffect, useLayoutEffect } from 'react';
import { usePathname } from 'next/navigation';

import { canMorph, readOrigin, setMorphPhase } from '../lib/course-morph';
import { setPopStateHandler } from '../lib/popstate-gate';

const COURSE_PATH = /\/cours\/[^/]+\/?$/;

/**
 * Lets the card ↔ header morph play on back / forward too. React renders native `popstate`
 * navigations synchronously, without view transitions; replaying the event a tick later makes
 * it an ordinary transition, so the header shrinks back into the card it came from.
 */
export function CourseMorphController() {
  const pathname = usePathname();

  // Runs inside the transition's update, before React measures the card: put the page back
  // where the card was clicked, so the card is in place to receive the morph.
  useLayoutEffect(() => {
    if (COURSE_PATH.test(pathname)) {
      window.history.scrollRestoration = 'auto';
      return;
    }
    const origin = readOrigin();
    if (window.history.scrollRestoration !== 'manual' || origin?.path !== pathname) return;
    window.scrollTo({ top: origin.y, behavior: 'instant' });
    window.history.scrollRestoration = 'auto';
  }, [pathname]);

  useEffect(() => {
    let replaying = false;
    setPopStateHandler((event) => {
      if (replaying || !canMorph() || event.hasUAVisualTransition) return;
      const onCourse = document.querySelector('[data-course-header]') !== null;
      if (!onCourse && !COURSE_PATH.test(window.location.pathname)) return;
      event.stopImmediatePropagation();
      // Leaving a course: only the card container morphs back (parts stay inside it).
      setMorphPhase(onCourse ? 'back' : 'open');
      const state: unknown = event.state;
      setTimeout(() => {
        replaying = true;
        window.dispatchEvent(new PopStateEvent('popstate', { state }));
        replaying = false;
      }, 0);
    });
    return () => setPopStateHandler(null);
  }, []);

  return null;
}
