import { Suspense } from 'react';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { AttendanceView } from '@/features/dashboard/components/attendance/AttendanceView';

import AttendanceLoading from './loading';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('nav.dashboard');
  return { title: t('attendance') };
}

/** Thin page: the view reads the demo store (seeded in the layout) and ?group / ?rollcall. */
export default function AttendancePage() {
  return (
    <Suspense fallback={<AttendanceLoading />}>
      <AttendanceView />
    </Suspense>
  );
}
