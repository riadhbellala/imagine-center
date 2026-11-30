'use client';

import { useTranslations } from 'next-intl';

import { usePathname } from '@/i18n/navigation';
import { dashboardNav } from '@/lib/config/site';

/**
 * Two-tone page title resolved from the dashboard nav config. On phones the muted prefix
 * ("Tableau de bord,") is visually hidden so the page name fits beside the actions.
 */
export function DashboardPageTitle() {
  const t = useTranslations('nav.dashboard');
  const pathname = usePathname();

  const current =
    [...dashboardNav].reverse().find((item) => pathname.startsWith(item.href)) ?? dashboardNav[0];

  return (
    <h1 className="truncate text-h3">
      <span className="text-ink-400 max-sm:sr-only">{t('titlePrefix')}</span>{' '}
      <span className="text-ink-900">{t(current.key)}</span>
    </h1>
  );
}
