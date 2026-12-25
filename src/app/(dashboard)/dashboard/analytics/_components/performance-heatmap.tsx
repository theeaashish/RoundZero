"use client";

import { format, parseISO } from "date-fns";
import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface DayActivity {
  date: string;
  count: number;
  score: number | null;
}

interface PerformanceHeatmapProps {
  data?: DayActivity[];
  isLoading?: boolean;
}

function getIntensityClass(count: number): string {
  if (count <= 0) return "bg-black/[0.045] dark:bg-white/[0.06]";
  if (count === 1) return "bg-[#bfdbfe] dark:bg-[#1e3a8a]";
  if (count === 2) return "bg-[#60a5fa] dark:bg-[#2563eb]";
  return "bg-[#155dfc] dark:bg-[#3b82f6]";
}

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export function PerformanceHeatmap({
  data,
  isLoading,
}: PerformanceHeatmapProps) {
  const [hovered, setHovered] = useState<DayActivity | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const { weeks, activeKeys, totalSessions, activeDays } = useMemo(() => {
    if (!data || data.length === 0) {
      return {
        weeks: [] as DayActivity[][],
        activeKeys: [] as string[],
        totalSessions: 0,
        activeDays: 0,
      };
    }

    const result: DayActivity[][] = [];
    let currentWeek: DayActivity[] = [];
    const firstDate = parseISO(data[0].date);
    const startPadding = firstDate.getDay();

    for (let i = 0; i < startPadding; i++) {
      currentWeek.push({ date: `pad-${i}`, count: -1, score: null });
    }

    for (const day of data) {
      currentWeek.push(day);
      if (currentWeek.length === 7) {
        result.push(currentWeek);
        currentWeek = [];
      }
    }

    if (currentWeek.length > 0) {
      result.push(currentWeek);
    }

    let sessions = 0;
    let active = 0;
    const keys: string[] = [];
    for (const day of data) {
      sessions += day.count;
      if (day.count > 0) active += 1;
      keys.push(day.date);
    }

    return {
      weeks: result,
      activeKeys: keys,
      totalSessions: sessions,
      activeDays: active,
    };
  }, [data]);

  function moveFocus(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const direction = getComputedStyle(event.currentTarget).direction;
    const steps: Record<string, number | undefined> = {
      ArrowUp: -1,
      ArrowDown: 1,
      ArrowLeft: direction === "rtl" ? 7 : -7,
      ArrowRight: direction === "rtl" ? -7 : 7,
    };
    const step = steps[event.key];
    if (!step) return;

    const buttons = gridRef.current?.querySelectorAll("button");
    if (!buttons) return;
    const target = buttons[index + step];
    if (!target) return;

    event.preventDefault();
    target.focus();
  }

  if (isLoading) {
    return (
      <section className="rounded-[16px] border border-border/80 bg-card p-5">
        <Skeleton className="h-4 w-32 rounded" />
        <Skeleton className="mt-1.5 h-3.5 w-48 rounded" />
        <Skeleton className="mt-5 h-[132px] w-full rounded-[10px]" />
      </section>
    );
  }

  if (!data || data.length === 0) {
    return (
      <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Practice activity
          </h2>
          <p className="text-[12px] text-muted-foreground">
            12-week session cadence
          </p>
        </div>
        <div className="mt-4 flex min-h-[132px] flex-1 items-center justify-center rounded-[10px] bg-muted/40 text-[13px] text-muted-foreground">
          Activity appears once you complete your first session.
        </div>
      </section>
    );
  }

  const activeDay =
    hovered ?? data.find((day) => day.date === selectedDate) ?? null;
  const tabStop = selectedDate ?? activeKeys.at(-1);
  const readout =
    activeDay && activeDay.count >= 0
      ? `${format(parseISO(activeDay.date), "MMM d, yyyy")} · ${activeDay.count} ${activeDay.count === 1 ? "session" : "sessions"}${activeDay.score !== null ? ` · ${activeDay.score} / 100 avg` : ""}`
      : `${totalSessions} ${totalSessions === 1 ? "session" : "sessions"} across ${activeDays} active ${activeDays === 1 ? "day" : "days"}`;

  return (
    <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="space-y-0.5">
          <h2 className="text-[14px] font-medium text-foreground">
            Practice activity
          </h2>
          <p className="min-h-[18px] text-[12px] tabular-nums text-muted-foreground">
            {readout}
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <span>Less</span>
          {[0, 1, 2, 3].map((level) => (
            <span
              key={level}
              className={cn("size-2.5 rounded-[2px]", getIntensityClass(level))}
            />
          ))}
          <span>More</span>
        </div>
      </div>

      <div className="mt-5 flex gap-2.5 overflow-x-auto pb-1">
        <div className="flex shrink-0 flex-col gap-1.5 pe-1 text-[11px] text-muted-foreground">
          {WEEK_DAYS.map((day, idx) => (
            <span
              key={day}
              className={cn(
                "flex h-3.5 items-center leading-none",
                idx % 2 === 0 && "invisible",
              )}
            >
              {day}
            </span>
          ))}
        </div>

        <div
          ref={gridRef}
          className="grid min-w-[380px] flex-1 gap-1.5"
          style={{
            gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
          }}
        >
          {weeks.map((week) => (
            <div
              key={week[0]?.date ?? "week"}
              className="grid grid-rows-7 gap-1.5"
            >
              {week.map((day) => {
                if (day.count < 0) {
                  return <span key={day.date} className="h-3.5 w-full" />;
                }
                const buttonIndex = activeKeys.indexOf(day.date);
                const label = `${format(parseISO(day.date), "MMM d, yyyy")}, ${day.count} ${day.count === 1 ? "session" : "sessions"}${day.score === null ? "" : `, average score ${day.score} out of 100`}`;
                return (
                  <button
                    key={day.date}
                    type="button"
                    tabIndex={tabStop === day.date ? 0 : -1}
                    onMouseEnter={() => setHovered(day)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => setSelectedDate(day.date)}
                    onFocus={() => {
                      setHovered(null);
                      setSelectedDate(day.date);
                    }}
                    onKeyDown={(event) => moveFocus(event, buttonIndex)}
                    aria-label={label}
                    className={cn(
                      "h-3.5 w-full cursor-default rounded-[3px] motion-safe:transition-transform motion-safe:duration-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                      getIntensityClass(day.count),
                      activeDay?.date === day.date &&
                        "motion-safe:scale-[1.15]",
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
