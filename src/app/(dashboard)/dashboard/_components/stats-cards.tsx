"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface DashboardStats {
  totalSessions: number;
  completedCount: number;
  averageScore: number | null;
  totalDurationSec: number;
}

interface PeriodOverview {
  totalInterviews: number;
  avgScore: number | null;
  totalPracticeTime: number;
  completionRate: number;
  interviewsChange: number;
  scoreChange: number;
  timeChange: number;
  completionChange: number;
}

interface StatsCardsProps {
  stats?: DashboardStats;
  overview?: PeriodOverview;
  isLoading?: boolean;
}

interface MetricColumnProps {
  label: string;
  value: string;
  unit?: string;
  detail: string;
  delta?: string | null;
  deltaPositive?: boolean;
  isLoading?: boolean;
  className?: string;
}

function MetricColumn({
  label,
  value,
  unit,
  detail,
  delta,
  deltaPositive,
  isLoading,
  className,
}: MetricColumnProps) {
  return (
    <div className={cn("flex flex-col px-3.5 py-4 sm:px-5", className)}>
      <span className="text-[12.5px] font-medium text-muted-foreground">
        {label}
      </span>

      {isLoading ? (
        <div className="mt-2.5 space-y-2">
          <Skeleton className="h-7 w-16 rounded-md" />
          <div className="min-h-9 pt-0.5 lg:min-h-[18px]">
            <Skeleton className="h-3.5 w-24 max-w-full rounded-md" />
          </div>
        </div>
      ) : (
        <div className="mt-2.5">
          <div className="flex items-baseline gap-1.5">
            <span className="text-[28px] font-medium tracking-[-0.03em] leading-none tabular-nums text-foreground">
              {value}
            </span>
            {unit && (
              <span className="text-[13px] tabular-nums text-muted-foreground">
                {unit}
              </span>
            )}
          </div>

          <div className="mt-2 flex min-h-9 flex-wrap content-start items-center gap-x-1.5 text-[12px] tabular-nums lg:min-h-[18px]">
            {delta && (
              <span className="inline-flex items-center gap-1 font-medium text-foreground">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    deltaPositive ? "bg-emerald-500" : "bg-amber-500",
                  )}
                />
                {delta}
              </span>
            )}
            <span className="text-muted-foreground">{detail}</span>
          </div>
        </div>
      )}
    </div>
  );
}

function formatDuration(totalDurationSec: number): {
  value: string;
  unit: string;
} {
  if (totalDurationSec <= 0) return { value: "0", unit: "min" };
  if (totalDurationSec < 3600) {
    return {
      value: String(Math.max(1, Math.round(totalDurationSec / 60))),
      unit: "min",
    };
  }
  const hours = Math.round((totalDurationSec / 3600) * 10) / 10;
  return { value: String(hours), unit: "hr" };
}

export function StatsCards({ stats, overview, isLoading }: StatsCardsProps) {
  const totalSessions = stats?.totalSessions ?? 0;
  const completedCount = stats?.completedCount ?? 0;
  const completionPct =
    totalSessions > 0 ? Math.round((completedCount / totalSessions) * 100) : 0;
  const hasPeriodScore = overview !== undefined && overview.avgScore !== null;
  const resolvedScore = hasPeriodScore
    ? overview.avgScore
    : (stats?.averageScore ?? null);
  const avgScore =
    resolvedScore !== null ? String(Math.round(resolvedScore)) : "—";
  const duration = formatDuration(stats?.totalDurationSec ?? 0);

  const scoreDelta =
    hasPeriodScore && overview.scoreChange !== 0
      ? `${overview.scoreChange > 0 ? "+" : ""}${overview.scoreChange} pts`
      : null;

  return (
    <section
      aria-label="Practice metrics"
      aria-busy={isLoading}
      className="grid grid-cols-2 overflow-hidden rounded-[16px] border border-border/80 bg-card lg:grid-cols-4"
    >
      <MetricColumn
        label="Total sessions"
        value={String(totalSessions)}
        detail={
          overview
            ? `${overview.totalInterviews} in the last 30 days`
            : "all time"
        }
        isLoading={isLoading}
        className="border-e border-b border-border/70 lg:border-b-0"
      />
      <MetricColumn
        label="Average score"
        value={avgScore}
        unit={avgScore !== "—" ? "/ 100" : undefined}
        delta={scoreDelta}
        deltaPositive={(overview?.scoreChange ?? 0) >= 0}
        detail={
          scoreDelta
            ? "vs prev 30d"
            : avgScore === "—"
              ? "no scores yet"
              : hasPeriodScore
                ? "last 30 days"
                : "all time"
        }
        isLoading={isLoading}
        className="border-b border-border/70 lg:border-e lg:border-b-0"
      />
      <MetricColumn
        label="Completion rate"
        value={totalSessions > 0 ? String(completionPct) : "—"}
        unit={totalSessions > 0 ? "%" : undefined}
        detail={`${completedCount} completed`}
        isLoading={isLoading}
        className="border-e border-border/70"
      />
      <MetricColumn
        label="Practice time"
        value={duration.value}
        unit={duration.unit}
        detail="logged across loops"
        isLoading={isLoading}
      />
    </section>
  );
}
