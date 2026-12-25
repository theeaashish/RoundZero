"use client";

import { format, parseISO } from "date-fns";
import Link from "next/link";
import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface ActivityDay {
  date: string;
  count: number;
  score: number | null;
}

interface PracticeCadenceProps {
  days?: ActivityDay[];
  isLoading?: boolean;
  onRetry?: () => void;
}

function getLevelClass(count: number): string {
  if (count <= 0) return "bg-black/[0.045] dark:bg-white/[0.06]";
  if (count === 1) return "bg-[#bfdbfe] dark:bg-[#1e3a8a]";
  if (count === 2) return "bg-[#60a5fa] dark:bg-[#2563eb]";
  return "bg-[#155dfc] dark:bg-[#3b82f6]";
}

export function PracticeCadence({
  days = [],
  isLoading,
  onRetry,
}: PracticeCadenceProps) {
  const [hovered, setHovered] = useState<ActivityDay | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  // Organize 84 days (12 weeks) into 12 columns of 7 rows
  const { weeks, visibleDays, activeDays, totalLoops } = useMemo(() => {
    const padded = days.slice(-84);
    const cols: ActivityDay[][] = [];
    for (let i = 0; i < padded.length; i += 7) {
      cols.push(padded.slice(i, i + 7));
    }
    let active = 0;
    let total = 0;
    for (const day of padded) {
      if (day.count > 0) active += 1;
      total += day.count;
    }
    return {
      weeks: cols,
      visibleDays: padded,
      activeDays: active,
      totalLoops: total,
    };
  }, [days]);

  const selected = visibleDays.find((day) => day.date === selectedDate);
  const activeDay = hovered ?? selected;
  const tabStop = selected?.date ?? visibleDays.at(-1)?.date;
  const readout = activeDay
    ? `${format(parseISO(activeDay.date), "MMM d")} · ${activeDay.count} ${activeDay.count === 1 ? "session" : "sessions"}${activeDay.score !== null ? ` · ${activeDay.score} avg` : ""}`
    : `${totalLoops} ${totalLoops === 1 ? "session" : "sessions"} across ${activeDays} active ${activeDays === 1 ? "day" : "days"}`;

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

    event.preventDefault();
    const target = gridRef.current?.querySelectorAll("button")[index + step];
    target?.focus();
  }

  return (
    <section
      aria-labelledby="cadence-heading"
      className="overflow-hidden rounded-[16px] border border-border/80 bg-card p-5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="space-y-0.5">
          <h2
            id="cadence-heading"
            className="text-[14px] font-medium text-foreground"
          >
            Practice cadence
          </h2>
          <p className="min-h-[18px] text-[12px] tabular-nums text-muted-foreground">
            {isLoading || onRetry ? "Last 12 weeks" : readout}
          </p>
        </div>

        <Link
          href="/dashboard/analytics"
          className="text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Full analytics
        </Link>
      </div>

      {isLoading ? (
        <Skeleton className="mt-4 h-[108px] w-full rounded-[10px]" />
      ) : onRetry ? (
        <DashboardQueryError
          title="Could not load practice activity"
          onRetry={onRetry}
          className="mt-4 border-0"
        />
      ) : totalLoops === 0 ? (
        <div className="mt-4 rounded-[10px] bg-muted/50 px-4 py-6 text-center text-[13px] text-muted-foreground">
          Activity appears here once you run your first session.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto pb-1">
          <div
            ref={gridRef}
            className="grid gap-1 sm:gap-1.5"
            style={{
              gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
            }}
          >
            {weeks.map((week, weekIndex) => {
              const weekKey = week[0]?.date ?? "week";
              return (
                <div key={weekKey} className="grid grid-rows-7 gap-1.5">
                  {week.map((day, dayIndex) => (
                    <button
                      key={day.date}
                      type="button"
                      onMouseEnter={() => setHovered(day)}
                      onMouseLeave={() => setHovered(null)}
                      onClick={() => setSelectedDate(day.date)}
                      onFocus={() => {
                        setHovered(null);
                        setSelectedDate(day.date);
                      }}
                      onKeyDown={(event) =>
                        moveFocus(event, weekIndex * 7 + dayIndex)
                      }
                      tabIndex={tabStop === day.date ? 0 : -1}
                      aria-label={`${format(parseISO(day.date), "MMM d, yyyy")}, ${day.count} ${day.count === 1 ? "session" : "sessions"}${day.score === null ? "" : `, average score ${day.score}`}`}
                      className={cn(
                        "h-3 w-full cursor-pointer rounded-[3px] transition-shadow duration-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring",
                        getLevelClass(day.count),
                        activeDay?.date === day.date &&
                          "ring-1 ring-ring ring-offset-1 ring-offset-card",
                      )}
                    />
                  ))}
                </div>
              );
            })}
          </div>

          <div className="mt-3 flex items-center justify-between text-[11.5px] text-muted-foreground">
            <span>12 weeks ago</span>
            <div className="flex items-center gap-1.5">
              <span>Less</span>
              {[0, 1, 2, 3].map((level) => (
                <span
                  key={level}
                  className={cn("size-2.5 rounded-[2px]", getLevelClass(level))}
                />
              ))}
              <span>More</span>
            </div>
            <span>Today</span>
          </div>
        </div>
      )}
    </section>
  );
}
