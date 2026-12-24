import { CourseGridSkeleton } from "@/components/common/states";
import { Skeleton } from "@/components/ui/badge";

export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto max-w-7xl px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:px-8">
      <div className="max-w-2xl space-y-4">
        <Skeleton className="h-6 w-52 rounded-full" />
        <Skeleton className="h-12 w-full max-w-lg" />
        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-4/5" />
        <div className="flex gap-3 pt-4">
          <Skeleton className="h-11 w-44" />
          <Skeleton className="h-11 w-40" />
        </div>
      </div>
      <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-24 w-full rounded-xl" />
        ))}
      </div>
      <div className="mt-14 space-y-3">
        <Skeleton className="h-8 w-56 max-w-full" />
        <CourseGridSkeleton count={3} />
      </div>
    </div>
  );
}
