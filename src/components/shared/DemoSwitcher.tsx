'use client';

import * as m from 'motion/react-m';
import { useId } from 'react';
import { useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import { demoNav, type DemoNavItem } from '@/lib/config/site';
import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

function isActive(pathname: string, href: DemoNavItem['href']): boolean {
  if (href === '/' || href === '/placement-test') return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

/**
 * Small floating pill (bottom-start) to switch demo surfaces during the meeting. Collapsed to a
 * dot + the current surface; opens on hover or keyboard focus, so it never covers page content.
 */
export function DemoSwitcher() {
  const t = useTranslations('common.demoSwitcher');
  const pathname = usePathname();
  const uid = useId();

  return (
    <nav
      aria-label={t('label')}
      className="group/demo fixed start-4 bottom-4 z-50 hidden rounded-pill bg-surface p-1 shadow-float sm:block print:hidden"
    >
      <ul className="flex items-center gap-0.5">
        <li
          aria-hidden="true"
          className="inline-flex h-9 items-center gap-2 px-3 text-caption text-ink-600 transition-[opacity,width] duration-ui group-focus-within/demo:hidden group-hover/demo:hidden"
        >
          <span className="size-2 rounded-pill bg-brand" />
          {t(demoNav.find((item) => isActive(pathname, item.href))?.key ?? 'site')}
        </li>
        {demoNav.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li
              key={item.key}
              className="w-0 overflow-hidden opacity-0 group-focus-within/demo:w-auto group-focus-within/demo:opacity-100 group-hover/demo:w-auto group-hover/demo:opacity-100"
            >
              <Link
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'relative isolate inline-flex h-9 pressable items-center rounded-pill px-3 text-caption focus-ring outline-none',
                  active ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
                )}
              >
                {active ? (
                  <m.span
                    layoutId={`${uid}-demo`}
                    transition={SPRING.snappy}
                    aria-hidden="true"
                    className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
                  />
                ) : null}
                {t(item.key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
