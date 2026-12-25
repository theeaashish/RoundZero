"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

interface TimeData {
  week: string;
  technical: number;
  behavioral: number;
  systemDesign: number;
}

interface TimeSpentChartProps {
  data?: TimeData[];
  periodLabel?: string;
  isLoading?: boolean;
}

const SERIES = [
  { key: "technical", label: "Technical", color: "var(--primary)" },
  { key: "systemDesign", label: "System design", color: "#10b981" },
  { key: "behavioral", label: "Behavioral", color: "#f59e0b" },
] as const;

export function TimeSpentChart({
  data,
  periodLabel = "selected period",
  isLoading,
}: TimeSpentChartProps) {
  if (isLoading) {
    return (
      <section className="rounded-[16px] border border-border/80 bg-card p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-28 rounded" />
            <Skeleton className="h-3.5 w-36 rounded" />
          </div>
          <Skeleton className="h-7 w-16 rounded" />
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
            Time invested
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Practice hours grouped by week
          </p>
        </div>
        <div className="mt-4 flex min-h-[260px] flex-1 items-center justify-center rounded-[10px] bg-muted/40 text-[13px] text-muted-foreground">
          Complete interviews to track weekly time.
        </div>
      </section>
    );
  }

  const totalHours = data.reduce(
    (sum, item) => sum + item.technical + item.behavioral + item.systemDesign,
    0,
  );
  const formattedTotal =
    totalHours < 1 && totalHours > 0
      ? `${Math.max(1, Math.round(totalHours * 60))} min`
      : `${totalHours.toFixed(1)} hr`;

  const hasSystemDesign = data.some((d) => d.systemDesign > 0);
  const hasBehavioral = data.some((d) => d.behavioral > 0);

  return (
    <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Time invested
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Practice time across {periodLabel}
          </p>
        </div>

        <span className="text-[22px] font-medium leading-none tracking-[-0.025em] tabular-nums text-foreground">
          {formattedTotal}
        </span>
      </div>

      <div className="mt-4 h-[230px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, bottom: 0, left: -18 }}
            maxBarSize={36}
          >
            <CartesianGrid
              stroke="currentColor"
              className="text-black/[0.06] dark:text-white/[0.07]"
              strokeDasharray="3 3"
              vertical={false}
            />
            <XAxis
              dataKey="week"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
              tick={{ fontSize: 11.5, fill: "var(--muted-foreground)" }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tickMargin={8}
              tick={{ fontSize: 11.5, fill: "var(--muted-foreground)" }}
              tickFormatter={(value) => `${value}h`}
            />
            <Tooltip
              cursor={{
                fill: "currentColor",
                className: "text-black/[0.03] dark:text-white/[0.04]",
              }}
              content={({ active, payload, label }) => {
                if (!active || !payload?.length) return null;
                return (
                  <div className="rounded-[10px] border border-transparent bg-popover px-3 py-2 text-[12px] shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_8px_20px_-6px_oklch(0_0_0/0.14)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.12),0_12px_24px_-6px_oklch(0_0_0/0.6)]">
                    <p className="mb-1 font-medium text-foreground">{label}</p>
                    {SERIES.map((series) => {
                      const entry = payload.find(
                        (item) => item.dataKey === series.key,
                      );
                      const val = Number(entry?.value ?? 0);
                      if (val === 0) return null;
                      return (
                        <div
                          key={series.key}
                          className="flex items-center justify-between gap-4 tabular-nums"
                        >
                          <span className="flex items-center gap-1.5 text-muted-foreground">
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: series.color }}
                            />
                            {series.label}
                          </span>
                          <span className="font-medium text-foreground">
                            {val.toFixed(1)}h
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              }}
            />
            <Bar
              dataKey="technical"
              fill="var(--primary)"
              stackId="stack"
              radius={
                !hasSystemDesign && !hasBehavioral ? [4, 4, 0, 0] : [0, 0, 0, 0]
              }
            />
            <Bar
              dataKey="systemDesign"
              fill="#10b981"
              stackId="stack"
              radius={!hasBehavioral ? [4, 4, 0, 0] : [0, 0, 0, 0]}
            />
            <Bar
              dataKey="behavioral"
              fill="#f59e0b"
              stackId="stack"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-4 pt-3 text-[12px] text-muted-foreground">
        {SERIES.map((series) => (
          <span key={series.key} className="inline-flex items-center gap-1.5">
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: series.color }}
            />
            {series.label}
          </span>
        ))}
      </div>
    </section>
  );
}
