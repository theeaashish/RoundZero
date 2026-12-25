"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface OverviewStatsProps {
  stats?: {
    totalInterviews: number;
    avgScore: number | null;
    totalPracticeTime: number;
    completionRate: number;
    interviewsChange: number;
    scoreChange: number;
    timeChange: number;
    completionChange: number;
  };
  isLoading?: boolean;
}

interface StatCellProps {
  label: string;
  value: string;
  unit?: string;
  deltaLabel: string;
  deltaTone: "positive" | "negative" | "neutral";
  detail: string;
  className?: string;
  isLoading?: boolean;
}

function StatCell({
  label,
  value,
  unit,
  deltaLabel,
  deltaTone,
  detail,
  className,
  isLoading,
}: StatCellProps) {
  return (
    <div className={cn("flex flex-col justify-between px-5 py-4", className)}>
      <span className="text-[12.5px] font-medium text-muted-foreground">
        {label}
      </span>

      {isLoading ? (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-7 w-16 rounded-md" />
          <Skeleton className="h-3.5 w-24 rounded-md" />
        </div>
      ) : (
        <div className="mt-2.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums text-foreground">
              {value}
            </span>
            {unit && (
              <span className="text-[13px] tabular-nums text-muted-foreground">
                {unit}
              </span>
            )}
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-[12px] tabular-nums">
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
              {deltaTone !== "neutral" && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    deltaTone === "positive" ? "bg-emerald-500" : "bg-rose-500",
                  )}
                />
              )}
              <span
                className={cn(
                  deltaTone === "neutral" && "text-muted-foreground",
                )}
              >
                {deltaLabel}
              </span>
            </span>
            {detail && (
              <span className="truncate text-muted-foreground">{detail}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function formatDelta(
  value: number,
  suffix: string,
): {
  label: string;
  tone: "positive" | "negative" | "neutral";
  detail: string;
} {
  if (value === 0) {
    return { label: "No change", tone: "neutral", detail: "vs prior period" };
  }
  return {
    label: `${value > 0 ? "+" : ""}${value}${suffix}`,
    tone: value > 0 ? "positive" : "negative",
    detail: "vs prior period",
  };
}

function formatPracticeTime(hours: number): { value: string; unit: string } {
  if (hours <= 0) return { value: "0", unit: "min" };
  if (hours < 1) {
    return { value: String(Math.max(1, Math.round(hours * 60))), unit: "min" };
  }
  return { value: hours.toFixed(1), unit: "hr" };
}

export function OverviewStats({ stats, isLoading }: OverviewStatsProps) {
  const sessionsDelta = formatDelta(stats?.interviewsChange ?? 0, "%");
  const scoreDelta = formatDelta(stats?.scoreChange ?? 0, " pts");
  const timeDelta = formatDelta(stats?.timeChange ?? 0, "%");
  const completionDelta = formatDelta(stats?.completionChange ?? 0, " pts");
  const practice = formatPracticeTime(stats?.totalPracticeTime ?? 0);

  return (
    <section
      aria-label="Analytics summary"
      className="grid grid-cols-2 overflow-hidden rounded-[16px] border border-border/80 bg-card lg:grid-cols-4"
    >
      <StatCell
        label="Sessions"
        value={String(stats?.totalInterviews ?? 0)}
        deltaLabel={sessionsDelta.label}
        deltaTone={sessionsDelta.tone}
        detail={sessionsDelta.detail}
        isLoading={isLoading}
        className="border-e border-b border-border/70 lg:border-b-0"
      />
      <StatCell
        label="Average score"
        value={
          stats?.avgScore !== null && stats?.avgScore !== undefined
            ? String(stats.avgScore)
            : "—"
        }
        unit={
          stats?.avgScore !== null && stats?.avgScore !== undefined
            ? "/ 100"
            : undefined
        }
        deltaLabel={
          stats?.avgScore === null || stats?.avgScore === undefined
            ? "No scores yet"
            : scoreDelta.label
        }
        deltaTone={
          stats?.avgScore === null || stats?.avgScore === undefined
            ? "neutral"
            : scoreDelta.tone
        }
        detail={
          stats?.avgScore === null || stats?.avgScore === undefined
            ? ""
            : scoreDelta.detail
        }
        isLoading={isLoading}
        className="border-b border-border/70 lg:border-e lg:border-b-0"
      />
      <StatCell
        label="Practice time"
        value={practice.value}
        unit={practice.unit}
        deltaLabel={timeDelta.label}
        deltaTone={timeDelta.tone}
        detail={timeDelta.detail}
        isLoading={isLoading}
        className="border-e border-border/70"
      />
      <StatCell
        label="Completion rate"
        value={String(stats?.completionRate ?? 0)}
        unit="%"
        deltaLabel={completionDelta.label}
        deltaTone={completionDelta.tone}
        detail={completionDelta.detail}
        isLoading={isLoading}
      />
    </section>
  );
}
