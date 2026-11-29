import { Skeleton } from '@/components/ui/skeleton';

/** Skeletons matching the payments layout (header, summary, toolbar, rows). */
export default function PaymentsLoading() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true">
      <div className="flex items-end justify-between gap-4 py-2">
        <Skeleton className="h-12 w-72 rounded-pill bg-surface" />
        <Skeleton className="hidden h-10 w-72 rounded-pill bg-surface md:block" />
      </div>
      <Skeleton className="h-28 rounded-card bg-surface" />
      <Skeleton className="h-11 w-full max-w-md rounded-pill bg-surface" />
      <div className="flex flex-col gap-2 rounded-card bg-surface p-3">
        {Array.from({ length: 8 }, (_, index) => (
          <Skeleton key={index} className="h-12 rounded-input" />
        ))}
      </div>
    </div>
  );
}
