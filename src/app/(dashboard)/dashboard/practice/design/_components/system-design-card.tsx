"use client";

import { ArrowUpRight, Share2 } from "lucide-react";
import Link from "next/link";
import { ShareDrawer } from "@/components/share-drawer";
import { cn } from "@/lib/utils";

interface SystemDesignCardProps {
  problem: {
    id: string;
    title: string;
    description: string;
    complexity: string;
    functionalReqs: string[];
    nonFunctionalReqs: string[];
    domain: string;
    interviewRole: string;
    estimatedDurationMinutes: number;
    tags: string[];
  };
}

const COMPLEXITY_META = {
  EASY: {
    label: "Easy",
    dot: "bg-emerald-500",
    text: "text-foreground/85",
  },
  MEDIUM: {
    label: "Medium",
    dot: "bg-amber-500",
    text: "text-foreground/85",
  },
  HARD: {
    label: "Hard",
    dot: "bg-rose-500",
    text: "text-foreground/85",
  },
} as const;

function labelize(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function SystemDesignCard({ problem }: SystemDesignCardProps) {
  const totalSpecs =
    problem.functionalReqs.length + problem.nonFunctionalReqs.length;
  const complexity =
    COMPLEXITY_META[problem.complexity as keyof typeof COMPLEXITY_META] ??
    COMPLEXITY_META.MEDIUM;
  const visibleTags = problem.tags.slice(0, 3);
  const extraTagCount = Math.max(0, problem.tags.length - visibleTags.length);
  const promptHref = `/dashboard/practice/design/${problem.id}`;

  return (
    <article className="group relative flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5 transition-colors duration-150 hover:border-black/[0.16] dark:hover:border-white/[0.18]">
      {/* Top metadata row — calm text dots instead of pill soup */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-[12px]">
          <span
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 font-medium",
              complexity.text,
            )}
          >
            <span className={cn("size-1.5 rounded-full", complexity.dot)} />
            {complexity.label}
          </span>
          <span aria-hidden="true" className="text-muted-foreground/40">
            ·
          </span>
          <span className="truncate text-muted-foreground">
            {labelize(problem.domain)}
          </span>
          <span aria-hidden="true" className="text-muted-foreground/40">
            ·
          </span>
          <span className="truncate text-muted-foreground">
            {labelize(problem.interviewRole)}
          </span>
        </div>

        <div className="relative z-10 shrink-0">
          <ShareDrawer
            config={{
              title: problem.title,
              slug: problem.id,
              type: "system-design",
            }}
          >
            <button
              type="button"
              aria-label={`Share ${problem.title}`}
              className="inline-flex size-7 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground/70 transition-colors hover:bg-black/[0.05] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.08]"
            >
              <Share2 className="size-3.5" strokeWidth={1.7} />
            </button>
          </ShareDrawer>
        </div>
      </div>

      {/* Main title & concise summary */}
      <div className="mt-3.5 min-w-0 flex-1 space-y-2">
        <h2 className="line-clamp-2 min-w-0 break-words [overflow-wrap:anywhere] text-[16px] font-medium leading-[1.32] tracking-[-0.015em] text-foreground transition-colors group-hover:text-primary dark:group-hover:text-[#60a5fa]">
          <Link
            href={promptHref}
            className="after:absolute after:inset-0 after:rounded-[16px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-ring"
          >
            {problem.title}
          </Link>
        </h2>

        <p className="line-clamp-2 min-w-0 break-words [overflow-wrap:anywhere] text-[13px] leading-[1.52] text-muted-foreground">
          {problem.description}
        </p>
      </div>

      {/* Soft borderless topic tags */}
      {visibleTags.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-1.5">
          {visibleTags.map((tag) => (
            <span
              key={tag}
              className="max-w-full truncate rounded-md bg-[#f4f4f2] px-2 py-0.5 text-[11.5px] font-medium text-foreground/75 dark:bg-[#1a1a1a] dark:text-neutral-300"
            >
              {tag}
            </span>
          ))}
          {extraTagCount > 0 && (
            <span className="px-1 text-[11.5px] tabular-nums text-muted-foreground">
              +{extraTagCount}
            </span>
          )}
        </div>
      )}

      {/* Clean footer with key specs + single action cue */}
      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/60 pt-3.5 text-[12px]">
        <span className="tabular-nums text-muted-foreground">
          {totalSpecs} {totalSpecs === 1 ? "spec" : "specs"} ·{" "}
          {problem.estimatedDurationMinutes} min
        </span>

        <span className="inline-flex shrink-0 items-center gap-1 font-medium text-foreground/80 transition-colors group-hover:text-primary dark:group-hover:text-[#60a5fa]">
          Open prompt
          <ArrowUpRight
            className="size-3.5 transition-[translate] duration-150 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5"
            strokeWidth={1.75}
          />
        </span>
      </div>
    </article>
  );
}
