import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { FileScreen } from '@/features/portal/components/FileScreen';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.portal');
  return { title: t('file') };
}

export default function PortalFilePage() {
  return (
    <main id="main">
      <FileScreen />
    </main>
  );
}
