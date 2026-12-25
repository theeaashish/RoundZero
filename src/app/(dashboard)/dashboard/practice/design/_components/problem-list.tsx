"use client";

import type { InferRouterOutputs } from "@orpc/server";
import { useInfiniteQuery } from "@tanstack/react-query";
import { Loader2, Network, Search, X } from "lucide-react";
import { useMemo, useState } from "react";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/use-debounce";
import { orpc } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";
import type { AppRouter } from "@/server/routers/app";
import { SystemDesignCard } from "./system-design-card";

const COMPLEXITY_OPTIONS = [
  { value: "ALL", label: "All", dot: undefined },
  { value: "EASY", label: "Easy", dot: "bg-emerald-500" },
  { value: "MEDIUM", label: "Medium", dot: "bg-amber-500" },
  { value: "HARD", label: "Hard", dot: "bg-rose-500" },
] as const;

type Complexity = (typeof COMPLEXITY_OPTIONS)[number]["value"];

const ITEMS_PER_PAGE = 12;

type ProblemsResponse =
  InferRouterOutputs<AppRouter>["practice"]["getProblems"];

interface ProblemListProps {
  initialData: ProblemsResponse;
}

export function ProblemList({ initialData }: ProblemListProps) {
  const [search, setSearch] = useState("");
  const [complexity, setComplexity] = useState<Complexity>("ALL");
  const debouncedSearch = useDebounce(search.trim(), 350);

  const options = useMemo(
    () =>
      orpc.practice.getProblems.infiniteOptions({
        input: (cursor) => ({
          search: debouncedSearch || undefined,
          complexity: complexity === "ALL" ? undefined : complexity,
          limit: ITEMS_PER_PAGE,
          cursor: cursor ?? undefined,
        }),
        initialPageParam: undefined as string | undefined,
        getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
      }),
    [debouncedSearch, complexity],
  );

  const isInitialState = !debouncedSearch && complexity === "ALL";

  const {
    data,
    isFetching,
    isPending,
    isLoadingError,
    isFetchNextPageError,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    ...options,
    meta: { suppressErrorToast: true },
    initialData: isInitialState
      ? {
          pages: [initialData],
          pageParams: [undefined],
        }
      : undefined,
    staleTime: 1000 * 60 * 2,
  });

  const problems = useMemo(
    () =>
      data?.pages.flatMap((page) => page.problems) ??
      (isInitialState ? initialData.problems : []),
    [data, isInitialState, initialData],
  );

  const hasActiveFilters = search.trim().length > 0 || complexity !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setComplexity("ALL");
  };

  return (
    <div className="space-y-5">
      {/* Unified filter bar */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full min-w-0 md:w-80">
          <Search
            className="pointer-events-none absolute top-1/2 start-3 size-3.5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={search}
            maxLength={200}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search key-value store, cache..."
            aria-label="Search system design prompts"
            className="h-9 w-full rounded-[9px] border border-black/[0.09] bg-card ps-9 pe-12 text-[13px] text-foreground placeholder:text-muted-foreground/75 focus:border-foreground/35 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:border-white/[0.1] [&::-webkit-search-cancel-button]:hidden"
          />
          <div className="absolute top-1/2 end-2.5 flex -translate-y-1/2 items-center gap-1">
            {isFetching && !isFetchingNextPage && (
              <Loader2
                className="size-3.5 motion-safe:animate-spin text-muted-foreground"
                strokeWidth={1.85}
              />
            )}
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
                className="inline-flex size-5 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground"
              >
                <X className="size-3.5" strokeWidth={1.85} />
              </button>
            )}
          </div>
        </div>

        <fieldset className="m-0 inline-flex min-h-9 w-fit max-w-full flex-wrap items-center gap-0.5 rounded-[10px] border-0 bg-[#f4f4f2] p-1 dark:bg-[#161616]">
          <legend className="sr-only">Filter by difficulty</legend>
          {COMPLEXITY_OPTIONS.map((option) => {
            const selected = complexity === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={selected}
                onClick={() => setComplexity(option.value)}
                className={cn(
                  "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-[6px] px-2.5 sm:px-3 text-[12.5px] font-medium transition-colors",
                  selected
                    ? "bg-white text-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.06)] dark:bg-[#252525] dark:text-white dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {option.dot && (
                  <span
                    aria-hidden="true"
                    className={cn("size-1.5 shrink-0 rounded-full", option.dot)}
                  />
                )}
                {option.label}
              </button>
            );
          })}
        </fieldset>
      </div>

      {/* Prompt grid */}
      {isLoadingError ? (
        <DashboardQueryError
          title="Could not load system design prompts"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : isPending || search.trim() !== debouncedSearch ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <output className="sr-only">Loading system design prompts…</output>
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton
              key={`skeleton-${String(idx)}`}
              className="h-[224px] rounded-[16px]"
            />
          ))}
        </div>
      ) : problems.length > 0 ? (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {problems.map((problem) => (
              <SystemDesignCard key={problem.id} problem={problem} />
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <span className="text-[12px] tabular-nums text-muted-foreground">
              Showing {problems.length}{" "}
              {problems.length === 1 ? "prompt" : "prompts"}
            </span>

            {isFetchNextPageError && (
              <output className="block text-[12px] text-muted-foreground">
                Could not load more prompts.
              </output>
            )}
            {hasNextPage && (
              <button
                type="button"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
                className="btn-tactile-outline button-press-motion inline-flex h-8.5 cursor-pointer items-center gap-2 rounded-[8px] px-3.5 text-[12.5px] font-medium disabled:cursor-not-allowed"
              >
                {isFetchingNextPage ? (
                  <>
                    <Loader2
                      className="size-3.5 motion-safe:animate-spin"
                      strokeWidth={2}
                    />
                    Loading prompts...
                  </>
                ) : isFetchNextPageError ? (
                  "Try again"
                ) : (
                  "Load more"
                )}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-[16px] border border-border/80 bg-card px-6 py-16 text-center">
          <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-[#f4f4f2] text-muted-foreground dark:bg-[#1a1a1a]">
            <Network className="size-4.5" strokeWidth={1.65} />
          </span>
          <h3 className="mt-3 text-[14.5px] font-medium text-foreground">
            {hasActiveFilters ? "No matching prompts" : "No prompts yet"}
          </h3>
          <p className="mt-1 max-w-[36ch] text-[12.5px] text-muted-foreground">
            {search.trim()
              ? `No prompts match "${search.trim()}". Adjust your search or clear filters.`
              : hasActiveFilters
                ? "Try another difficulty level or show all prompts."
                : "Architecture prompts appear here once added."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className="btn-tactile-outline button-press-motion mt-4 inline-flex h-8 cursor-pointer items-center rounded-[8px] px-3 text-[12.5px] font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}
