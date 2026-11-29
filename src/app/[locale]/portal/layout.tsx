import { Suspense } from 'react';
import { notFound } from 'next/navigation';

import { PortalShell } from '@/features/portal/components/PortalShell';
import { PortalShellFallback } from '@/features/portal/components/PortalShellFallback';
import { PortalProvider, type PortalData } from '@/features/portal/lib/portal-context';
import { DEMO_PERSONAS, DEMO_TIME, DEMO_TODAY } from '@/lib/config/demo';
import {
  getAnnouncements,
  getBranches,
  getLibrary,
  getPortalStudent,
  getStudentAttendanceRate,
  getStudentPayments,
  getStudentSchedule,
  getStudyAbroadFile,
} from '@/lib/data';

/** The week after DEMO_TODAY (any day in it works for getStudentSchedule). */
function nextWeekOf(iso: string): string {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 7);
  return date.toISOString().slice(0, 10);
}

/**
 * Student portal: data for both demo personas is read once here (mock now, Supabase later);
 * the persona itself comes from ?persona= on the client, hence the Suspense boundary.
 */
export default async function PortalLayout({ children }: LayoutProps<'/[locale]/portal'>) {
  const id = DEMO_PERSONAS.languages.studentId;
  const [portalStudent, thisWeek, nextWeek, payments, attendance, announcements, file, branches] =
    await Promise.all([
      getPortalStudent(id),
      getStudentSchedule(id, DEMO_TODAY),
      getStudentSchedule(id, nextWeekOf(DEMO_TODAY)),
      getStudentPayments(id),
      getStudentAttendanceRate(id),
      getAnnouncements(),
      getStudyAbroadFile(DEMO_PERSONAS.abroad.fileId),
      getBranches(),
    ]);
  if (!portalStudent || !file) notFound();
  const library = await getLibrary(portalStudent.group.id);

  const data: PortalData = {
    today: DEMO_TODAY,
    time: DEMO_TIME,
    languages: { ...portalStudent, thisWeek, nextWeek, payments, attendance, library },
    announcements,
    abroad: file,
    abroadPhone: branches.find((b) => b.id === 'studyAbroad')?.phone.e164 ?? '',
  };

  return (
    <Suspense fallback={<PortalShellFallback />}>
      <PortalProvider data={data}>
        <PortalShell>{children}</PortalShell>
      </PortalProvider>
    </Suspense>
  );
}
