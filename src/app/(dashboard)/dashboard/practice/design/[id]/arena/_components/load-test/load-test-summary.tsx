import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  formatLoadTestRps,
  type SimulationResult,
} from "@/lib/load-test/types";
import { cn } from "@/lib/utils";

function scoreGrade(score: number): string {
  if (score >= 80) return "Strong";
  if (score >= 60) return "Solid";
  if (score >= 40) return "Needs work";
  return "Critical";
}

interface LoadTestSummaryProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  result: SimulationResult | null;
  onSelectNode?: (nodeId: string) => void;
}

export function LoadTestSummary({
  open,
  onOpenChange,
  result,
  onSelectNode,
}: LoadTestSummaryProps) {
  if (!result) return null;

  const { bottleneckRisk } = result;
  const riskDot =
    bottleneckRisk === "CRITICAL"
      ? "bg-rose-500"
      : bottleneckRisk === "LOW"
        ? "bg-emerald-500"
        : "bg-amber-500";

  const riskLabel =
    bottleneckRisk.charAt(0) + bottleneckRisk.slice(1).toLowerCase();

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex h-full w-full flex-col gap-0 p-0 sm:max-w-xl">
        <SheetHeader className="shrink-0 border-b border-border/70 px-6 py-5">
          <div className="flex flex-wrap items-center gap-2.5 pe-8">
            <SheetTitle className="text-[18px] font-semibold tracking-[-0.02em] text-foreground">
              Load test · {formatLoadTestRps(result.rps)} RPS
            </SheetTitle>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-0.5 text-[12px] font-medium text-foreground">
              <span className={cn("size-1.5 rounded-full", riskDot)} />
              {riskLabel} risk
            </span>
          </div>
          <SheetDescription className="text-[13px] text-muted-foreground">
            Rule-based simulation summary for your current diagram.
          </SheetDescription>

          <div className="mt-3 flex items-baseline gap-2 tabular-nums">
            <span className="text-[32px] leading-none font-semibold tracking-[-0.03em] text-foreground">
              {result.score}
            </span>
            <span className="text-[14px] text-muted-foreground">
              / 100 · {scoreGrade(result.score)}
            </span>
          </div>
        </SheetHeader>

        {result.emptyReason ? (
          <div className="p-6 text-[13.5px] text-muted-foreground">
            {result.summary}
          </div>
        ) : (
          <div className="cmdk-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-6">
            <div className="space-y-6 pb-6">
              <div className="grid grid-cols-3 divide-x divide-border/70 overflow-hidden rounded-[12px] border border-border/80 bg-card">
                <ScoreCell label="Overall" value={result.score} />
                <ScoreCell label="Resilience" value={result.resilienceScore} />
                <ScoreCell label="Patterns" value={result.patternScore} />
              </div>

              <div className="rounded-[12px] bg-muted/50 px-4 py-3.5 text-[13px] leading-relaxed text-foreground">
                <span className="font-medium">Safe simulated capacity: </span>
                <span className="font-semibold tabular-nums">
                  {result.maxSafeRps
                    ? `${formatLoadTestRps(result.maxSafeRps)} RPS`
                    : "Below target"}
                </span>
                <p className="mt-1 text-[12px] text-muted-foreground">
                  Educational model based on node topology and instance counts,
                  not a live hardware benchmark.
                </p>
              </div>

              {result.strengths.length > 0 ? (
                <FindingSection
                  title="Strengths"
                  findings={result.strengths}
                  positive
                  onSelectNode={onSelectNode}
                />
              ) : null}

              {result.risks.length > 0 ? (
                <FindingSection
                  title="Bottlenecks & fixes"
                  findings={result.risks}
                  onSelectNode={onSelectNode}
                />
              ) : null}
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function ScoreCell({ label, value }: { label: string; value: number }) {
  return (
    <div className="px-4 py-3 text-center">
      <div className="text-[20px] font-semibold text-foreground tabular-nums">
        {value}
      </div>
      <div className="mt-0.5 text-[11.5px] text-muted-foreground">{label}</div>
    </div>
  );
}

function FindingSection({
  title,
  findings,
  positive = false,
  onSelectNode,
}: {
  title: string;
  findings: SimulationResult["risks"];
  positive?: boolean;
  onSelectNode?: (nodeId: string) => void;
}) {
  return (
    <section className="space-y-2.5">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="text-[13.5px] font-semibold text-foreground">{title}</h3>
        <span className="text-[12px] text-muted-foreground tabular-nums">
          {findings.length}
        </span>
      </div>

      <ul className="divide-y divide-border/70 rounded-[12px] border border-border/80 bg-card px-4">
        {findings.map((item) => (
          <li key={item.id} className="space-y-2 py-3.5">
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className={cn(
                  "mt-1.5 size-1.5 shrink-0 rounded-full",
                  positive ? "bg-emerald-500" : "bg-amber-500",
                )}
              />
              <div className="min-w-0 flex-1 space-y-1">
                <h4 className="text-[13.5px] font-medium text-foreground">
                  {item.title}
                </h4>
                <p className="text-[12.5px] leading-relaxed text-muted-foreground">
                  {item.detail}
                </p>

                {item.nodeIds.length > 0 && onSelectNode ? (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {item.nodeIds.map((nodeId) => (
                      <button
                        key={nodeId}
                        type="button"
                        onClick={() => onSelectNode(nodeId)}
                        className="cursor-pointer rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-medium text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                      >
                        {nodeId}
                      </button>
                    ))}
                  </div>
                ) : null}

                {item.suggestion ? (
                  <p className="pt-1 text-[12.5px] leading-relaxed text-foreground/90">
                    <span className="font-medium text-primary">Fix: </span>
                    {item.suggestion}
                  </p>
                ) : null}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
