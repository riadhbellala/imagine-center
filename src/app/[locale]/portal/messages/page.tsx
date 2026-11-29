import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { MessagesScreen } from '@/features/portal/components/MessagesScreen';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.portal');
  return { title: t('messages') };
}

export default function PortalMessagesPage() {
  return (
    <main id="main">
      <MessagesScreen />
    </main>
  );
}
