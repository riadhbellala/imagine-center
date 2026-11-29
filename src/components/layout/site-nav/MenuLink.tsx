'use client';

import type { MouseEvent } from 'react';
import { ArrowUpRight } from 'lucide-react';
import * as m from 'motion/react-m';
import { useReducedMotion } from 'motion/react';

import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils/cn';

import type { NavEntry } from './types';

interface MenuLinkProps {
  item: NavEntry;
  index: number;
  current: boolean;
  /** Another link is hovered/focused → this one recedes. */
  dimmed: boolean;
  highlighted: boolean;
  onHighlight: (id: string | null) => void;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, item: NavEntry) => void;
  linkRef?: (node: HTMLAnchorElement | null) => void;
}

/**
 * Huge menu link: small number, word-mask reveal after the panel opens (60ms stagger), shift
 * toward the reading direction + arrow on hover/focus; the current section carries a dot.
 */
export function MenuLink({
  item,
  index,
  current,
  dimmed,
  highlighted,
  onHighlight,
  onNavigate,
  linkRef,
}: MenuLinkProps) {
  const reduce = useReducedMotion();

  return (
    <li>
      <Link
        ref={linkRef}
        href={item.href}
        onClick={(event) => onNavigate(event, item)}
        onPointerEnter={() => onHighlight(item.id)}
        onFocus={() => onHighlight(item.id)}
        aria-current={current ? 'location' : undefined}
        className={cn(
          'group/link flex items-start gap-4 rounded-card py-1 text-surface focus-ring transition-[color,translate] duration-[450ms] ease-out outline-none focus-visible:outline-surface md:gap-6',
          dimmed ? 'text-surface/35' : 'text-surface',
          highlighted && 'translate-x-2 rtl:-translate-x-2',
        )}
      >
        <span className="mt-[0.9em] w-6 shrink-0 text-caption text-surface/50 tabular-nums md:mt-[1.4em]">
          {item.number}
        </span>
        <span className="overflow-hidden pb-[0.08em]">
          <m.span
            className="flex items-center gap-4 text-[clamp(2.25rem,6vw,5.5rem)] leading-[1.02] font-medium tracking-[-0.04em] max-md:text-[clamp(2.25rem,9vw,3rem)]"
            initial={reduce ? { opacity: 0 } : { y: '110%' }}
            animate={reduce ? { opacity: 1 } : { y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={
              reduce
                ? { duration: 0.2 }
                : { duration: 0.7, delay: 0.28 + index * 0.06, ease: [0.2, 0.8, 0.2, 1] }
            }
          >
            {item.label}
            {current ? (
              <span aria-hidden="true" className="size-2.5 shrink-0 rounded-pill bg-surface" />
            ) : null}
            <ArrowUpRight
              aria-hidden="true"
              strokeWidth={1.5}
              className={cn(
                'size-[0.55em] shrink-0 transition-[opacity,translate] duration-[450ms] ease-out rtl:-scale-x-100',
                highlighted
                  ? 'translate-x-0 -translate-y-0 opacity-100 group-hover/link:translate-x-1 group-hover/link:-translate-y-1 rtl:group-hover/link:-translate-x-1'
                  : '-translate-x-2 translate-y-2 opacity-0 rtl:translate-x-2',
              )}
            />
          </m.span>
        </span>
      </Link>
    </li>
  );
}
