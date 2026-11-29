'use client';

import { useId } from 'react';
import * as m from 'motion/react-m';
import { useLocale, useTranslations } from 'next-intl';

import { Link, usePathname } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { SPRING } from '@/lib/config/motion';
import { cn } from '@/lib/utils/cn';

interface LanguageSwitcherProps {
  className?: string;
}

/** FR / عربي segmented pill. The ink active pill glides on hover-free state change. */
export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const t = useTranslations('common.languageSwitcher');
  const activeLocale = useLocale();
  const pathname = usePathname();
  const uid = useId();

  return (
    <div
      role="group"
      aria-label={t('label')}
      className={cn(
        'inline-flex h-10 items-center gap-0.5 rounded-pill bg-surface-inset p-1',
        className,
      )}
    >
      {routing.locales.map((locale) => {
        const isActive = locale === activeLocale;
        return (
          <Link
            key={locale}
            href={pathname}
            locale={locale}
            lang={locale}
            hrefLang={locale}
            aria-current={isActive ? 'true' : undefined}
            className={cn(
              'relative isolate inline-flex h-full min-w-10 items-center justify-center rounded-pill px-3 text-caption focus-ring transition-[color,scale] duration-ui outline-none active:scale-[0.97]',
              isActive ? 'text-surface' : 'text-ink-600 hover:text-ink-900',
            )}
          >
            {isActive ? (
              <m.span
                layoutId={`${uid}-locale`}
                transition={SPRING.snappy}
                aria-hidden="true"
                className="absolute inset-0 -z-10 rounded-pill bg-ink-900"
              />
            ) : null}
            <span className="relative">{t(locale)}</span>
            <span className="sr-only"> {t(`${locale}Full`)}</span>
          </Link>
        );
      })}
    </div>
  );
}
