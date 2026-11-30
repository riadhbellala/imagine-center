'use client';

import type { MouseEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

import { Link } from '@/i18n/navigation';

import { clearCourseOrigin, hasCourseOrigin } from '../lib/course-origin';

interface CourseBackButtonProps {
  label: string;
}

/**
 * "← Tous les cours": when the course was opened from a card, goes back in history (the header
 * morphs back into that card, scroll restored); otherwise links to /cours.
 */
export function CourseBackButton({ label }: CourseBackButtonProps) {
  const router = useRouter();

  function onClick(event: MouseEvent<HTMLAnchorElement>) {
    if (!hasCourseOrigin() || window.history.length < 2) return;
    event.preventDefault();
    clearCourseOrigin();
    router.back();
  }

  return (
    <Link
      href="/cours"
      onClick={onClick}
      className="inline-flex h-11 items-center gap-2 rounded-pill bg-surface/12 ps-3.5 pe-4 text-small font-medium text-surface focus-ring transition-[background-color,scale] duration-ui outline-none hover:bg-surface/20 focus-visible:outline-surface active:scale-[0.97]"
    >
      <ArrowLeft className="size-4 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
      {label}
    </Link>
  );
}
