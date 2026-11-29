import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { PaymentsView } from '@/features/dashboard/components/payments/PaymentsView';

import PaymentsLoading from './loading';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.dashboard');
  return { title: t('payments') };
}

/** Thin page: the view reads the demo store (seeded in the layout) and the URL filters. */
export default function PaymentsPage() {
  return (
    <Suspense fallback={<PaymentsLoading />}>
      <PaymentsView />
    </Suspense>
  );
}
