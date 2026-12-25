"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

interface SkillData {
  skill: string;
  current: number;
  previous: number;
}

interface SkillRadarChartProps {
  data?: SkillData[];
  isLoading?: boolean;
}

export function SkillRadarChart({ data, isLoading }: SkillRadarChartProps) {
  if (isLoading) {
    return (
      <section className="rounded-[16px] border border-border/80 bg-card p-5">
        <Skeleton className="h-4 w-32 rounded" />
        <Skeleton className="mt-1.5 h-3.5 w-44 rounded" />
        <Skeleton className="mt-4 h-[270px] w-full rounded-[10px]" />
      </section>
    );
  }

  if (!data || data.length === 0 || data.every((d) => d.current === 0)) {
    return (
      <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Skill assessment
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Current vs prior period rubric scores
          </p>
        </div>
        <div className="mt-4 flex min-h-[260px] flex-1 items-center justify-center rounded-[10px] bg-muted/40 text-[13px] text-muted-foreground">
          Complete interviews to compare rubric dimensions.
        </div>
      </section>
    );
  }

  return (
    <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Skill assessment
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Current vs prior period rubric scores
          </p>
        </div>

        <div className="flex items-center gap-3.5 text-[12px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-primary" />
            Current
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-neutral-400/70" />
            Prior
          </span>
        </div>
      </div>

      <div className="mt-3 h-[268px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
            <PolarGrid
              gridType="polygon"
              stroke="currentColor"
              className="text-black/[0.08] dark:text-white/[0.1]"
            />
            <PolarAngleAxis
              dataKey="skill"
              tick={{ fontSize: 11.5, fill: "var(--muted-foreground)" }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              tickCount={5}
              axisLine={false}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
            />
            <Radar
              name="Prior"
              dataKey="previous"
              stroke="#9ca3af"
              fill="#9ca3af"
              fillOpacity={0.08}
              strokeWidth={1.25}
              strokeDasharray="3 3"
            />
            <Radar
              name="Current"
              dataKey="current"
              stroke="var(--primary)"
              fill="var(--primary)"
              fillOpacity={0.16}
              strokeWidth={2}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const entry = payload[0].payload as SkillData;
                const delta = entry.current - entry.previous;
                return (
                  <div className="rounded-[10px] border border-transparent bg-popover px-3 py-2 text-[12px] shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_8px_20px_-6px_oklch(0_0_0/0.14)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.12),0_12px_24px_-6px_oklch(0_0_0/0.6)]">
                    <p className="font-medium text-foreground">{entry.skill}</p>
                    <div className="mt-1 flex items-baseline justify-between gap-4 tabular-nums">
                      <span className="text-muted-foreground">Current</span>
                      <span className="font-medium text-foreground">
                        {entry.current} / 100
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-baseline justify-between gap-4 tabular-nums">
                      <span className="text-muted-foreground">Prior</span>
                      <span className="text-foreground/80">
                        {entry.previous} / 100
                      </span>
                    </div>
                    {delta !== 0 && (
                      <p className="mt-1 flex items-center gap-1.5 border-t border-border/60 pt-1 font-medium tabular-nums text-foreground">
                        <span
                          aria-hidden="true"
                          className={
                            delta > 0
                              ? "size-1.5 shrink-0 rounded-full bg-emerald-500"
                              : "size-1.5 shrink-0 rounded-full bg-rose-500"
                          }
                        />
                        {delta > 0 ? `+${delta}` : delta} pts vs prior
                      </p>
                    )}
                  </div>
                );
              }}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
