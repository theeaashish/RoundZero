"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface ScoreDataPoint {
  date: string;
  score: number;
  interviews: number;
}

interface ScoreTrendChartProps {
  data?: ScoreDataPoint[];
  overallAvg?: number | null;
  isLoading?: boolean;
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ payload: ScoreDataPoint }>;
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;

  return (
    <div className="rounded-[10px] border border-transparent bg-popover px-3 py-2 text-[12px] shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_8px_20px_-6px_oklch(0_0_0/0.14)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.12),0_12px_24px_-6px_oklch(0_0_0/0.6)]">
      <p className="font-medium text-foreground">{label}</p>
      <div className="mt-1 flex items-baseline justify-between gap-4 tabular-nums">
        <span className="text-muted-foreground">Score</span>
        <span className="font-medium text-foreground">{point.score} / 100</span>
      </div>
      <div className="mt-0.5 flex items-baseline justify-between gap-4 tabular-nums">
        <span className="text-muted-foreground">Sessions</span>
        <span className="text-foreground/85">{point.interviews}</span>
      </div>
    </div>
  );
}

export function ScoreTrendChart({
  data,
  overallAvg,
  isLoading,
}: ScoreTrendChartProps) {
  if (isLoading) {
    return (
      <section className="rounded-[16px] border border-border/80 bg-card p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-28 rounded" />
            <Skeleton className="h-3.5 w-40 rounded" />
          </div>
          <Skeleton className="h-6 w-16 rounded-full" />
        </div>
        <Skeleton className="mt-5 h-[240px] w-full rounded-[10px]" />
      </section>
    );
  }

  if (!data || data.length === 0) {
    return (
      <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Score trend
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Average daily score across completed loops
          </p>
        </div>
        <div className="mt-4 flex min-h-[240px] flex-1 items-center justify-center rounded-[10px] bg-muted/40 text-[13px] text-muted-foreground">
          Complete an interview to plot score progression.
        </div>
      </section>
    );
  }

  // Keep headline average consistent with OverviewStats (weighted by interview count)
  const totalCount = data.reduce((sum, d) => sum + d.interviews, 0);
  const weightedAvg =
    totalCount > 0
      ? Math.round(
          data.reduce((sum, d) => sum + d.score * d.interviews, 0) / totalCount,
        )
      : 0;
  const displayedAvg = overallAvg ?? weightedAvg;
  const delta =
    data.length > 1 ? data[data.length - 1].score - data[0].score : 0;

  return (
    <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Score trend
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Daily average across {totalCount} completed{" "}
            {totalCount === 1 ? "loop" : "loops"}
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-medium tabular-nums text-foreground">
          {delta !== 0 && (
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                delta > 0 ? "bg-emerald-500" : "bg-rose-500",
              )}
            />
          )}
          <span className={cn(delta === 0 && "text-muted-foreground")}>
            {delta > 0 ? `+${delta} pts` : delta < 0 ? `${delta} pts` : "Flat"}
          </span>
        </span>
      </div>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-[32px] font-medium leading-none tracking-[-0.03em] tabular-nums text-foreground">
          {displayedAvg}
        </span>
        <span className="text-[13px] tabular-nums text-muted-foreground">
          / 100 avg
        </span>
      </div>

      <div className="mt-4 h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 12, bottom: 0, left: -18 }}
          >
            <defs>
              <linearGradient id="rzScoreFill" x1="0" y1="0" x2="0" y2="1">
                <stop
                  offset="0%"
                  stopColor="var(--primary)"
                  stopOpacity={0.18}
                />
                <stop
                  offset="100%"
                  stopColor="var(--primary)"
                  stopOpacity={0}
                />
              </linearGradient>
            </defs>
            <CartesianGrid
              stroke="currentColor"
              className="text-black/[0.06] dark:text-white/[0.07]"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="date"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              tick={{ fontSize: 11.5, fill: "var(--muted-foreground)" }}
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 25, 50, 75, 100]}
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              tick={{ fontSize: 11.5, fill: "var(--muted-foreground)" }}
            />
            <Tooltip
              cursor={{
                stroke: "currentColor",
                strokeWidth: 1,
                strokeDasharray: "3 3",
                className: "text-black/15 dark:text-white/20",
              }}
              content={<CustomTooltip />}
            />
            <Area
              type="monotone"
              dataKey="score"
              stroke="var(--primary)"
              strokeWidth={2}
              fill="url(#rzScoreFill)"
              dot={
                data.length <= 8
                  ? { r: 3, fill: "var(--primary)", strokeWidth: 0 }
                  : false
              }
              activeDot={{
                r: 4.5,
                fill: "var(--primary)",
                stroke: "var(--card)",
                strokeWidth: 2,
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
