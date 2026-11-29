'use client';

import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Plus } from 'lucide-react';
import * as m from 'motion/react-m';
import { useLocale } from 'next-intl';

import { MediaImage } from '@/components/shared/MediaImage';
import { getDirection } from '@/i18n/routing';
import { SPRING } from '@/lib/config/motion';
import type { ImageAsset } from '@/lib/types';
import { cn } from '@/lib/utils/cn';

interface PoleCardProps {
  id: string;
  tone: 'sky' | 'dark';
  /** The inline side this card grows toward — content enters from there. */
  growsToward: 'start' | 'end';
  /** Photo used as the blurred backdrop while collapsed. */
  backdrop: ImageAsset | null;
  fallbackLabel: string;
  icon: LucideIcon;
  title: string;
  /** One line under the title on the collapsed face. */
  teaser: string;
  expandLabel: string;
  active: boolean;
  onActivate: () => void;
  children: ReactNode;
}

/**
 * One card of the expanding pair. flex-grow animates on the smooth spring (interruptible when
 * the pointer crosses quickly). Expanded content keeps its final width (container units) so it
 * never reflows while the card grows.
 */
export function PoleCard({
  id,
  tone,
  growsToward,
  backdrop,
  fallbackLabel,
  icon: Icon,
  title,
  teaser,
  expandLabel,
  active,
  onActivate,
  children,
}: PoleCardProps) {
  const rtl = getDirection(useLocale()) === 'rtl';
  const panelId = `${id}-panel`;
  const onDark = tone === 'dark';
  const physicalSign = (growsToward === 'end' ? 1 : -1) * (rtl ? -1 : 1);
  const style = { '--from-x': `${16 * physicalSign}px` } as CSSProperties;

  function spotlight(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty('--mx', `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty('--my', `${event.clientY - box.top}px`);
  }

  return (
    <m.div
      data-active={active}
      initial={false}
      animate={{ flexGrow: active ? 2.2 : 1 }}
      transition={SPRING.smooth}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') onActivate();
      }}
      onPointerMove={spotlight}
      style={style}
      className={cn(
        'group/pole spotlight relative isolate overflow-hidden rounded-tile md:min-w-0 md:basis-0',
        onDark ? 'spotlight-dark tile-dark' : 'spotlight-light bg-sky text-ink-900',
      )}
    >
      {/* Collapsed backdrop: the pole's photo, blurred and dimmed. */}
      <div
        aria-hidden="true"
        className={cn(
          'absolute inset-0 -z-10 transition-[opacity,scale,filter] duration-[900ms] ease-out',
          active
            ? 'scale-100 opacity-0 blur-none'
            : 'scale-105 opacity-100 group-hover/pole:scale-110',
        )}
      >
        <MediaImage
          image={backdrop}
          alt=""
          fallbackLabel={fallbackLabel}
          sizes="(min-width: 768px) 360px, 100vw"
          className="absolute inset-0"
        />
        <span className="absolute inset-0 bg-linear-to-t from-ink-900/80 via-ink-900/20 to-transparent" />
      </div>

      <button
        type="button"
        aria-expanded={active}
        aria-controls={panelId}
        onFocus={onActivate}
        onClick={onActivate}
        className={cn(
          'absolute inset-0 z-20 cursor-pointer rounded-tile focus-ring outline-none',
          active && 'pointer-events-none',
        )}
      >
        <span className="sr-only">{active ? title : `${expandLabel} : ${title}`}</span>
      </button>

      {/* Collapsed face — 96px bar on phones; on desktop the photo with the title at the
          bottom and the plus at the top. */}
      <div
        aria-hidden="true"
        className={cn(
          'relative z-[2] flex h-24 items-center gap-4 px-5 transition-[opacity,translate] duration-ui ease-out md:absolute md:inset-0 md:h-auto md:flex-col md:items-start md:justify-end md:p-7',
          active
            ? 'md:pointer-events-none md:translate-y-2 md:opacity-0'
            : 'text-surface md:translate-y-0 md:opacity-100 md:delay-150',
          active && (onDark ? 'text-surface' : 'text-ink-900'),
        )}
      >
        <Icon className="size-6 shrink-0 md:hidden" strokeWidth={1.5} />
        <span className="flex min-w-0 flex-1 flex-col gap-1.5 md:flex-none">
          <span className="text-h4 md:text-h3 md:tracking-[-0.02em]">{title}</span>
          <span className="truncate text-small opacity-70 md:whitespace-normal">{teaser}</span>
        </span>
        <span
          className={cn(
            'inline-flex size-11 shrink-0 items-center justify-center rounded-pill bg-surface text-ink-900 transition-[rotate,scale,background-color,color] duration-[450ms] ease-out group-hover/pole:rotate-90 group-hover/pole:bg-brand group-hover/pole:text-surface md:absolute md:end-6 md:top-6',
            active && 'rotate-45',
          )}
        >
          <Plus className="size-5" strokeWidth={1.75} />
        </span>
      </div>

      {/* Expanded content: grid-rows accordion on phones, fixed-width layer on desktop. */}
      <div
        id={panelId}
        aria-hidden={!active}
        inert={!active}
        className={cn(
          'relative z-[2] grid transition-[grid-template-rows] duration-slow ease-out md:absolute md:inset-y-0 md:start-0 md:block md:w-[calc((100cqw-12px)*2.2/3.2)]',
          active ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] md:pointer-events-none',
        )}
      >
        <div className="min-h-0 overflow-hidden md:h-full">{children}</div>
      </div>
    </m.div>
  );
}
