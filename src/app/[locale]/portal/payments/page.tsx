import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { PaymentsScreen } from '@/features/portal/components/PaymentsScreen';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.portal');
  return { title: t('payments') };
}

export default function PortalPaymentsPage() {
  return (
    <main id="main">
      <PaymentsScreen />
    </main>
  );
}
