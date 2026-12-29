import { Skeleton } from "@/components/ui/skeleton";

/**
 * Loading skeleton matching ProductCard proportions to prevent cumulative layout shift.
 */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col rounded-xl border border-border/70 bg-card">
      <Skeleton className="aspect-[4/5] w-full rounded-t-xl rounded-b-none" />
      <div className="space-y-3 p-4">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3.5 w-28" />
        <div className="flex items-center justify-between pt-1">
          <Skeleton className="h-5 w-16" />
          <Skeleton className="h-8 w-20 rounded-lg" />
        </div>
      </div>
    </div>
  );
}
