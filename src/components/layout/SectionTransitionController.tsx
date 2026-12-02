'use client';

import { useEffect, useRef } from 'react';

import { usePathname } from '@/i18n/navigation';
import { canMorph } from '@/features/courses/lib/course-morph';
import { setPopStateHandler } from '@/features/courses/lib/popstate-gate';

/** The app section of a locale-less path: site, placement-test, dashboard or portal. */
function sectionOf(path: string): string {
  const first = path.split('/').filter(Boolean)[0] ?? '';
  return ['placement-test', 'dashboard', 'portal'].includes(first) ? first : 'site';
}

/** Strips the locale prefix from a browser path (/fr/portal → /portal). */
function stripLocale(path: string): string {
  return path.replace(/^\/(fr|ar)(?=\/|$)/, '') || '/';
}

/**
 * Back / forward between sections plays the same page transition as a click
 * (app/[locale]/template.tsx): the popstate gate replays the event as a transition.
 */
export function SectionTransitionController() {
  const pathname = usePathname();
  const rendered = useRef(pathname);

  useEffect(() => {
    rendered.current = pathname;
  }, [pathname]);

  useEffect(() => {
    setPopStateHandler('section', () => {
      if (!canMorph()) return false;
      return sectionOf(rendered.current) !== sectionOf(stripLocale(window.location.pathname));
    });
    return () => setPopStateHandler('section', null);
  }, []);

  return null;
}
