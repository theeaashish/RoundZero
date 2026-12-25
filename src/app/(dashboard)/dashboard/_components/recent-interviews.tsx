"use client";

import { formatDistanceToNow } from "date-fns";
import { ChevronRight, MessageSquare, Plus } from "lucide-react";
import Link from "next/link";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { DashboardRowsSkeleton } from "@/components/dashboard-rows-skeleton";
import {
  formatInterviewDuration,
  getInterviewHref,
  interviewStatusDetails,
  interviewTypeDetails,
} from "@/lib/interview-presentation";
import { cn } from "@/lib/utils";
import type { InterviewItem } from "@/server/routers/interview/schemas";

interface RecentInterviewsProps {
  interviews?: InterviewItem[];
  isLoading?: boolean;
  onRetry?: () => void;
}

function InterviewRow({ interview }: { interview: InterviewItem }) {
  const { icon: Icon, label: type } = interviewTypeDetails[interview.type];
  const status = interviewStatusDetails[interview.status];
  const duration = formatInterviewDuration(interview.durationSec);
  const date = formatDistanceToNow(new Date(interview.startedAt), {
    addSuffix: true,
  });

  return (
    <Link
      href={getInterviewHref(interview)}
      className="group flex items-center justify-between gap-4 px-4 py-3.5 transition-colors hover:bg-black/[0.025] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.035]"
    >
      <div className="flex min-w-0 items-center gap-3.5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-[#f5f5f4] text-foreground/75 transition-colors group-hover:text-foreground dark:bg-[#1a1a1a] dark:text-neutral-300">
          <Icon className="size-4" strokeWidth={1.65} />
        </span>

        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-[13.5px] font-medium text-foreground">
            {interview.jobTitle}
          </p>
          <p className="truncate text-[12px] tabular-nums text-muted-foreground">
            {type} · {duration} · {date}
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {interview.status === "COMPLETED" && interview.score !== null ? (
          <div className="text-end">
            <span className="text-[15px] font-medium tabular-nums text-foreground">
              {interview.score}
            </span>
            <span className="ms-0.5 text-[11.5px] text-muted-foreground">
              / 100
            </span>
          </div>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[11.5px] font-medium text-muted-foreground">
            <span
              aria-hidden="true"
              className={cn("size-1.5 rounded-full", status.dot)}
            />
            {status.label}
          </span>
        )}

        <ChevronRight
          className={cn(
            "size-4 text-muted-foreground/60 transition-[color,translate] duration-150",
            "motion-safe:group-hover:translate-x-0.5 group-hover:text-foreground",
          )}
          strokeWidth={1.65}
        />
      </div>
    </Link>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="inline-flex size-10 items-center justify-center rounded-[10px] bg-muted text-muted-foreground">
        <MessageSquare className="size-4.5" strokeWidth={1.65} />
      </span>
      <h3 className="mt-3 text-[14px] font-medium text-foreground">
        No interviews yet
      </h3>
      <p className="mt-1 max-w-[32ch] text-[12.5px] text-muted-foreground">
        Start a mock interview to build your score history.
      </p>
      <Link
        href="/dashboard/interview/create"
        className="btn-tactile-primary button-press-motion mt-4 inline-flex h-8 items-center gap-1.5 rounded-[8px] ps-2.5 pe-3 text-[13px] font-medium"
      >
        <Plus className="size-3.5" strokeWidth={2} />
        Start first interview
      </Link>
    </div>
  );
}

export function RecentInterviews({
  interviews,
  isLoading,
  onRetry,
}: RecentInterviewsProps) {
  return (
    <section aria-labelledby="recent-interviews-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2
          id="recent-interviews-heading"
          className="text-[14px] font-medium text-foreground"
        >
          Recent interviews
        </h2>
        <Link
          href="/dashboard/interview"
          className="text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          View all
        </Link>
      </div>

      <div className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
        {isLoading ? (
          <DashboardRowsSkeleton label="Loading recent interviews…" />
        ) : onRetry ? (
          <DashboardQueryError
            title="Could not load recent interviews"
            onRetry={onRetry}
            className="border-0"
          />
        ) : interviews && interviews.length > 0 ? (
          <div className="divide-y divide-border/60">
            {interviews.map((interview) => (
              <InterviewRow key={interview.id} interview={interview} />
            ))}
          </div>
        ) : (
          <EmptyState />
        )}
      </div>
    </section>
  );
}
