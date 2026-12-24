import { CourseGridSkeleton } from "@/components/common/states";
import { Skeleton } from "@/components/ui/badge";

export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-3">
        <Skeleton className="h-9 w-48 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr_1fr_auto] xl:items-end">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="space-y-1.5">
            <Skeleton className="h-3.5 w-16" />
            <Skeleton className="h-11 w-full" />
          </div>
        ))}
        <Skeleton className="h-11 w-full sm:col-span-2 xl:w-28 xl:col-span-1" />
      </div>
      <div className="mt-8">
        <CourseGridSkeleton count={6} />
      </div>
    </div>
  );
}
