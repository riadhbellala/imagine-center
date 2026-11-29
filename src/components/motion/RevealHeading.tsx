import { cn } from '@/lib/utils/cn';

import { SplitText } from './SplitText';

interface RevealHeadingProps {
  muted: string;
  strong?: string;
  /** ONE serif-italic accent phrase (the area's serif moment). */
  accent?: string;
  as?: 'h1' | 'h2' | 'h3';
  size?: 'h1' | 'h2' | 'h3' | 'display';
  tone?: 'light' | 'dark';
  id?: string;
  className?: string;
}

const SIZE = {
  display: 'text-display',
  h1: 'text-h1',
  h2: 'text-h2',
  h3: 'text-h3',
} as const;

/**
 * Two-tone heading whose words rise from masks in view.
 * No label above it: the heading carries the section on its own.
 */
export function RevealHeading({
  muted,
  strong = '',
  accent,
  as: Heading = 'h2',
  size = 'display',
  tone = 'light',
  id,
  className,
}: RevealHeadingProps) {
  const onDark = tone === 'dark';
  const mutedCount = muted.split(' ').length;
  const strongText = [strong, accent].filter(Boolean).join(' ');

  return (
    <Heading
      id={id}
      className={cn(SIZE[size], onDark ? 'text-surface' : 'text-ink-900', className)}
    >
      <SplitText
        text={muted}
        className={cn('block', onDark ? 'text-surface/45' : 'text-ink-400')}
      />
      <span className="block">
        <SplitText
          text={strongText}
          delay={mutedCount * 0.06}
          lastWordClassName={accent ? 'font-accent-italic pe-[0.06em]' : undefined}
        />
      </span>
    </Heading>
  );
}
