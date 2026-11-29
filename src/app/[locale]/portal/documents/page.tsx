import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { DocumentsScreen } from '@/features/portal/components/DocumentsScreen';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.portal');
  return { title: t('documents') };
}

export default function PortalDocumentsPage() {
  return (
    <main id="main">
      <DocumentsScreen />
    </main>
  );
}
