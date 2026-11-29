import { DashboardSidebar } from '@/components/layout/DashboardSidebar';
import { DashboardTopbar } from '@/components/layout/DashboardTopbar';
import { AppToaster } from '@/components/shared/AppToaster';
import { SkipLink } from '@/components/shared/SkipLink';
import { DemoStoreProvider } from '@/features/dashboard/lib/demo-store';
import { getAttendance, getGroups, getPayments, getStudents, getTeachers } from '@/lib/data';

/** Owner dashboard — canvas, floating sidebar, 14px base size, cards gap 16. */
export default async function DashboardLayout({ children }: LayoutProps<'/[locale]/dashboard'>) {
  const [students, groups, teachers, payments, attendance] = await Promise.all([
    getStudents(),
    getGroups(),
    getTeachers(),
    getPayments(),
    getAttendance(),
  ]);

  return (
    <DemoStoreProvider
      initial={{
        students,
        groups,
        teachers,
        payments,
        sessions: attendance.sessions,
        records: attendance.records,
      }}
    >
      <div className="min-h-dvh overflow-x-clip bg-canvas text-sm">
        <SkipLink />
        <DashboardSidebar />
        <div className="flex flex-col gap-4 p-3 pb-24 md:p-6 md:pb-24 lg:ps-[calc(var(--sidebar-width)+var(--frame-gap)+1.5rem)]">
          <DashboardTopbar />
          <main id="main" className="min-w-0 [&_.grid>*]:min-w-0">
            {children}
          </main>
        </div>
        <AppToaster />
      </div>
    </DemoStoreProvider>
  );
}
