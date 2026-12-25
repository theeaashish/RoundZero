"use client";

import { motion, useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

interface CategoryScoreItem {
  category: string;
  score: number;
}

interface OverallScoreCardProps {
  score: number;
  categories: CategoryScoreItem[];
}

function getScoreTier(score: number) {
  if (score >= 80) {
    return {
      label: "Strong",
      dotClass: "bg-emerald-500",
    };
  }
  if (score >= 60) {
    return {
      label: "Solid",
      dotClass: "bg-primary",
    };
  }
  if (score >= 40) {
    return {
      label: "Developing",
      dotClass: "bg-amber-500",
    };
  }
  return {
    label: "Needs work",
    dotClass: "bg-rose-500",
  };
}

export function OverallScoreCard({ score, categories }: OverallScoreCardProps) {
  const prefersReducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const tier = getScoreTier(clamped);

  return (
    <section className="flex h-full flex-col justify-between rounded-[16px] border border-border/80 bg-card p-6">
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Overall score
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-medium text-foreground">
            <span
              className={cn("size-1.5 shrink-0 rounded-full", tier.dotClass)}
            />
            {tier.label}
          </span>
        </div>

        <div className="flex items-baseline gap-1.5 tabular-nums">
          <span className="text-[48px] leading-none font-semibold tracking-[-0.04em] text-foreground">
            {clamped}
          </span>
          <span className="text-[16px] font-medium text-muted-foreground">
            / 100
          </span>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
          <motion.div
            initial={prefersReducedMotion ? false : { scaleX: 0 }}
            animate={{ scaleX: clamped / 100 }}
            transition={{
              duration: prefersReducedMotion ? 0 : 0.6,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{ transformOrigin: "left center" }}
            className="h-full w-full rounded-full bg-primary"
          />
        </div>
      </div>

      <dl className="mt-6 space-y-3 border-t border-border/70 pt-5">
        {categories.map((item) => {
          const itemScore = Math.max(0, Math.min(100, Math.round(item.score)));
          return (
            <div key={item.category} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-[13px]">
                <dt className="text-muted-foreground">{item.category}</dt>
                <dd className="font-medium text-foreground tabular-nums">
                  {itemScore}
                </dd>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <div
                  className="h-full rounded-full bg-foreground/75 transition-[width] duration-300 ease-out"
                  style={{ width: `${itemScore}%` }}
                />
              </div>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
