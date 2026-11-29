import { getTranslations } from 'next-intl/server';

import { OverviewView } from '@/features/dashboard/components/OverviewView';
import { getDashboardOverview, getGroups } from '@/lib/data';

export default async function DashboardOverviewPage() {
  const [overview, groups, tl] = await Promise.all([
    getDashboardOverview(),
    getGroups(),
    getTranslations('home.languageNames'),
  ]);

  return (
    <OverviewView
      overview={overview}
      groups={groups.map((group) => ({
        id: group.id,
        label: `${tl(group.languageId)} ${group.level}`,
      }))}
    />
  );
}
