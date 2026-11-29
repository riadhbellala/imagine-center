import { Skeleton } from '@/components/ui/skeleton';

/** Skeletons matching the attendance layout. */
export default function AttendanceLoading() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="flex items-end justify-between gap-4 py-2">
        <Skeleton className="h-12 w-72 rounded-pill bg-surface" />
        <Skeleton className="hidden h-10 w-40 rounded-pill bg-surface md:block" />
      </div>
      <Skeleton className="h-12 rounded-pill bg-surface" />
      <Skeleton className="h-48 rounded-card bg-surface" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="h-24 rounded-card bg-surface" />
        ))}
      </div>
      <Skeleton className="h-80 rounded-card bg-surface" />
    </div>
  );
}
