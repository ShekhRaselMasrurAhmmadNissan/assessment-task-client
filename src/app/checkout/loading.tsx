import { CardSkeleton } from "@/components/common/states";
import { Skeleton } from "@/components/ui/badge";

export default function Loading() {
  return (
    <div aria-busy="true" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-5 w-40" />
      <Skeleton className="mt-4 h-8 w-44 max-w-full" />
      <div className="mt-8 grid max-w-4xl gap-6 md:grid-cols-[1fr_340px]">
        <CardSkeleton />
        <CardSkeleton />
      </div>
    </div>
  );
}
