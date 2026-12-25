"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StrengthsWeaknessesProps {
  strengths?: string[];
  weaknesses?: string[];
  suggestions?: string[];
  isLoading?: boolean;
}

type InsightTab = "strengths" | "weaknesses" | "suggestions";

const TABS: ReadonlyArray<{
  id: InsightTab;
  label: string;
  dot: string;
  empty: string;
}> = [
  {
    id: "strengths",
    label: "Strengths",
    dot: "bg-emerald-500",
    empty: "No recurring strengths recorded yet.",
  },
  {
    id: "weaknesses",
    label: "Improve",
    dot: "bg-amber-500",
    empty: "No weak spots flagged yet.",
  },
  {
    id: "suggestions",
    label: "Tips",
    dot: "bg-[#155dfc]",
    empty: "No coaching notes recorded yet.",
  },
];

export function StrengthsWeaknesses({
  strengths = [],
  weaknesses = [],
  suggestions = [],
  isLoading,
}: StrengthsWeaknessesProps) {
  const [activeTab, setActiveTab] = useState<InsightTab>("strengths");
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    const isRtl = getComputedStyle(event.currentTarget).direction === "rtl";
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") {
      nextIndex = (index + (isRtl ? -1 : 1) + TABS.length) % TABS.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index + (isRtl ? 1 : -1) + TABS.length) % TABS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS.length - 1;
    }
    if (nextIndex === null) return;

    event.preventDefault();
    setActiveTab(TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  if (isLoading) {
    return (
      <section className="rounded-[16px] border border-border/80 bg-card p-5">
        <Skeleton className="h-4 w-32 rounded" />
        <Skeleton className="mt-4 h-8 w-full rounded-[9px]" />
        <div className="mt-3 space-y-2.5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-9 w-full rounded-lg" />
          ))}
        </div>
      </section>
    );
  }

  const buckets: Record<InsightTab, string[]> = {
    strengths,
    weaknesses,
    suggestions,
  };
  const currentMeta = TABS.find((t) => t.id === activeTab) ?? TABS[0];
  const items = buckets[activeTab];

  return (
    <section className="flex h-full flex-col rounded-[16px] border border-border/80 bg-card p-5">
      <div className="space-y-0.5">
        <h2 className="text-[14px] font-medium text-foreground">
          Key takeaways
        </h2>
        <p className="text-[12px] text-muted-foreground">
          Patterns from recent feedback reports
        </p>
      </div>

      {/* Concentric segmented tabs: outer 10px - 4px padding = inner 6px */}
      <div
        role="tablist"
        aria-label="Insight categories"
        className="mt-4 grid grid-cols-3 gap-0.5 rounded-[10px] bg-[#f4f4f2] p-1 dark:bg-[#161616]"
      >
        {TABS.map((tab, index) => {
          const selected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              ref={(node) => {
                tabRefs.current[index] = node;
              }}
              id={`insights-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`insights-panel-${tab.id}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={cn(
                "flex h-7 cursor-pointer items-center justify-center rounded-[6px] text-[12px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                selected
                  ? "bg-white text-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.06)] dark:bg-[#252525] dark:text-white dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        id={`insights-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`insights-tab-${activeTab}`}
        className="mt-4 flex-1"
      >
        {items.length === 0 ? (
          <p className="py-8 text-center text-[12.5px] text-muted-foreground">
            {currentMeta.empty}
          </p>
        ) : (
          <ul className="divide-y divide-border/50">
            {items.slice(0, 5).map((item) => (
              <li
                key={`${activeTab}-${item}`}
                className="flex items-start gap-2.5 py-2.5 text-[13px] leading-[1.45] text-foreground/90 first:pt-0 last:pb-0"
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-[7px] size-1.5 shrink-0 rounded-full",
                    currentMeta.dot,
                  )}
                />
                <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                  {item}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
