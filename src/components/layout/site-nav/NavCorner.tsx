'use client';

import { useEffect, useId, useRef, useState, type MouseEvent } from 'react';
import * as m from 'motion/react-m';
import { AnimatePresence, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { useLenis } from 'lenis/react';

import { FillButton } from '@/components/motion/FillButton';
import { NAV_OFFSET } from '@/components/motion/SmoothScroll';
import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Logo } from '@/components/shared/Logo';
import { Link, usePathname } from '@/i18n/navigation';
import { SPRING } from '@/lib/config/motion';
import { siteConfig } from '@/lib/config/site';
import { cn } from '@/lib/utils/cn';

import { MorphMenu, type MenuOrigin } from './MorphMenu';
import { ScrollProgressButton } from './ScrollProgressButton';
import { SectionIndicator } from './SectionIndicator';
import type { NavContact, NavEntry } from './types';
import { useScrollSpy } from './useScrollSpy';

interface NavCornerProps {
  items: NavEntry[];
  heroId: string;
  contacts: NavContact[];
  labels: {
    menu: string;
    open: string;
    close: string;
    indicator: string;
    title: string;
    cta: string;
    rights: string;
    social: string;
    socialNames: { instagram: string; facebook: string };
    tagline: string;
    home: string;
  };
}

/**
 * Corner navigation: logo + section indicator at the start, language / CTA / menu button at
 * the end — no bar. Owns the scroll-spy, the logo collapse and the morph menu state.
 */
export function NavCorner({ items, heroId, contacts, labels }: NavCornerProps) {
  const menuId = useId();
  const pathname = usePathname();
  const lenis = useLenis();
  const reduce = useReducedMotion();
  const cornerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const [origin, setOrigin] = useState<MenuOrigin | null>(null);
  const [compact, setCompact] = useState(false);
  const { activeId, pastHero } = useScrollSpy(items, heroId);
  const current = items.find((item) => item.id === activeId) ?? items[0];

  // Logo: icon only while scrolling down past 200px, full again on the way up / at the top.
  const { scrollY } = useScroll();
  const last = useRef(0);
  useMotionValueEvent(scrollY, 'change', (y) => {
    const down = y > last.current;
    last.current = y;
    const next = y > 200 && down;
    if (y <= 200 || !down || next) setCompact((prev) => (prev === next ? prev : next));
  });

  // Lock the page and let it recede while the menu is open.
  useEffect(() => {
    const root = document.documentElement;
    if (open) {
      root.style.setProperty('--menu-origin', `${window.scrollY + window.innerHeight / 2}px`);
      root.dataset.menu = 'open';
      lenis?.stop();
    } else {
      delete root.dataset.menu;
      lenis?.start();
    }
  }, [open, lenis]);

  function openMenu() {
    const box = buttonRef.current?.getBoundingClientRect();
    if (box) {
      setOrigin({
        top: box.top,
        left: box.left,
        width: box.width,
        height: box.height,
        vw: window.innerWidth,
        vh: window.innerHeight,
      });
    }
    setOpen(true);
  }

  function navigate(event: MouseEvent<HTMLAnchorElement>, item: NavEntry) {
    const target = item.anchor && pathname === '/' ? document.getElementById(item.anchor) : null;
    setOpen(false);
    if (!target) return;
    event.preventDefault();
    const isTop = item.anchor === heroId;
    // Scroll once the panel has folded back into the button.
    window.setTimeout(
      () => {
        if (lenis) {
          lenis.start();
          lenis.scrollTo(isTop ? 0 : target, { offset: NAV_OFFSET });
        } else if (isTop) window.scrollTo({ top: 0 });
        else target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
        history.replaceState(null, '', isTop ? window.location.pathname : `#${item.anchor}`);
      },
      reduce ? 0 : 420,
    );
  }

  const showExtras = pastHero && !open;
  const showCta = showExtras && activeId !== 'test';

  return (
    <>
      <div
        ref={cornerRef}
        className="vt-nav pointer-events-none fixed inset-x-4 top-5 z-[60] flex items-start justify-between gap-3 md:inset-x-6 print:hidden"
      >
        <div className="flex items-center gap-2">
          <Link
            href="/"
            aria-label={`${siteConfig.name} — ${labels.home}`}
            className="pointer-events-auto inline-flex h-[52px] items-center rounded-pill bg-surface px-3.5 shadow-soft focus-ring outline-none"
          >
            <Logo collapsed={compact} />
          </Link>
          <AnimatePresence initial={false}>
            {showExtras && current ? (
              <m.div
                key="indicator"
                className="pointer-events-auto hidden sm:block"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={SPRING.snappy}
              >
                <SectionIndicator
                  number={current.number}
                  label={current.label}
                  ariaLabel={labels.indicator.replace('{section}', current.label)}
                  onOpen={openMenu}
                />
              </m.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-2">
          <div
            className={cn(
              'pointer-events-auto hidden rounded-pill bg-surface p-1.5 shadow-soft transition-opacity duration-ui sm:block',
              open && 'pointer-events-none opacity-0',
            )}
          >
            <LanguageSwitcher />
          </div>
          <AnimatePresence initial={false}>
            {showCta ? (
              <m.div
                key="cta"
                className="pointer-events-auto hidden md:block"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={SPRING.snappy}
              >
                <FillButton href="/placement-test" size="lg" className="h-[52px] shadow-soft">
                  {labels.cta}
                </FillButton>
              </m.div>
            ) : null}
          </AnimatePresence>
          <div className="pointer-events-auto">
            <ScrollProgressButton
              open={open}
              label={labels.menu}
              ariaLabel={open ? labels.close : labels.open}
              controls={menuId}
              buttonRef={buttonRef}
              onToggle={() => (open ? setOpen(false) : openMenu())}
            />
          </div>
        </div>
      </div>

      <MorphMenu
        id={menuId}
        open={open}
        onOpenChange={setOpen}
        origin={origin}
        items={items}
        activeId={activeId}
        contacts={contacts}
        ignoreRef={cornerRef}
        onNavigate={navigate}
        labels={labels}
      />
    </>
  );
}
