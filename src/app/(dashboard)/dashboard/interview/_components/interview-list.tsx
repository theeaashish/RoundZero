"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2, MessageSquare, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { DashboardRowsSkeleton } from "@/components/dashboard-rows-skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { orpc } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";
import type {
  InterviewItem,
  InterviewStatus,
} from "@/server/routers/interview/schemas";
import { InterviewFilterBar } from "./interview-filter-bar";
import { InterviewRow } from "./interview-row";

const ITEMS_PER_PAGE = 12;

interface InterviewListProps {
  initialData: {
    interviews: InterviewItem[];
    total: number;
  };
}

export function InterviewList({ initialData }: InterviewListProps) {
  const [statusFilter, setStatusFilter] = useState<InterviewStatus | "ALL">(
    "ALL",
  );
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"latest" | "score">("latest");
  const debouncedSearch = useDebounce(search.trim(), 300);
  const isDefaultList =
    statusFilter === "ALL" && !debouncedSearch && sortBy === "latest";
  const {
    data,
    isPending,
    isLoadingError,
    isFetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
    refetch,
  } = useInfiniteQuery({
    ...orpc.interview.list.infiniteOptions({
      input: (offset) => ({
        limit: ITEMS_PER_PAGE,
        offset,
        status: statusFilter === "ALL" ? undefined : statusFilter,
        search: debouncedSearch || undefined,
        sort: sortBy,
      }),
      initialPageParam: 0,
      getNextPageParam: (lastPage, _pages, offset) => {
        const nextOffset = offset + lastPage.interviews.length;
        return lastPage.interviews.length > 0 && nextOffset < lastPage.total
          ? nextOffset
          : undefined;
      },
    }),
    meta: { suppressErrorToast: true },
    placeholderData: (previousData) => previousData,
    initialData: isDefaultList
      ? { pages: [initialData], pageParams: [0] }
      : undefined,
  });

  const interviews = data?.pages.flatMap((page) => page.interviews) ?? [];
  const totalCount = data?.pages[0]?.total ?? 0;
  const isFiltering = search.trim() !== debouncedSearch;
  const hasFilters = Boolean(debouncedSearch) || statusFilter !== "ALL";

  return (
    <div className="space-y-4">
      {/* Single-row toolbar */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <InterviewFilterBar
            currentStatus={statusFilter}
            onStatusChange={setStatusFilter}
          />
        </div>

        <div className="flex items-center gap-2">
          <div className="relative min-w-0 flex-1 lg:w-56 lg:flex-none">
            <Search
              className="pointer-events-none absolute top-1/2 start-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by role"
              maxLength={200}
              aria-label="Search interviews by role"
              className="h-8.5 w-full rounded-[9px] border border-black/[0.09] bg-card ps-8 pe-3 text-[12.5px] text-foreground placeholder:text-muted-foreground focus:border-foreground/35 focus:outline-none dark:border-white/[0.1]"
            />
          </div>

          <fieldset className="m-0 inline-flex h-8.5 shrink-0 items-center gap-0.5 rounded-[9px] border-0 bg-[#f4f4f2] p-0.5 dark:bg-[#161616]">
            <legend className="sr-only">Sort order</legend>
            <button
              type="button"
              onClick={() => setSortBy("latest")}
              aria-pressed={sortBy === "latest"}
              className={cn(
                "h-full cursor-pointer rounded-[7px] px-2.5 text-[12px] font-medium transition-colors",
                sortBy === "latest"
                  ? "bg-white text-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.06)] dark:bg-[#252525] dark:text-white dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Latest
            </button>
            <button
              type="button"
              onClick={() => setSortBy("score")}
              aria-pressed={sortBy === "score"}
              className={cn(
                "h-full cursor-pointer rounded-[7px] px-2.5 text-[12px] font-medium transition-colors",
                sortBy === "score"
                  ? "bg-white text-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.06)] dark:bg-[#252525] dark:text-white dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              Top score
            </button>
          </fieldset>
        </div>
      </div>

      {/* Content surface */}
      {isPending && interviews.length === 0 ? (
        <div className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
          <DashboardRowsSkeleton label="Loading interviews…" />
        </div>
      ) : isLoadingError ? (
        <DashboardQueryError
          title="Could not load interviews"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : interviews.length === 0 && !isFiltering ? (
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-border/80 bg-card px-6 py-16 text-center">
          <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-[#f4f4f2] text-muted-foreground dark:bg-[#1a1a1a]">
            <MessageSquare className="size-4.5" strokeWidth={1.65} />
          </span>
          <h3 className="mt-3 text-[14.5px] font-medium text-foreground">
            {hasFilters ? "No matching interviews" : "No interviews yet"}
          </h3>
          <p className="mt-1 max-w-[36ch] text-[12.5px] text-muted-foreground">
            {debouncedSearch
              ? `No roles match “${debouncedSearch}”.`
              : hasFilters
                ? "No interviews match this status."
                : "Start a mock interview to build your score history."}
          </p>
          {hasFilters ? (
            <button
              type="button"
              className="btn-tactile-outline button-press-motion mt-4 h-8 cursor-pointer rounded-[8px] px-3 text-[12.5px] font-medium"
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
            >
              Clear filters
            </button>
          ) : (
            <Link
              href="/dashboard/interview/create"
              className="btn-tactile-primary button-press-motion mt-4 inline-flex h-8 items-center gap-1.5 rounded-[8px] ps-2.5 pe-3 text-[12.5px] font-medium"
            >
              <Plus className="size-3.5" strokeWidth={2} />
              New interview
            </Link>
          )}
        </div>
      ) : (
        <div
          aria-busy={isFiltering || isFetching}
          className={cn(
            "overflow-hidden rounded-[16px] border border-border/80 bg-card transition-opacity duration-150",
            (isFiltering || (isFetching && !isFetchingNextPage)) &&
              "opacity-70",
          )}
        >
          <div className="hidden grid-cols-[minmax(0,1.8fr)_112px_72px_88px] items-center gap-4 border-b border-border/60 px-5 py-2.5 text-[12px] font-medium text-muted-foreground lg:grid">
            <span>Session</span>
            <span>Status</span>
            <span className="text-end">Score</span>
            <span className="text-end">Action</span>
          </div>

          <div className="divide-y divide-border/60">
            {interviews.map((interview) => (
              <InterviewRow key={interview.id} interview={interview} />
            ))}
          </div>
        </div>
      )}

      {/* Quiet pagination footer */}
      {interviews.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-[12px] tabular-nums text-muted-foreground">
            Showing {interviews.length} of {totalCount}{" "}
            {totalCount === 1 ? "session" : "sessions"}
          </span>

          {isFetchNextPageError && (
            <output className="block text-[12px] text-muted-foreground">
              Could not load more interviews.
            </output>
          )}
          {hasNextPage && (
            <button
              type="button"
              onClick={() => fetchNextPage()}
              disabled={isFetchingNextPage}
              className="btn-tactile-outline button-press-motion inline-flex h-8 cursor-pointer items-center gap-2 rounded-[8px] px-3.5 text-[12.5px] font-medium disabled:cursor-not-allowed"
            >
              {isFetchingNextPage ? (
                <>
                  <Loader2
                    className="size-3.5 motion-safe:animate-spin"
                    strokeWidth={2}
                  />
                  Loading...
                </>
              ) : isFetchNextPageError ? (
                "Try again"
              ) : (
                "Load more"
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
