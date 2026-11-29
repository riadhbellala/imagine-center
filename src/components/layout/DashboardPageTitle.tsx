'use client';

import { useTranslations } from 'next-intl';

import { TwoToneHeading } from '@/components/shared/TwoToneHeading';
import { usePathname } from '@/i18n/navigation';
import { dashboardNav } from '@/lib/config/site';

/** Two-tone page title resolved from the dashboard nav config. */
export function DashboardPageTitle() {
  const t = useTranslations('nav.dashboard');
  const pathname = usePathname();

  const current =
    [...dashboardNav].reverse().find((item) => pathname.startsWith(item.href)) ?? dashboardNav[0];

  return (
    <TwoToneHeading
      as="h1"
      size="h3"
      stacked={false}
      muted={t('titlePrefix')}
      strong={t(current.key)}
      className="truncate"
    />
  );
}
