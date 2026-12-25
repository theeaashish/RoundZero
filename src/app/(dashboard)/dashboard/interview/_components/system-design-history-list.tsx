"use client";

import type { InferRouterOutputs } from "@orpc/server";
import { useInfiniteQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ChevronRight, Loader2, Network } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { DashboardRowsSkeleton } from "@/components/dashboard-rows-skeleton";
import { orpc } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";
import type { AppRouter } from "@/server/routers/app";

const ITEMS_PER_PAGE = 12;

type AttemptPage = InferRouterOutputs<AppRouter>["practice"]["listAttempts"];
type Attempt = AttemptPage["attempts"][number];

interface SystemDesignHistoryListProps {
  initialData: AttemptPage;
}

const COMPLEXITY_META = {
  EASY: { label: "Easy", dot: "bg-emerald-500" },
  MEDIUM: { label: "Medium", dot: "bg-amber-500" },
  HARD: { label: "Hard", dot: "bg-rose-500" },
} as const;

function labelize(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function SystemDesignHistoryList({
  initialData,
}: SystemDesignHistoryListProps) {
  const options = useMemo(
    () =>
      orpc.practice.listAttempts.infiniteOptions({
        input: (pageParam) => ({
          limit: ITEMS_PER_PAGE,
          offset: pageParam ?? 0,
        }),
        initialPageParam: 0,
        getNextPageParam: (lastPage, _pages, offset) => {
          const nextOffset = (offset ?? 0) + lastPage.attempts.length;
          return lastPage.attempts.length > 0 && nextOffset < lastPage.total
            ? nextOffset
            : undefined;
        },
      }),
    [],
  );

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoadingError,
    isFetchNextPageError,
    isFetching,
    refetch,
  } = useInfiniteQuery({
    ...options,
    meta: { suppressErrorToast: true },
    initialData: {
      pages: [initialData],
      pageParams: [0],
    },
  });

  const attempts = useMemo(
    () => data?.pages.flatMap((page) => page.attempts) ?? [],
    [data],
  );
  const totalCount = data?.pages[0]?.total ?? initialData.total;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-3">
        <Link
          href="/dashboard/practice/design"
          className="text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Browse problems
        </Link>
      </div>

      {isLoadingError ? (
        <DashboardQueryError
          title="Could not load system design attempts"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : isLoading ? (
        <div className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
          <DashboardRowsSkeleton label="Loading system design attempts…" />
        </div>
      ) : attempts.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-border/80 bg-card px-6 py-16 text-center">
          <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-[#f4f4f2] text-muted-foreground dark:bg-[#1a1a1a]">
            <Network className="size-4.5" strokeWidth={1.65} />
          </span>
          <h3 className="mt-3 text-[14.5px] font-medium text-foreground">
            No system design attempts yet
          </h3>
          <p className="mt-1 max-w-[36ch] text-[12.5px] text-muted-foreground">
            Open an architecture prompt to diagram services and run load checks.
          </p>
          <Link
            href="/dashboard/practice/design"
            className="btn-tactile-primary button-press-motion mt-4 inline-flex h-8 items-center rounded-[8px] px-3.5 text-[12.5px] font-medium"
          >
            Explore arena
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
          <div className="hidden grid-cols-[minmax(0,1.8fr)_120px_96px_156px] items-center gap-4 border-b border-border/60 px-5 py-2.5 text-[12px] font-medium text-muted-foreground md:grid">
            <span>Problem</span>
            <span>Difficulty</span>
            <span className="text-end">Score</span>
            <span className="text-end">Actions</span>
          </div>

          <div className="divide-y divide-border/60">
            {attempts.map((attempt) => (
              <AttemptRow key={attempt.id} attempt={attempt} />
            ))}
          </div>
        </div>
      )}

      {attempts.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-[12px] tabular-nums text-muted-foreground">
            Showing {attempts.length} of {totalCount} attempts
          </span>

          {isFetchNextPageError && (
            <output className="block text-[12px] text-muted-foreground">
              Could not load more attempts.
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

function AttemptRow({ attempt }: { attempt: Attempt }) {
  const complexity =
    COMPLEXITY_META[
      attempt.problem.complexity as keyof typeof COMPLEXITY_META
    ] ?? COMPLEXITY_META.MEDIUM;

  const updatedLabel = formatDistanceToNow(new Date(attempt.updatedAt), {
    addSuffix: true,
  });

  return (
    <div className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3.5 transition-colors hover:bg-black/[0.02] md:grid-cols-[minmax(0,1.8fr)_120px_96px_156px] md:px-5 dark:hover:bg-white/[0.03]">
      <div className="flex min-w-0 items-center gap-3.5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-[#f4f4f2] text-foreground/70 dark:bg-[#1b1b1b] dark:text-neutral-300">
          <Network className="size-4" strokeWidth={1.65} />
        </span>

        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-[14px] font-medium text-foreground">
            {attempt.problem.title}
          </p>
          <p className="truncate text-[12px] tabular-nums text-muted-foreground">
            {labelize(attempt.problem.domain)} ·{" "}
            {attempt.problem.estimatedDurationMinutes} min · {updatedLabel}
          </p>
        </div>
      </div>

      <div className="hidden items-center gap-2 md:flex">
        <span
          className={cn("size-1.5 shrink-0 rounded-full", complexity.dot)}
        />
        <span className="text-[12.5px] font-medium text-foreground/80">
          {complexity.label}
        </span>
      </div>

      <div className="hidden text-end md:block">
        {attempt.score !== null ? (
          <span className="tabular-nums">
            <span className="text-[14.5px] font-medium text-foreground">
              {attempt.score}
            </span>
            <span className="ms-0.5 text-[11.5px] text-muted-foreground">
              / 100
            </span>
          </span>
        ) : (
          <span className="text-[13px] text-muted-foreground/60">—</span>
        )}
      </div>

      <div className="flex shrink-0 items-center justify-end gap-3">
        <Link
          href={`/dashboard/practice/design/${attempt.problem.id}`}
          className="hidden text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline"
        >
          Prompt
        </Link>
        <Link
          href={`/dashboard/practice/design/${attempt.problem.id}/arena`}
          className="inline-flex items-center gap-1 text-[12.5px] font-medium text-[#155dfc] transition-colors hover:text-[#1447e6] dark:text-[#60a5fa] dark:hover:text-[#93c5fd]"
        >
          Continue
          <ChevronRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={1.8}
          />
        </Link>
      </div>
    </div>
  );
}
