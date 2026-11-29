'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';
import { useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import { SPRING } from '@/lib/config/motion';
import { dashboardNav, type DashboardNavItem } from '@/lib/config/site';
import { cn } from '@/lib/utils/cn';

interface DashboardNavProps {
  onNavigate?: () => void;
}

function isActive(pathname: string, href: DashboardNavItem['href']): boolean {
  return href === '/dashboard' ? pathname === href : pathname.startsWith(href);
}

/** Sidebar nav with the ink active pill. */
export function DashboardNav({ onNavigate }: DashboardNavProps) {
  const t = useTranslations('nav.dashboard');
  const pathname = usePathname();
  const uid = useId();

  return (
    <nav aria-label={t('label')}>
      <ul className="flex flex-col gap-1">
        {dashboardNav.map(({ key, href, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <li key={key}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative isolate flex h-11 pressable items-center gap-3 rounded-pill px-4 text-small focus-ring outline-none',
                  active
                    ? 'text-sidebar-primary-foreground'
                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )}
              >
                {active ? (
                  <m.span
                    layoutId={`${uid}-dash`}
                    transition={SPRING.snappy}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-pill bg-sidebar-primary"
                  />
                ) : null}
                <Icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden="true" />
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
