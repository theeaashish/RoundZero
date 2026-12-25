"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

interface TypeData {
  name: string;
  value: number;
  color: string;
}

interface InterviewTypeBreakdownProps {
  data?: TypeData[];
  isLoading?: boolean;
}

export function InterviewTypeBreakdown({
  data,
  isLoading,
}: InterviewTypeBreakdownProps) {
  if (isLoading) {
    return (
      <section className="rounded-[16px] border border-border/80 bg-card p-5">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="mt-1.5 h-3.5 w-36 rounded" />
        <div className="my-6 flex items-center justify-center">
          <Skeleton className="size-[164px] rounded-full" />
        </div>
        <div className="space-y-2.5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-4 w-full rounded" />
          ))}
        </div>
      </section>
    );
  }

  if (!data || data.length === 0) {
    return (
      <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Format mix
          </h2>
          <p className="text-[12px] text-muted-foreground">
            Sessions by interview format
          </p>
        </div>
        <div className="mt-4 flex min-h-[240px] flex-1 items-center justify-center rounded-[10px] bg-muted/40 text-[13px] text-muted-foreground">
          Run sessions to see your format mix.
        </div>
      </section>
    );
  }

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
      <div className="space-y-0.5">
        <h2 className="text-[14px] font-medium text-foreground">Format mix</h2>
        <p className="text-[12px] text-muted-foreground">
          Sessions by interview format
        </p>
      </div>

      <div className="relative mx-auto mt-4 h-[190px] w-full max-w-[210px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={80}
              paddingAngle={data.length > 1 ? 3 : 0}
              cornerRadius={data.length > 1 ? 4 : 0}
              dataKey="value"
              strokeWidth={0}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const entry = payload[0].payload as TypeData;
                const pct = Math.round((entry.value / total) * 100);
                return (
                  <div className="rounded-[10px] border border-transparent bg-popover px-3 py-2 text-[12px] shadow-[0_0_0_1px_oklch(0_0_0/0.07),0_8px_20px_-6px_oklch(0_0_0/0.14)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.12),0_12px_24px_-6px_oklch(0_0_0/0.6)]">
                    <p className="font-medium text-foreground">{entry.name}</p>
                    <p className="mt-0.5 tabular-nums text-muted-foreground">
                      {entry.value} {entry.value === 1 ? "session" : "sessions"}{" "}
                      ({pct}%)
                    </p>
                  </div>
                );
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Centered total readout inside the ring */}
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums text-foreground">
            {total}
          </span>
          <span className="mt-1 text-[11.5px] text-muted-foreground">
            {total === 1 ? "session" : "sessions"}
          </span>
        </div>
      </div>

      <div className="mt-auto space-y-2.5 pt-4">
        {data.map((item) => {
          const pct = Math.round((item.value / total) * 100);
          return (
            <div key={item.name} className="space-y-1">
              <div className="flex items-baseline justify-between gap-2 text-[12.5px]">
                <span className="flex min-w-0 items-center gap-2 text-foreground/90">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="truncate">{item.name}</span>
                </span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-medium text-foreground">
                    {item.value}
                  </span>
                  <span className="ms-1.5 text-[11.5px] text-muted-foreground">
                    {pct}%
                  </span>
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-black/[0.05] dark:bg-white/[0.07]">
                <div
                  className="h-full rounded-full transition-[width] duration-300"
                  style={{ width: `${pct}%`, backgroundColor: item.color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
