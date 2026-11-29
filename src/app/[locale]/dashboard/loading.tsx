import { Skeleton } from '@/components/ui/skeleton';

/** Skeletons that match the real overview layout (no spinners). */
export default function DashboardLoading() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="flex flex-col gap-3 py-2">
        <Skeleton className="h-10 w-64 rounded-pill bg-surface" />
        <Skeleton className="h-10 w-96 max-w-full rounded-pill bg-surface" />
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <Skeleton key={index} className="h-48 rounded-card bg-surface" />
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-40 rounded-card bg-surface" />
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-12">
        <Skeleton className="h-80 rounded-card bg-surface xl:col-span-8" />
        <Skeleton className="h-80 rounded-card bg-surface xl:col-span-4" />
      </div>
    </div>
  );
}
