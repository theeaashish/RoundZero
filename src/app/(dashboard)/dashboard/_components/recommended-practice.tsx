"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export interface PracticeItem {
  id: string | number;
  title: string;
  category: string;
  difficulty: "Easy" | "Medium" | "Hard";
  estimatedTime: string;
  href?: string;
}

interface RecommendedPracticeProps {
  items?: PracticeItem[];
  isLoading?: boolean;
  onRetry?: () => void;
}

const difficultyDot = {
  Easy: "bg-emerald-500",
  Medium: "bg-amber-500",
  Hard: "bg-rose-500",
};

function PracticeRow({ item }: { item: PracticeItem }) {
  const inner = (
    <div className="group flex items-start justify-between gap-3 rounded-[8px] px-3 py-2.5 transition-colors hover:bg-black/[0.04] dark:hover:bg-white/[0.055]">
      <div className="min-w-0 space-y-0.5">
        <p className="truncate text-[13.5px] font-medium text-foreground">
          {item.title}
        </p>
        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[12px] text-muted-foreground">
          <span className="truncate">{item.category}</span>
          <span className="inline-flex items-center gap-1">
            <span
              className={cn(
                "size-1.5 rounded-full",
                difficultyDot[item.difficulty],
              )}
            />
            {item.difficulty}
          </span>
          <span className="tabular-nums">{item.estimatedTime}</span>
        </div>
      </div>

      <ArrowUpRight
        className="mt-0.5 size-4 shrink-0 text-muted-foreground/50 transition-[color,translate] duration-150 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5 group-hover:text-foreground"
        strokeWidth={1.65}
      />
    </div>
  );

  if (item.href) {
    return (
      <Link
        href={item.href}
        className="block rounded-[8px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {inner}
      </Link>
    );
  }

  return inner;
}

export function RecommendedPractice({
  items = [],
  isLoading,
  onRetry,
}: RecommendedPracticeProps) {
  return (
    <section aria-labelledby="recommended-heading" className="space-y-3">
      <div className="flex items-center justify-between">
        <h2
          id="recommended-heading"
          className="text-[14px] font-medium text-foreground"
        >
          System design prompts
        </h2>
        <Link
          href="/dashboard/practice/design"
          className="text-[12.5px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Browse all
        </Link>
      </div>

      <div className="rounded-[16px] border border-border/80 bg-card p-2">
        {isLoading ? (
          <div className="space-y-1 p-1">
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-1.5 rounded-[8px] p-2.5">
                <Skeleton className="h-3.5 w-3/4 rounded" />
                <Skeleton className="h-3 w-1/2 rounded" />
              </div>
            ))}
          </div>
        ) : onRetry ? (
          <DashboardQueryError
            title="Could not load system design prompts"
            onRetry={onRetry}
            className="border-0 p-3"
          />
        ) : items.length === 0 ? (
          <p className="px-3 py-6 text-center text-[12.5px] text-muted-foreground">
            No prompts available yet.
          </p>
        ) : (
          <div className="space-y-0.5">
            {items.map((item) => (
              <PracticeRow key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
