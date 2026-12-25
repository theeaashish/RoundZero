"use client";

import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  Tooltip,
} from "recharts";
import { type ChartConfig, ChartContainer } from "@/components/ui/chart";

interface ScoreData {
  category: string;
  score: number;
}

interface ReportRadarChartProps {
  data: ScoreData[];
}

const chartConfig = {
  score: { label: "Score", color: "var(--color-primary)" },
} satisfies ChartConfig;

export function ReportRadarChart({ data }: ReportRadarChartProps) {
  return (
    <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-6">
      <div className="mb-2 space-y-0.5">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
          Skill profile
        </h2>
        <p className="text-[13px] text-muted-foreground">
          Balance across all five rubric dimensions (0–100)
        </p>
      </div>

      <div className="min-h-[280px] flex-1">
        <ChartContainer config={chartConfig} className="h-[290px] w-full">
          <RadarChart data={data} cx="50%" cy="52%" outerRadius="72%">
            <PolarGrid className="stroke-border" gridType="polygon" />
            <PolarAngleAxis
              dataKey="category"
              tick={{ fontSize: 12, fill: "var(--muted-foreground)" }}
            />
            <PolarRadiusAxis
              angle={90}
              domain={[0, 100]}
              tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              axisLine={false}
              tickCount={5}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const point = payload[0].payload as ScoreData;
                return (
                  <div className="rounded-[10px] border border-border bg-popover px-3 py-2 shadow-sm">
                    <p className="text-[12px] text-muted-foreground">
                      {point.category}
                    </p>
                    <p className="text-[14px] font-semibold text-foreground tabular-nums">
                      {Math.round(point.score)} / 100
                    </p>
                  </div>
                );
              }}
            />
            <Radar
              name="Score"
              dataKey="score"
              stroke="var(--primary)"
              fill="var(--primary)"
              fillOpacity={0.18}
              strokeWidth={2}
              dot={{ r: 3, fill: "var(--primary)", strokeWidth: 0 }}
            />
          </RadarChart>
        </ChartContainer>
      </div>
    </section>
  );
}
