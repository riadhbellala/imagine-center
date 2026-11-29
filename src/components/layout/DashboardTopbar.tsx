import { useTranslations } from 'next-intl';

import { LanguageSwitcher } from '@/components/shared/LanguageSwitcher';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

import { CommandPalette } from './CommandPalette';
import { DashboardAdminCard } from './DashboardAdminCard';
import { DashboardMobileNav } from './DashboardMobileNav';
import { DashboardPageTitle } from './DashboardPageTitle';

/** Top bar on the canvas: two-tone title, ⌘K search, language switch, avatar. */
export function DashboardTopbar() {
  const t = useTranslations('dashboard');

  return (
    <header className="flex min-h-16 items-center gap-3">
      <DashboardMobileNav footer={<DashboardAdminCard />} className="lg:hidden" />
      <div className="min-w-0 flex-1">
        <DashboardPageTitle />
      </div>

      <CommandPalette />

      <LanguageSwitcher className="hidden bg-surface shadow-soft sm:inline-flex" />

      <Avatar className="size-10" role="img" aria-label={t('accountLabel')}>
        <AvatarFallback className="bg-ink-900 text-caption text-surface">
          {t('accountInitials')}
        </AvatarFallback>
      </Avatar>
    </header>
  );
}
