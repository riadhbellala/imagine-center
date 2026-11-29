import { Skeleton } from '@/components/ui/skeleton';

/** Matches the screen layout: header, a tall card, two-up row, list. No spinner. */
export function PortalScreenSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-4 pt-6" aria-busy="true">
      <Skeleton className="h-9 w-40 rounded-pill bg-surface" />
      <Skeleton className="h-[4.5rem] rounded-card bg-surface" />
      <Skeleton className="h-48 rounded-tile bg-surface" />
      <div className="grid grid-cols-2 gap-3">
        <Skeleton className="h-44 rounded-card bg-surface" />
        <Skeleton className="h-44 rounded-card bg-surface" />
      </div>
      <Skeleton className="h-20 rounded-card bg-surface" />
    </div>
  );
}
