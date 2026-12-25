"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { DashboardRowsSkeleton } from "@/components/dashboard-rows-skeleton";
import {
  formatInterviewDuration,
  getInterviewHref,
  interviewTypeDetails,
} from "@/lib/interview-presentation";
import { orpc } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";

function getScoreDot(score: number | null): string | null {
  if (score === null) return null;
  if (score >= 80) return "bg-emerald-500";
  if (score >= 55) return "bg-amber-500";
  return "bg-rose-500";
}

export function RecentScores() {
  const { data, isPending, isLoadingError, isFetching, refetch } = useQuery(
    orpc.interview.list.queryOptions({
      meta: { suppressErrorToast: true },
      input: { limit: 6, status: "COMPLETED" },
    }),
  );

  const interviews = data?.interviews ?? [];

  return (
    <section className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-border/60 px-5 py-4">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Recent completed scores
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Open a session to view its scorecard.
          </p>
        </div>

        <Link
          href="/dashboard/interview"
          className="shrink-0 text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          View history
        </Link>
      </div>

      {isPending ? (
        <DashboardRowsSkeleton label="Loading recent scores…" />
      ) : isLoadingError ? (
        <DashboardQueryError
          title="Could not load recent scores"
          onRetry={() => refetch()}
          retrying={isFetching}
          className="border-0"
        />
      ) : interviews.length === 0 ? (
        <div className="px-6 py-12 text-center text-[13px] text-muted-foreground">
          Completed sessions and scores will appear here.
        </div>
      ) : (
        <div className="divide-y divide-border/60">
          {interviews.map((interview) => {
            const { icon: Icon, label } = interviewTypeDetails[interview.type];
            return (
              <Link
                key={interview.id}
                href={getInterviewHref(interview)}
                className="group flex items-center justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-black/[0.02] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.03]"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-[#f4f4f2] text-foreground/70 transition-colors group-hover:text-foreground dark:bg-[#1b1b1b] dark:text-neutral-300">
                    <Icon className="size-4" strokeWidth={1.65} />
                  </span>
                  <div className="min-w-0 space-y-0.5">
                    <p className="truncate text-[13.5px] font-medium text-foreground">
                      {interview.jobTitle}
                    </p>
                    <p className="truncate text-[12px] tabular-nums text-muted-foreground">
                      {label} · {formatInterviewDuration(interview.durationSec)}{" "}
                      ·{" "}
                      {formatDistanceToNow(new Date(interview.startedAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  {interview.score !== null ? (
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      {getScoreDot(interview.score) && (
                        <span
                          aria-hidden="true"
                          className={cn(
                            "size-1.5 shrink-0 rounded-full",
                            getScoreDot(interview.score),
                          )}
                        />
                      )}
                      <span>
                        <span className="text-[14.5px] font-medium text-foreground">
                          {interview.score}
                        </span>
                        <span className="ms-0.5 text-[11.5px] text-muted-foreground">
                          / 100
                        </span>
                      </span>
                    </span>
                  ) : (
                    <span className="text-[13px] text-muted-foreground/60">
                      —
                    </span>
                  )}

                  <ChevronRight
                    className="size-4 text-muted-foreground/50 motion-safe:transition-transform motion-safe:duration-150 motion-safe:group-hover:translate-x-0.5 group-hover:text-foreground"
                    strokeWidth={1.7}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
