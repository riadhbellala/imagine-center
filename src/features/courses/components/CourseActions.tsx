'use client';

import { ArrowUpRight } from 'lucide-react';

import { UnderlineBar, underlineLink } from '@/components/motion/AnimatedUnderline';
import { FillButton } from '@/components/motion/FillButton';
import { Magnetic } from '@/components/motion/Magnetic';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

interface CourseActionsProps {
  seeGroups: string;
  test: string;
}

/** "Voir les groupes" scrolls (inside the overlay or the page) + the test link. */
export function CourseActions({ seeGroups, test }: CourseActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      <Magnetic>
        <FillButton
          variant="light"
          arrow
          onClick={() =>
            document
              .getElementById('groupes')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' })
          }
        >
          {seeGroups}
        </FillButton>
      </Magnetic>
      <Link
        href="/placement-test"
        className={cn(
          underlineLink,
          'rounded-pill text-small font-medium text-surface focus-ring outline-none focus-visible:outline-surface',
        )}
      >
        {test}
        <ArrowUpRight className="size-4 rtl:-scale-x-100" strokeWidth={1.75} aria-hidden="true" />
        <UnderlineBar />
      </Link>
    </div>
  );
}
