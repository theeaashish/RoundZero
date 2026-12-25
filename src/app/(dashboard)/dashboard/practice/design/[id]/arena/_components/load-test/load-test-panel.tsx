import {
  Activity,
  ChevronUp,
  Gauge,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";
import {
  LOAD_TEST_RPS_LABELS,
  LOAD_TEST_RPS_LEVELS,
  type LoadTestRps,
  WORKLOAD_PROFILES,
  type WorkloadProfile,
} from "@/lib/load-test/types";
import { cn } from "@/lib/utils";

type LoadTestPanelProps = {
  selectedRps: LoadTestRps;
  selectedRpsIndex: number;
  selectedWorkload?: WorkloadProfile;
  running: boolean;
  hasResult: boolean;
  isStale?: boolean;
  hasNodes?: boolean;
  summaryVisible?: boolean;
  onSelectRpsIndex: (index: number) => void;
  onSelectWorkload?: (workload: WorkloadProfile) => void;
  onRun: () => void;
  onStop: () => void;
  onReset: () => void;
  onToggleSummary?: () => void;
};

export function LoadTestPanel({
  selectedRps,
  selectedRpsIndex,
  selectedWorkload = "MIXED",
  running,
  hasResult,
  isStale = false,
  hasNodes = true,
  summaryVisible = false,
  onSelectRpsIndex,
  onSelectWorkload,
  onRun,
  onStop,
  onReset,
  onToggleSummary,
}: LoadTestPanelProps) {
  const [expanded, setExpanded] = useState(false);
  const currentWorkloadLabel =
    WORKLOAD_PROFILES.find((p) => p.value === selectedWorkload)?.shortLabel ??
    "Mixed";

  return (
    <div className="relative flex flex-col items-center gap-2">
      {/* Upward popover when configuring workload & RPS */}
      {expanded ? (
        <div className="w-[min(21rem,calc(100vw-2rem))] rounded-[14px] border border-border/80 bg-card p-3.5 shadow-[var(--surface-ring)] animate-in fade-in slide-in-from-bottom-1 duration-150 motion-reduce:animate-none">
          {onSelectWorkload ? (
            <div className="mb-3 space-y-1.5">
              <span className="block text-[11.5px] font-medium text-muted-foreground">
                Workload profile
              </span>
              <div className="grid grid-cols-3 gap-1 rounded-[9px] bg-muted p-1">
                {WORKLOAD_PROFILES.map((profile) => {
                  const active = selectedWorkload === profile.value;
                  return (
                    <button
                      key={profile.value}
                      type="button"
                      disabled={running}
                      onClick={() => onSelectWorkload(profile.value)}
                      title={profile.description}
                      className={cn(
                        "cursor-pointer rounded-[6px] px-1.5 py-1 text-center text-[11.5px] font-medium transition-colors",
                        active
                          ? "bg-background text-foreground shadow-[var(--surface-ring)]"
                          : "text-muted-foreground hover:text-foreground",
                        running && "cursor-not-allowed opacity-50",
                      )}
                    >
                      {profile.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-medium text-muted-foreground">
                Target traffic
              </span>
              <span className="font-semibold text-foreground tabular-nums">
                {LOAD_TEST_RPS_LABELS[selectedRps]} RPS
              </span>
            </div>
            <Slider
              value={[selectedRpsIndex]}
              min={0}
              max={LOAD_TEST_RPS_LEVELS.length - 1}
              step={1}
              disabled={running || !hasNodes}
              onValueChange={(value) => onSelectRpsIndex(value[0] ?? 0)}
              aria-label="Simulated requests per second"
            />
            <div className="flex justify-between text-[10.5px] text-muted-foreground tabular-nums">
              {LOAD_TEST_RPS_LEVELS.map((rps) => (
                <span key={rps}>{LOAD_TEST_RPS_LABELS[rps]}</span>
              ))}
            </div>
          </div>

          {isStale && !running ? (
            <p className="mt-2.5 text-[11.5px] text-amber-600 dark:text-amber-400">
              Traffic changed — re-run to refresh.
            </p>
          ) : null}

          {!hasNodes ? (
            <p className="mt-2.5 text-[11.5px] text-muted-foreground">
              Add components to run a load test.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Sleek floating bottom dock pill */}
      <div className="flex items-center gap-1 rounded-[12px] border border-border/80 bg-card p-1 shadow-[var(--surface-ring)]">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="inline-flex h-8 cursor-pointer items-center gap-2 rounded-[8px] px-2.5 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <Gauge className="size-3.5 text-muted-foreground" />
          <span className="hidden sm:inline">Load test</span>
          <span className="text-[12px] text-muted-foreground">
            {currentWorkloadLabel}
          </span>
          <span className="rounded-md bg-muted px-1.5 py-0.5 text-[11.5px] font-semibold text-foreground tabular-nums">
            {LOAD_TEST_RPS_LABELS[selectedRps]} RPS
          </span>
          <ChevronUp
            className={cn(
              "size-3.5 text-muted-foreground transition-transform duration-150 ease-out",
              expanded && "rotate-180",
            )}
          />
        </button>

        <span aria-hidden="true" className="mx-0.5 h-4 w-px bg-border/70" />

        {running ? (
          <button
            type="button"
            onClick={onStop}
            className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-foreground px-3 text-[12.5px] font-medium text-background transition-opacity hover:opacity-90"
          >
            <Square className="size-3 fill-current" />
            Stop
          </button>
        ) : (
          <button
            type="button"
            onClick={onRun}
            disabled={!hasNodes}
            className="button-press-motion inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] bg-foreground px-3 text-[12.5px] font-medium text-background transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
          >
            <Play className="size-3 fill-current" />
            {hasResult ? (isStale ? "Re-run" : "Run again") : "Run test"}
          </button>
        )}

        {hasResult && !running ? (
          <>
            <button
              type="button"
              onClick={onReset}
              aria-label="Reset load test"
              title="Reset load test"
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <RotateCcw className="size-3.5" />
            </button>
            {onToggleSummary ? (
              <button
                type="button"
                onClick={onToggleSummary}
                aria-pressed={summaryVisible}
                className="btn-tactile-outline inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium"
              >
                <Activity className="size-3.5 text-primary" />
                <span className="hidden sm:inline">Summary</span>
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    </div>
  );
}
