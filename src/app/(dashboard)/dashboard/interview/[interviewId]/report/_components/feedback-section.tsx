"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface FeedbackSectionProps {
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
}

type TabKey = "strengths" | "weaknesses" | "suggestions";

export function FeedbackSection({
  strengths,
  weaknesses,
  suggestions,
}: FeedbackSectionProps) {
  const [activeTab, setActiveTab] = useState<TabKey>("strengths");

  const tabs: Array<{
    key: TabKey;
    label: string;
    items: string[];
    dotClass: string;
    emptyText: string;
  }> = [
    {
      key: "strengths",
      label: "Strengths",
      items: strengths,
      dotClass: "bg-emerald-500",
      emptyText: "No specific strengths were recorded for this session.",
    },
    {
      key: "weaknesses",
      label: "Improve",
      items: weaknesses,
      dotClass: "bg-amber-500",
      emptyText: "No areas to improve were flagged for this session.",
    },
    {
      key: "suggestions",
      label: "Tips",
      items: suggestions,
      dotClass: "bg-primary",
      emptyText: "No follow-up tips were generated for this session.",
    },
  ];

  const current = tabs.find((tab) => tab.key === activeTab) ?? tabs[0];

  return (
    <section className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
      <div className="flex flex-col gap-3 border-b border-border/70 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-0.5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Feedback
          </h2>
          <p className="text-[13px] text-muted-foreground">
            Concrete takeaways from your answers
          </p>
        </div>

        <fieldset
          aria-label="Feedback category"
          className="inline-flex w-full shrink-0 rounded-[10px] bg-muted p-1 sm:w-auto"
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.key;
            return (
              <label
                key={tab.key}
                className={cn(
                  "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-ring sm:flex-none",
                  isSelected
                    ? "bg-background text-foreground shadow-[var(--surface-ring)]"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <input
                  type="radio"
                  name="report-feedback-tab"
                  value={tab.key}
                  checked={isSelected}
                  onChange={() => setActiveTab(tab.key)}
                  className="sr-only"
                />
                <span>{tab.label}</span>
                <span className="text-[11.5px] text-muted-foreground tabular-nums">
                  {tab.items.length}
                </span>
              </label>
            );
          })}
        </fieldset>
      </div>

      <div className="px-5 py-4 sm:px-6">
        {current.items.length > 0 ? (
          <ul className="divide-y divide-border/60">
            {(() => {
              const seen = new Map<string, number>();
              return current.items.map((item) => {
                const count = (seen.get(item) ?? 0) + 1;
                seen.set(item, count);
                return (
                  <li
                    key={`${current.key}-${item}-${count}`}
                    className="flex items-start gap-3 py-3 first:pt-1 last:pb-1"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "mt-2 size-1.5 shrink-0 rounded-full",
                        current.dotClass,
                      )}
                    />
                    <p className="min-w-0 max-w-[78ch] break-words text-[13.5px] leading-relaxed text-foreground [overflow-wrap:anywhere]">
                      {item}
                    </p>
                  </li>
                );
              });
            })()}
          </ul>
        ) : (
          <p className="py-4 text-[13.5px] text-muted-foreground">
            {current.emptyText}
          </p>
        )}
      </div>
    </section>
  );
}
