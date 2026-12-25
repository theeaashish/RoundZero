import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardLoading() {
  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-6 px-5 py-6 sm:px-8 sm:py-8">
      <output className="sr-only">Loading page…</output>
      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-7 w-44 max-w-full" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </div>
        <div className="rounded-[16px] border border-border/80 bg-card p-5">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="mt-4 h-4 w-2/3" />
          <Skeleton className="mt-3 h-4 w-1/2" />
        </div>
      </div>
    </div>
  );
}
