"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { ExportButton } from "./_components/export-button";
import { OverviewStats } from "./_components/overview-stats";
import { RecentScores } from "./_components/recent-scores";
import { StrengthsWeaknesses } from "./_components/strengths-weaknesses";
import { type Period, useAnalytics } from "./_hooks/use-analytics";

const ScoreTrendChart = dynamic(
  () =>
    import("./_components/score-trend-chart").then(
      (mod) => mod.ScoreTrendChart,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[360px] rounded-[16px]" />,
  },
);

const InterviewTypeBreakdown = dynamic(
  () =>
    import("./_components/interview-type-breakdown").then(
      (mod) => mod.InterviewTypeBreakdown,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[360px] rounded-[16px]" />,
  },
);

const SkillRadarChart = dynamic(
  () =>
    import("./_components/skill-radar-chart").then(
      (mod) => mod.SkillRadarChart,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[350px] rounded-[16px]" />,
  },
);

const TimeSpentChart = dynamic(
  () =>
    import("./_components/time-spent-chart").then((mod) => mod.TimeSpentChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[350px] rounded-[16px]" />,
  },
);

const PerformanceHeatmap = dynamic(
  () =>
    import("./_components/performance-heatmap").then(
      (mod) => mod.PerformanceHeatmap,
    ),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[220px] rounded-[16px]" />,
  },
);

const PERIOD_OPTIONS: ReadonlyArray<{
  value: Period;
  short: string;
  label: string;
}> = [
  { value: "7d", short: "7d", label: "last 7 days" },
  { value: "30d", short: "30d", label: "last 30 days" },
  { value: "90d", short: "90d", label: "last 90 days" },
  { value: "all", short: "All", label: "all time" },
];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<Period>("30d");
  const {
    data,
    isPending: isLoading,
    isLoadingError,
    isFetching,
    refetch,
  } = useAnalytics(period);

  const periodMeta =
    PERIOD_OPTIONS.find((item) => item.value === period) ?? PERIOD_OPTIONS[1];

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-6 px-5 py-6 sm:px-8 sm:py-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-[24px] font-medium leading-[1.15] tracking-[-0.03em] text-foreground sm:text-[28px]">
            Analytics
          </h1>
          <p className="text-[13.5px] text-muted-foreground">
            Performance trends, format mix, and rubric scores across{" "}
            {periodMeta.label}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Tactile period switcher — zero text clipping */}
          <fieldset className="m-0 inline-flex h-8.5 shrink-0 items-center gap-0.5 rounded-[9px] border-0 bg-[#f4f4f2] p-0.5 dark:bg-[#161616]">
            <legend className="sr-only">Time range</legend>
            {PERIOD_OPTIONS.map((option) => {
              const selected = period === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setPeriod(option.value)}
                  className={cn(
                    "h-full cursor-pointer rounded-[7px] px-3 text-[12.5px] font-medium tabular-nums transition-colors",
                    selected
                      ? "bg-white text-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.06)] dark:bg-[#252525] dark:text-white dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {option.short}
                </button>
              );
            })}
          </fieldset>

          {!isLoadingError && (
            <ExportButton
              data={data}
              isLoading={isLoading}
              period={period}
              canExport={data?.canExport ?? false}
            />
          )}
        </div>
      </div>

      {isLoadingError ? (
        <DashboardQueryError
          title="Could not load analytics for this time range"
          onRetry={() => refetch()}
          retrying={isFetching}
        />
      ) : (
        <div className="space-y-6" aria-busy={isLoading}>
          {/* Unified KPI strip */}
          <OverviewStats stats={data?.overview} isLoading={isLoading} />

          {/* Primary trend + format mix */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]">
            <ScoreTrendChart
              data={data?.scoreTrend}
              overallAvg={data?.overview.avgScore}
              isLoading={isLoading}
            />
            <InterviewTypeBreakdown
              data={data?.typeBreakdown}
              isLoading={isLoading}
            />
          </div>

          {/* Radar + weekly time */}
          <div className="grid gap-6 lg:grid-cols-2">
            <SkillRadarChart data={data?.skillRadar} isLoading={isLoading} />
            <TimeSpentChart
              data={data?.timeByWeek}
              periodLabel={periodMeta.label}
              isLoading={isLoading}
            />
          </div>

          {/* Activity heatmap + takeaways */}
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,1fr)]">
            <PerformanceHeatmap
              data={data?.activityHeatmap}
              isLoading={isLoading}
            />
            <StrengthsWeaknesses
              strengths={data?.insights.strengths}
              weaknesses={data?.insights.weaknesses}
              suggestions={data?.insights.suggestions}
              isLoading={isLoading}
            />
          </div>
        </div>
      )}

      {/* Recent completed scores */}
      <RecentScores />
    </div>
  );
}
