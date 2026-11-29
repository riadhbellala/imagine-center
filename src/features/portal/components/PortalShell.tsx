'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

import { PortalTabBar } from '@/components/layout/PortalTabBar';
import { AppToaster } from '@/components/shared/AppToaster';
import { usePathname, useRouter } from '@/i18n/navigation';
import { portalTabs } from '@/lib/config/site';

import { usePortal } from '../lib/portal-context';
import { ScreenTransition } from './ScreenTransition';

interface PortalShellProps {
  children: ReactNode;
}

/**
 * The student app, full screen on every device (safe areas respected), with the floating tab
 * bar. The screen element is the portal target for sheets and the containing block for toasts
 * (transform-gpu).
 */
export function PortalShell({ children }: PortalShellProps) {
  const { persona, href, setScreen } = usePortal();
  const pathname = usePathname();
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabs = portalTabs[persona];
  const index = tabs.findIndex((tab) => tab.href === pathname);

  // Direction of travel along the tab bar, derived while rendering (previous-value pattern).
  const [travel, setTravel] = useState({ index, direction: 0 });
  if (travel.index !== index && index !== -1) {
    setTravel({ index, direction: travel.index === -1 ? 0 : index > travel.index ? 1 : -1 });
  }

  useEffect(() => {
    // A route of the other persona (e.g. /portal/courses?persona=abroad) → that persona's home.
    if (index === -1) router.replace(href('/portal'), { scroll: false });
  }, [index, href, router]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [pathname, persona]);

  return (
    <div
      ref={setScreen}
      className="relative isolate flex h-dvh w-full transform-gpu flex-col overflow-hidden bg-canvas"
    >
      <div
        ref={scrollRef}
        data-lenis-prevent
        className="flex-1 [scrollbar-width:none] overflow-y-auto overscroll-contain pt-[env(safe-area-inset-top)]"
      >
        <div className="mx-auto w-full max-w-[30rem] pb-32 md:max-w-3xl md:px-4 lg:max-w-6xl lg:px-8 lg:pt-4">
          <ScreenTransition key={`${persona}${pathname}`} direction={travel.direction}>
            {children}
          </ScreenTransition>
        </div>
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-linear-to-t from-canvas via-canvas/80 to-transparent"
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <div className="pointer-events-auto">
          <PortalTabBar tabs={tabs} activeKey={tabs[index]?.key ?? null} hrefFor={href} />
        </div>
      </div>
      <AppToaster placement="top" />
    </div>
  );
}
