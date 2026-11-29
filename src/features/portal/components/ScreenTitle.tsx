import type { ReactNode } from 'react';

import { RevealHeading } from '@/components/motion/RevealHeading';

interface ScreenTitleProps {
  muted: string;
  strong: string;
  aside?: ReactNode;
}

/** Tab screen heading: two-tone, short word-mask entrance. */
export function ScreenTitle({ muted, strong, aside }: ScreenTitleProps) {
  return (
    <header className="flex items-end justify-between gap-3 px-5 pt-6 pb-1">
      <RevealHeading
        as="h1"
        size="h2"
        muted={muted}
        strong={strong}
        className="lg:text-[2.25rem]"
      />
      {aside}
    </header>
  );
}
