import { useTranslations } from 'next-intl';

import { Avatar, AvatarFallback } from '@/components/ui/avatar';

/** Sidebar footer: who is signed in. Inset well inside the white panel. */
export function DashboardAdminCard() {
  const t = useTranslations('nav.dashboard');
  const td = useTranslations('dashboard');

  return (
    <div className="flex items-center gap-3 rounded-card bg-surface-inset p-3">
      <Avatar className="size-10">
        <AvatarFallback className="bg-ink-900 text-caption text-surface">
          {td('accountInitials')}
        </AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-small font-medium text-ink-900">{t('adminName')}</span>
        <span className="truncate text-caption text-ink-600">{t('adminRole')}</span>
      </div>
    </div>
  );
}
