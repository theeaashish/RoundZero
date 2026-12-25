"use client";

import { DashboardQueryError } from "@/components/dashboard-query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface Skill {
  name: string;
  value: number;
}

interface SkillProgressProps {
  skills?: Skill[];
  nextFocus?: string | null;
  isLoading?: boolean;
  onRetry?: () => void;
}

export function SkillProgress({
  skills,
  nextFocus,
  isLoading,
  onRetry,
}: SkillProgressProps) {
  const list = skills ?? [];
  const topValue = list.reduce((max, s) => Math.max(max, s.value), 0);

  return (
    <section aria-labelledby="skill-progress-heading" className="space-y-3">
      <h2
        id="skill-progress-heading"
        className="text-[14px] font-medium text-foreground"
      >
        Skill breakdown
      </h2>

      <div className="rounded-[16px] border border-border/80 bg-card p-5">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between">
                  <Skeleton className="h-3.5 w-24 rounded" />
                  <Skeleton className="h-3.5 w-8 rounded" />
                </div>
                <Skeleton className="h-1.5 w-full rounded-full" />
              </div>
            ))}
          </div>
        ) : onRetry ? (
          <DashboardQueryError
            title="Could not load skill breakdown"
            onRetry={onRetry}
            className="border-0 p-3"
          />
        ) : list.length === 0 ? (
          <p className="py-5 text-center text-[12.5px] text-muted-foreground">
            Complete an interview to populate rubric scores.
          </p>
        ) : (
          <div className="space-y-3.5">
            {list.map((skill) => {
              const clamped = Math.max(0, Math.min(100, skill.value));
              const isTop = topValue > 0 && skill.value === topValue;
              return (
                <div key={skill.name} className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-[13px]">
                    <span className="truncate text-foreground/85">
                      {skill.name}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 tabular-nums font-medium",
                        isTop ? "text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {clamped}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.08]">
                    <div
                      className={cn(
                        "h-full rounded-full motion-safe:transition-[width] motion-safe:duration-300 motion-safe:ease-out",
                        isTop
                          ? "bg-[#155dfc] dark:bg-[#3b82f6]"
                          : "bg-neutral-800/70 dark:bg-neutral-300/70",
                      )}
                      style={{ width: `${clamped}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {nextFocus && (
              <div className="mt-4 border-t border-border/60 pt-3.5">
                <p className="text-[12px] font-medium text-foreground">
                  Next focus
                </p>
                <p className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground break-words [overflow-wrap:anywhere]">
                  {nextFocus}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
