'use client';

import { useRef, useState, type MouseEvent } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence, useReducedMotion } from 'motion/react';
import { Dialog } from 'radix-ui';

import { FillButton } from '@/components/motion/FillButton';
import { HighlightWord } from '@/components/shared/HighlightWord';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { SocialIcon } from '@/components/shared/SocialIcon';
import { DURATION, EASE_OUT, SPRING } from '@/lib/config/motion';
import { siteConfig } from '@/lib/config/site';

import { MenuLink } from './MenuLink';
import { MenuPreview } from './MenuPreview';
import type { NavContact, NavEntry } from './types';

export interface MenuOrigin {
  top: number;
  left: number;
  width: number;
  height: number;
  vw: number;
  vh: number;
}

interface MorphMenuProps {
  id: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  origin: MenuOrigin | null;
  items: NavEntry[];
  activeId: string | null;
  contacts: NavContact[];
  /** Elements outside the panel that must not count as "outside" (the corner nav). */
  ignoreRef: React.RefObject<HTMLElement | null>;
  onNavigate: (event: MouseEvent<HTMLAnchorElement>, item: NavEntry) => void;
  labels: {
    title: string;
    close: string;
    cta: string;
    rights: string;
    social: string;
    socialNames: { instagram: string; facebook: string };
    tagline: string;
  };
}

/** Desktop panel is inset 12px (r-sheet 40); phones go full screen. */
function panelInset(vw: number) {
  return vw >= 768 ? 12 : 0;
}

/** clip-path that shows only the button's box inside the panel. */
function clipFromButton(o: MenuOrigin) {
  const inset = panelInset(o.vw);
  const top = o.top - inset;
  const left = o.left - inset;
  const right = o.vw - inset - (o.left + o.width);
  const bottom = o.vh - inset - (o.top + o.height);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round ${o.height / 2}px)`;
}

/**
 * The menu grows out of the menu button: a brand panel whose clip-path animates from the
 * button's box to the full panel on the smooth spring (closing reverses into the button;
 * AnimatePresence re-entry makes it interruptible). Radix Dialog gives the modal semantics:
 * focus trap, Escape, focus return.
 */
export function MorphMenu({
  id,
  open,
  onOpenChange,
  origin,
  items,
  activeId,
  contacts,
  ignoreRef,
  onNavigate,
  labels,
}: MorphMenuProps) {
  const reduce = useReducedMotion();
  const [highlighted, setHighlighted] = useState<string | null>(null);
  const firstLink = useRef<HTMLAnchorElement | null>(null);
  const previewItem = items.find((item) => item.id === (highlighted ?? activeId)) ?? items[0];
  const desktop = origin ? origin.vw >= 768 : true;
  const full = `inset(0px 0px 0px 0px round ${desktop ? 40 : 0}px)`;
  const closed = origin ? clipFromButton(origin) : full;

  const panelMotion = reduce
    ? {
        initial: { opacity: 0, scale: 0.98 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.98, transition: { duration: DURATION.ui } },
        transition: { duration: DURATION.ui, ease: EASE_OUT },
      }
    : {
        initial: { clipPath: closed },
        animate: { clipPath: full },
        exit: { clipPath: closed, transition: { ...SPRING.smooth, stiffness: 240 } },
        transition: SPRING.smooth,
      };

  function outside(event: Event) {
    const target = event.target as Node | null;
    if (target && ignoreRef.current?.contains(target)) event.preventDefault();
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <m.div
                className="fixed inset-0 z-40 bg-ink-900/30"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32 }}
              />
            </Dialog.Overlay>
            <Dialog.Content
              asChild
              forceMount
              aria-describedby={undefined}
              onOpenAutoFocus={(event) => {
                event.preventDefault();
                window.setTimeout(() => firstLink.current?.focus(), reduce ? 0 : 320);
              }}
              onPointerDownOutside={outside}
              onInteractOutside={outside}
            >
              <m.div
                id={id}
                {...panelMotion}
                className="fixed inset-0 z-50 flex flex-col overflow-y-auto tile-blue text-surface outline-none md:inset-3 md:rounded-sheet"
                data-lenis-prevent
              >
                <Dialog.Title className="sr-only">{labels.title}</Dialog.Title>
                <Dialog.Close className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-10 focus:rounded-pill focus:bg-surface focus:px-4 focus:py-2 focus:text-ink-900">
                  {labels.close}
                </Dialog.Close>

                <div className="grid flex-1 gap-10 px-6 pt-28 pb-8 md:px-10 lg:grid-cols-12 lg:gap-12 lg:px-14 lg:pb-12">
                  <nav aria-label={labels.title} className="lg:col-span-7 lg:self-center">
                    <ul
                      className="flex flex-col gap-1 md:gap-2"
                      onPointerLeave={() => setHighlighted(null)}
                    >
                      {items.map((item, index) => (
                        <MenuLink
                          key={item.id}
                          item={item}
                          index={index}
                          current={item.id === activeId}
                          highlighted={highlighted === item.id}
                          dimmed={highlighted !== null && highlighted !== item.id}
                          onHighlight={setHighlighted}
                          onNavigate={onNavigate}
                          linkRef={index === 0 ? (node) => (firstLink.current = node) : undefined}
                        />
                      ))}
                    </ul>
                  </nav>

                  <m.aside
                    className="flex flex-col gap-8 lg:col-span-5 lg:self-center"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.12 } }}
                    transition={{
                      duration: DURATION.reveal,
                      delay: reduce ? 0 : 0.45,
                      ease: EASE_OUT,
                    }}
                  >
                    <div className="hidden lg:block">
                      <MenuPreview item={previewItem} />
                    </div>
                    <dl className="grid gap-6 sm:grid-cols-2">
                      {contacts.map((contact) => (
                        <div key={contact.key} className="flex flex-col gap-1.5">
                          <dt className="text-caption text-surface/60">{contact.title}</dt>
                          <dd className="flex flex-col gap-1">
                            <a
                              href={`tel:${contact.phone.e164}`}
                              dir="ltr"
                              className="w-fit rounded-pill text-h4 tabular-nums focus-ring outline-none hover:text-sky focus-visible:outline-surface"
                            >
                              {contact.phone.display}
                            </a>
                            {contact.address ? (
                              <span className="text-small text-surface/70">{contact.address}</span>
                            ) : null}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <div className="flex flex-wrap items-end justify-between gap-6">
                      <p
                        className="text-h3 leading-tight"
                        lang="en"
                        dir="ltr"
                        aria-label={labels.tagline}
                      >
                        <span aria-hidden="true" className="block text-surface/60">
                          {siteConfig.slogan.lead}
                        </span>
                        <span aria-hidden="true" className="block">
                          {siteConfig.slogan.tail}{' '}
                          <HighlightWord delay={0.7}>{siteConfig.slogan.highlight}</HighlightWord>
                          {siteConfig.slogan.end}
                        </span>
                      </p>
                      <ul aria-label={labels.social} className="flex gap-2">
                        {(['instagram', 'facebook'] as const).map((network) => (
                          <li key={network}>
                            <a
                              href={
                                network === 'instagram'
                                  ? siteConfig.instagram.url
                                  : siteConfig.facebookUrl
                              }
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label={labels.socialNames[network]}
                              className="inline-flex size-11 items-center justify-center rounded-pill bg-surface/15 text-surface focus-ring transition-[background-color,color,scale] duration-ui outline-none hover:bg-surface hover:text-brand focus-visible:outline-surface active:scale-95"
                            >
                              <SocialIcon network={network} className="size-5" />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </m.aside>
                </div>

                <m.div
                  className="flex flex-wrap items-center justify-between gap-4 border-t border-surface/15 px-6 py-5 md:px-10 lg:px-14"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: DURATION.slow, delay: reduce ? 0 : 0.55 }}
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-pill bg-surface p-1">
                      <LanguageSwitcher />
                    </div>
                    <FillButton href="/placement-test" variant="light" size="lg" arrow>
                      {labels.cta}
                    </FillButton>
                  </div>
                  <span className="text-caption text-surface/60">{labels.rights}</span>
                </m.div>
              </m.div>
            </Dialog.Content>
          </Dialog.Portal>
        ) : null}
      </AnimatePresence>
    </Dialog.Root>
  );
}
