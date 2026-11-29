import type { LucideIcon } from 'lucide-react';

import { FOCUS_ITEM } from '@/components/motion/FocusGroup';
import { Reveal } from '@/components/motion/Reveal';
import { SpotlightCard } from '@/components/motion/SpotlightCard';
import { cn } from '@/lib/utils/cn';

/** Tactile hover shared by bento cells: tilt −1.5° (mirrored in RTL) on top of the FocusGroup lift. */
export const TILT = 'can-hover:hover:-rotate-[1.5deg] rtl:can-hover:hover:rotate-[1.5deg]';

interface WhyCellProps {
  icon: LucideIcon;
  title: string;
  text: string;
  surface: string;
  muted: string;
  spot: 'dark' | 'light';
  className?: string;
  delay: number;
}

/** Text cell: icon top-start (nudges up on hover), title + one line at the bottom. */
export function WhyCell({
  icon: Icon,
  title,
  text,
  surface,
  muted,
  spot,
  className,
  delay,
}: WhyCellProps) {
  return (
    <Reveal delay={delay} className={cn('min-h-56 xl:min-h-0', className)}>
      <SpotlightCard
        tone={spot}
        className={cn(
          FOCUS_ITEM,
          TILT,
          'group/cell flex h-full flex-col justify-between gap-10 rounded-tile p-6',
          surface,
        )}
      >
        <Icon
          className="size-7 transition-[translate] duration-ui ease-out group-hover/cell:-translate-y-0.5"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <div className="flex flex-col gap-2">
          <h3 className="text-h3">{title}</h3>
          <p className={cn('text-small', muted)}>{text}</p>
        </div>
      </SpotlightCard>
    </Reveal>
  );
}
