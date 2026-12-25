"use client";

import type { DeepPartial } from "ai";
import { Loader2 } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  XAxis,
  YAxis,
} from "recharts";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { ArchitectureEvaluation } from "@/lib/architecture-evaluation";
import { cn } from "@/lib/utils";

type CategoryScores = NonNullable<ArchitectureEvaluation["categoryScores"]>;

interface EvaluationResultsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  evaluation: DeepPartial<ArchitectureEvaluation> | null;
  isLoading?: boolean;
  isStreaming?: boolean;
}

const CATEGORY_LABELS: Record<keyof CategoryScores, string> = {
  scalability: "Scalability",
  reliability: "Reliability",
  availability: "Availability",
  performance: "Performance",
  security: "Security",
  maintainability: "Maintainability",
  costOptimization: "Cost",
};

const chartConfig = {
  score: { label: "Score", color: "var(--primary)" },
} satisfies ChartConfig;

function getScoreTier(score: number) {
  if (score >= 80) return { label: "Strong", dotClass: "bg-emerald-500" };
  if (score >= 60) return { label: "Solid", dotClass: "bg-primary" };
  if (score >= 40) return { label: "Needs work", dotClass: "bg-amber-500" };
  return { label: "Critical", dotClass: "bg-rose-500" };
}

export function EvaluationResultsSheet({
  open,
  onOpenChange,
  evaluation,
  isLoading,
  isStreaming,
}: EvaluationResultsSheetProps) {
  if (!evaluation && !isLoading) return null;

  const radarData = evaluation?.categoryScores
    ? Object.entries(evaluation.categoryScores)
        .filter(([_, value]) => value !== undefined)
        .map(([key, value]) => ({
          category: CATEGORY_LABELS[key as keyof CategoryScores] ?? key,
          score: value ?? 0,
        }))
    : [];

  const barData = [...radarData].sort((a, b) => b.score - a.score);

  const tier =
    evaluation?.overallScore !== undefined
      ? getScoreTier(evaluation.overallScore)
      : null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-2xl md:max-w-3xl">
        <SheetHeader className="shrink-0 border-b border-border/70 px-6 py-5">
          <div className="flex flex-wrap items-center gap-3 pe-8">
            <SheetTitle className="text-[19px] font-semibold tracking-[-0.02em] text-foreground">
              Architecture review
            </SheetTitle>
            {evaluation?.overallScore !== undefined && tier ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-medium text-foreground tabular-nums">
                <span className={cn("size-1.5 rounded-full", tier.dotClass)} />
                {evaluation.overallScore} / 100 · {tier.label}
              </span>
            ) : isStreaming || isLoading ? (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-medium text-muted-foreground">
                <Loader2 className="size-3 animate-spin text-primary" />
                Reviewing...
              </span>
            ) : null}
          </div>
          <SheetDescription className="text-[13px] text-muted-foreground">
            Evaluation across scalability, reliability, availability, security,
            and cost.
          </SheetDescription>
        </SheetHeader>

        {isLoading && !evaluation ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-12 text-center">
            <Loader2 className="size-5 animate-spin text-primary" />
            <p className="text-[13.5px] text-muted-foreground">
              Evaluating your architecture...
            </p>
          </div>
        ) : evaluation ? (
          <div className="cmdk-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain">
            <div className="space-y-7 p-6">
              {/* Summary */}
              <section className="rounded-[14px] bg-muted/50 px-5 py-4">
                {evaluation.summary ? (
                  <p className="max-w-[74ch] min-w-0 break-words [overflow-wrap:anywhere] text-[14px] leading-relaxed text-foreground">
                    {evaluation.summary}
                  </p>
                ) : (
                  <div className="space-y-2 motion-safe:animate-pulse">
                    <div className="h-3.5 w-3/4 rounded bg-muted-foreground/20" />
                    <div className="h-3.5 w-1/2 rounded bg-muted-foreground/20" />
                  </div>
                )}
              </section>

              {/* Charts */}
              <div className="grid gap-5 md:grid-cols-2">
                <section className="rounded-[14px] border border-border/80 bg-card p-4">
                  <h3 className="mb-2 text-[13.5px] font-semibold text-foreground">
                    Category balance
                  </h3>
                  {radarData.length === 7 ||
                  (!isStreaming && radarData.length > 0) ? (
                    <ChartContainer
                      config={chartConfig}
                      className="mx-auto aspect-square h-[260px] max-w-full"
                    >
                      <RadarChart
                        data={radarData}
                        margin={{ top: 16, right: 26, bottom: 16, left: 26 }}
                      >
                        <ChartTooltip
                          cursor={false}
                          content={<ChartTooltipContent />}
                        />
                        <PolarGrid className="stroke-border" />
                        <PolarAngleAxis
                          dataKey="category"
                          tick={{
                            fontSize: 11,
                            fill: "var(--muted-foreground)",
                          }}
                        />
                        <PolarRadiusAxis
                          domain={[0, 100]}
                          tick={false}
                          axisLine={false}
                        />
                        <Radar
                          name="Score"
                          dataKey="score"
                          fill="var(--primary)"
                          fillOpacity={0.18}
                          stroke="var(--primary)"
                          strokeWidth={2}
                        />
                      </RadarChart>
                    </ChartContainer>
                  ) : (
                    <div className="flex h-[260px] flex-col items-center justify-center gap-2 text-[12.5px] text-muted-foreground">
                      <Loader2 className="size-4 animate-spin text-primary" />
                      <span>Scoring categories ({radarData.length}/7)...</span>
                    </div>
                  )}
                </section>

                <section className="rounded-[14px] border border-border/80 bg-card p-4">
                  <h3 className="mb-2 text-[13.5px] font-semibold text-foreground">
                    Score ranking
                  </h3>
                  {barData.length > 0 ? (
                    <ChartContainer
                      config={chartConfig}
                      className="aspect-auto h-[260px] w-full"
                    >
                      <BarChart
                        data={barData}
                        layout="vertical"
                        margin={{ left: 0, right: 12 }}
                      >
                        <CartesianGrid
                          horizontal={false}
                          strokeDasharray="3 3"
                          className="stroke-border/70"
                        />
                        <YAxis
                          dataKey="category"
                          type="category"
                          tickLine={false}
                          axisLine={false}
                          width={102}
                          tick={{
                            fontSize: 12,
                            fill: "var(--muted-foreground)",
                          }}
                        />
                        <XAxis
                          type="number"
                          domain={[0, 100]}
                          tickLine={false}
                          axisLine={false}
                          tick={{
                            fontSize: 11,
                            fill: "var(--muted-foreground)",
                          }}
                        />
                        <ChartTooltip
                          cursor={{ fill: "var(--muted)", opacity: 0.4 }}
                          content={<ChartTooltipContent hideLabel />}
                        />
                        <Bar
                          dataKey="score"
                          fill="var(--primary)"
                          radius={[0, 4, 4, 0]}
                          maxBarSize={14}
                        />
                      </BarChart>
                    </ChartContainer>
                  ) : (
                    <div className="flex h-[260px] items-center justify-center text-[12.5px] text-muted-foreground">
                      Evaluating trade-offs...
                    </div>
                  )}
                </section>
              </div>

              <div className="border-t border-border/70" />

              <FeedbackList
                title="Strengths"
                items={evaluation.strengths}
                dotClass="bg-emerald-500"
                isStreaming={isStreaming}
              />

              <FeedbackList
                title="Bottlenecks"
                items={evaluation.bottlenecks}
                dotClass="bg-rose-500"
                isStreaming={isStreaming}
              />

              <FeedbackList
                title="Suggestions"
                items={evaluation.suggestions}
                dotClass="bg-primary"
                isStreaming={isStreaming}
              />
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function FeedbackList({
  title,
  items,
  dotClass,
  isStreaming,
}: {
  title: string;
  items?: (string | undefined)[];
  dotClass: string;
  isStreaming?: boolean;
}) {
  const filtered = (items ?? []).filter((item): item is string =>
    Boolean(item?.trim()),
  );

  if (filtered.length === 0) {
    if (!isStreaming) return null;
    return (
      <section className="space-y-2">
        <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
        <p className="text-[13px] text-muted-foreground">
          Analyzing {title.toLowerCase()}...
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[14px] font-semibold text-foreground">{title}</h3>
        <span className="text-[12px] text-muted-foreground tabular-nums">
          {filtered.length}
        </span>
      </div>
      <ul className="divide-y divide-border/60 rounded-[12px] border border-border/80 bg-card px-4">
        {filtered.map((item) => (
          <li key={`${title}-${item}`} className="flex items-start gap-3 py-3">
            <span
              aria-hidden="true"
              className={cn("mt-2 size-1.5 shrink-0 rounded-full", dotClass)}
            />
            <span className="min-w-0 break-words [overflow-wrap:anywhere] text-[13.5px] leading-relaxed text-foreground">
              {item}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
