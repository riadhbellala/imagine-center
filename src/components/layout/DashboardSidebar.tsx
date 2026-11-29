import { Logo } from '@/components/shared/Logo';
import { Link } from '@/i18n/navigation';
import { siteConfig } from '@/lib/config/site';

import { DashboardAdminCard } from './DashboardAdminCard';
import { DashboardNav } from './DashboardNav';

/** Floating white panel (r-tile), 12px inset from the viewport. Desktop only. */
export function DashboardSidebar() {
  return (
    <aside className="fixed inset-y-3 start-3 z-40 hidden w-(--sidebar-width) flex-col gap-8 rounded-tile bg-sidebar p-4 shadow-soft lg:flex">
      <Link
        href="/dashboard"
        aria-label={siteConfig.name}
        className="inline-flex h-12 items-center rounded-pill px-4 focus-ring outline-none"
      >
        <Logo />
      </Link>
      <div className="flex-1 overflow-y-auto">
        <DashboardNav />
      </div>
      <DashboardAdminCard />
    </aside>
  );
}
