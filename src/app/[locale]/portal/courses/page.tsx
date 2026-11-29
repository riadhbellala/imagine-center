import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { CoursesScreen } from '@/features/portal/components/CoursesScreen';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.portal');
  return { title: t('courses') };
}

export default function PortalCoursesPage() {
  return (
    <main id="main">
      <CoursesScreen />
    </main>
  );
}
