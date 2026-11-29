import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { LibraryScreen } from '@/features/portal/components/LibraryScreen';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.portal');
  return { title: t('library') };
}

export default function PortalLibraryPage() {
  return (
    <main id="main">
      <LibraryScreen />
    </main>
  );
}
