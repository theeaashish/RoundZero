"use client";

import { formatDistanceToNow } from "date-fns";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import {
  formatInterviewDuration,
  getInterviewHref,
  interviewStatusDetails,
  interviewTypeDetails,
} from "@/lib/interview-presentation";
import { cn } from "@/lib/utils";
import type { InterviewItem } from "@/server/routers/interview/schemas";

function getScoreTone(score: number): string {
  if (score >= 55) return "text-foreground";
  return "text-muted-foreground";
}

interface InterviewRowProps {
  interview: InterviewItem;
}

export function InterviewRow({ interview }: InterviewRowProps) {
  const isCompleted = interview.status === "COMPLETED";
  const { icon: Icon, label: typeLabel } = interviewTypeDetails[interview.type];
  const statusMeta = interviewStatusDetails[interview.status];
  const durationLabel = formatInterviewDuration(interview.durationSec);
  const relativeDate = formatDistanceToNow(new Date(interview.startedAt), {
    addSuffix: true,
  });

  return (
    <Link
      href={getInterviewHref(interview)}
      className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3.5 transition-colors hover:bg-black/[0.02] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring lg:grid-cols-[minmax(0,1.8fr)_112px_72px_88px] lg:px-5 dark:hover:bg-white/[0.03]"
    >
      {/* Session identity */}
      <div className="flex min-w-0 items-center gap-3.5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-[#f4f4f2] text-foreground/70 transition-colors group-hover:text-foreground dark:bg-[#1b1b1b] dark:text-neutral-300">
          <Icon className="size-4" strokeWidth={1.65} />
        </span>

        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-[14px] font-medium text-foreground">
            {interview.jobTitle}
          </p>
          <p className="truncate text-[12px] tabular-nums text-muted-foreground">
            {typeLabel} · {durationLabel} · {relativeDate}
          </p>
        </div>
      </div>

      {/* Status (desktop column) */}
      <div className="hidden items-center gap-2 lg:flex">
        <span
          className={cn("size-1.5 shrink-0 rounded-full", statusMeta.dot)}
        />
        <span className="text-[12.5px] font-medium text-muted-foreground">
          {statusMeta.label}
        </span>
      </div>

      {/* Score (desktop column) */}
      <div className="hidden text-end lg:block">
        {isCompleted && interview.score !== null ? (
          <span className="tabular-nums">
            <span
              className={cn(
                "text-[14.5px] font-medium",
                getScoreTone(interview.score),
              )}
            >
              {interview.score}
            </span>
            <span className="ms-0.5 text-[11.5px] text-muted-foreground">
              / 100
            </span>
          </span>
        ) : (
          <span className="text-[13px] text-muted-foreground/60">—</span>
        )}
      </div>

      {/* Action / mobile trailing summary */}
      <div className="flex shrink-0 items-center justify-end gap-2">
        <div className="flex flex-col items-end gap-0.5 lg:hidden">
          {isCompleted && interview.score !== null ? (
            <span
              className={cn(
                "text-[14px] font-medium tabular-nums",
                getScoreTone(interview.score),
              )}
            >
              {interview.score}
              <span className="ms-0.5 text-[11px] font-normal text-muted-foreground">
                / 100
              </span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground">
              <span className={cn("size-1.5 rounded-full", statusMeta.dot)} />
              {statusMeta.label}
            </span>
          )}
        </div>

        <span
          className={cn(
            "hidden items-center gap-1 text-[12.5px] font-medium transition-colors lg:inline-flex",
            isCompleted
              ? "text-muted-foreground group-hover:text-foreground"
              : "text-[#155dfc] group-hover:text-[#1447e6] dark:text-[#60a5fa] dark:group-hover:text-[#93c5fd]",
          )}
        >
          {isCompleted
            ? "Report"
            : interview.status === "FAILED"
              ? "View"
              : "Resume"}
          <ChevronRight
            className="size-3.5 transition-[translate] duration-150 motion-safe:group-hover:translate-x-0.5"
            strokeWidth={1.8}
          />
        </span>

        <ChevronRight
          className="size-4 text-muted-foreground/60 lg:hidden"
          strokeWidth={1.7}
        />
      </div>
    </Link>
  );
}
