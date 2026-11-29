'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';
import { LayoutGroup } from 'motion/react';
import { useTranslations } from 'next-intl';

import { Link } from '@/i18n/navigation';
import type { PortalHref, PortalTabItem } from '@/lib/config/site';
import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface PortalTabBarProps {
  tabs: PortalTabItem[];
  activeKey: PortalTabItem['key'] | null;
  /** Resolves a tab href (keeps the demo persona in the query). */
  hrefFor: (href: PortalHref) => string;
}

/**
 * Floating white pill tab bar. Active tab = ink pill with icon + label (layoutId, snappy);
 * inactive tabs are icon-only with an accessible name. Press scales to 0.95.
 */
export function PortalTabBar({ tabs, activeKey, hrefFor }: PortalTabBarProps) {
  const t = useTranslations('nav.portal');
  const uid = useId();

  return (
    <nav aria-label={t('label')} className="rounded-pill bg-surface p-1.5 shadow-float">
      <LayoutGroup id={uid}>
        <ul className="flex items-center gap-1">
          {tabs.map(({ key, href, icon: Icon }) => {
            const active = key === activeKey;
            return (
              <m.li key={key} layout="position" transition={SPRING.snappy}>
                <Link
                  href={hrefFor(href)}
                  scroll={false}
                  aria-current={active ? 'page' : undefined}
                  aria-label={active ? undefined : t(key)}
                  className={cn(
                    'relative isolate inline-flex h-12 min-w-12 items-center justify-center gap-2 rounded-pill text-small font-medium focus-ring transition-[color,scale] duration-ui outline-none active:scale-95',
                    active ? 'px-4 text-surface' : 'px-3 text-ink-600 hover:text-ink-900',
                  )}
                >
                  {active ? (
                    <m.span
                      layoutId={`${uid}-tab`}
                      transition={SPRING.snappy}
                      aria-hidden="true"
                      className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
                    />
                  ) : null}
                  <Icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                  {active ? <span>{t(key)}</span> : null}
                </Link>
              </m.li>
            );
          })}
        </ul>
      </LayoutGroup>
    </nav>
  );
}
