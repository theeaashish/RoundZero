"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Gauge,
  MessageSquareText,
  Pause,
  Play,
} from "lucide-react";
import Link from "next/link";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import {
  Check,
  Count,
  States,
  useReducedMotion,
} from "@/components/stageshow-kit";
import { cn } from "@/lib/utils";
import { DitherAvatar } from "./dither-avatar";
import "./scorecard-section.css";

interface RubricMoment {
  id: 0 | 1 | 2;
  shortLabel: string;
  stageLabel: string;
  timestamp: string;
  duration: string;
  score: number;
  heading: string;
  quote: string;
  worked: string;
  nextMove: string;
  wpm: string;
  fillers: string;
  pause: string;
  starKey: "S" | "T" | "A" | "R";
  bars: readonly { id: string; h: number }[];
}

function makeBars(prefix: string, heights: readonly number[]) {
  return heights.map((h, i) => ({ id: `${prefix}-${i}`, h }));
}

// Deterministic 32-bar waveform amplitudes per moment (natural cadence with quiet edge pauses).
const MOMENTS: readonly RubricMoment[] = [
  {
    id: 0,
    shortLabel: "Situation",
    stageLabel: "Situation & Task",
    timestamp: "12:01",
    duration: "0:24",
    score: 88,
    heading: "Problem framing",
    quote:
      "Dashboard p95 sat at 4.2s before launch, so I traced an N+1 query inside the reporting endpoint.",
    worked:
      "Opened immediately with the failing metric (4.2s p95) and isolated the root cause before proposing a fix.",
    nextMove:
      "State the affected user count or deadline up front to sharpen the stakes.",
    wpm: "136 WPM",
    fillers: "0 fillers",
    pause: "0.4s lead-in",
    starKey: "S",
    bars: makeBars(
      "s",
      [
        8, 12, 20, 28, 36, 26, 16, 12, 24, 38, 42, 34, 22, 14, 18, 30, 44, 36,
        28, 18, 12, 22, 34, 40, 32, 22, 14, 20, 28, 22, 14, 9,
      ],
    ),
  },
  {
    id: 1,
    shortLabel: "Action",
    stageLabel: "Action",
    timestamp: "12:03",
    duration: "0:32",
    score: 92,
    heading: "Technical depth",
    quote:
      "I added Redis with a 30s TTL and keyed writes to delete stale entries immediately on mutation.",
    worked:
      "Chose targeted invalidation over a broad rewrite and tied the design directly to write traffic.",
    nextMove:
      "Call out cache-stampede risk before explaining single-flight locking.",
    wpm: "128 WPM",
    fillers: "0 fillers",
    pause: "0.9s before trade-off",
    starKey: "A",
    bars: makeBars(
      "a",
      [
        7, 13, 22, 34, 44, 36, 24, 14, 10, 24, 38, 46, 38, 28, 18, 12, 26, 40,
        44, 32, 20, 14, 24, 36, 42, 30, 20, 14, 18, 24, 16, 10,
      ],
    ),
  },
  {
    id: 2,
    shortLabel: "Result",
    stageLabel: "Result",
    timestamp: "12:04",
    duration: "0:19",
    score: 90,
    heading: "Quantified outcome",
    quote:
      "Latency dropped to 120ms at peak load and the stale window shrank from 30s down to one request.",
    worked:
      "Closed with concrete before/after figures tied directly back to launch readiness.",
    nextMove:
      "Mention whether the fix held during week one and which alert guards regressions.",
    wpm: "132 WPM",
    fillers: "1 filler",
    pause: "0.6s closing beat",
    starKey: "R",
    bars: makeBars(
      "r",
      [
        9, 16, 28, 38, 42, 30, 20, 12, 16, 28, 40, 44, 36, 24, 16, 12, 24, 36,
        38, 28, 18, 14, 22, 32, 36, 26, 18, 14, 16, 12, 9, 7,
      ],
    ),
  },
] as const;

const STAR_OVERVIEW = [
  { key: "S", label: "Situation", score: 88, width: 0.88, momentId: 0 },
  { key: "T", label: "Task", score: 86, width: 0.86, momentId: 0 },
  { key: "A", label: "Action", score: 92, width: 0.92, momentId: 1 },
  { key: "R", label: "Result", score: 90, width: 0.9, momentId: 2 },
] as const;

const AUTO_ADVANCE_MS = 4200;

export function ScorecardSection() {
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [inView, setInView] = useState(false);
  const [activeIndex, setActiveIndex] = useState<0 | 1 | 2>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  const active = MOMENTS[activeIndex] ?? MOMENTS[1];
  const playingNow = isPlaying && !userPaused && inView && !reducedMotion;

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.3 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playingNow) return;
    const timer = window.setTimeout(() => {
      setActiveIndex(((activeIndex + 1) % MOMENTS.length) as 0 | 1 | 2);
    }, AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [playingNow, activeIndex]);

  const selectMoment = (index: 0 | 1 | 2) => {
    setActiveIndex(index);
  };

  const handleTogglePlay = () => {
    if (isPlaying && !userPaused) {
      setUserPaused(true);
      setIsPlaying(false);
    } else {
      setUserPaused(false);
      setIsPlaying(true);
    }
  };

  const handleKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    index: 0 | 1 | 2,
  ) => {
    let next: 0 | 1 | 2;
    if (event.key === "ArrowRight") {
      next = ((index + 1) % MOMENTS.length) as 0 | 1 | 2;
    } else if (event.key === "ArrowLeft") {
      next = ((index + MOMENTS.length - 1) % MOMENTS.length) as 0 | 1 | 2;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = 2;
    } else {
      return;
    }
    event.preventDefault();
    selectMoment(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="scorecard"
      aria-labelledby="scorecard-heading"
      className="sc-section bg-white py-18 sm:py-24 dark:bg-[#0a0a0a]"
    >
      <div className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="scorecard-heading"
            className="text-balance font-medium tracking-[-0.03em] leading-[1.12] text-[clamp(1.625rem,1.1rem+1.8vw,2.375rem)] text-neutral-900 dark:text-neutral-50"
          >
            Every score traces back to what you said.
          </h2>
          <p className="mx-auto mt-3.5 max-w-[54ch] text-pretty text-[15px] leading-[1.58] text-neutral-500 sm:text-[16px] dark:text-neutral-400">
            Select any moment on the audio timeline to inspect your transcript,
            pacing metrics, and exact next move.
          </p>
        </div>

        {/* Concentric studio frame (22px - 8px = 14px well; 14px - 6px = 8px tabs) */}
        <div className="sc-kit-scope mt-10 rounded-[22px] border border-black/[0.07] bg-white p-2 sm:mt-12 dark:border-white/[0.08] dark:bg-[#141414]">
          {/* Session header bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 pt-3 pb-3.5 sm:px-5">
            <div className="flex min-w-0 items-center gap-3">
              <DitherAvatar
                seed="maya@roundzero.dev"
                size={32}
                className="shrink-0"
              />
              <div className="min-w-0">
                <p className="truncate text-[14px] font-medium leading-[1.25] text-neutral-900 dark:text-neutral-100">
                  Senior Backend Loop · Answer replay
                </p>
                <p className="truncate text-[12.5px] leading-[1.35] text-neutral-500 dark:text-neutral-400">
                  “Tell me about a time you fixed a slow system under deadline.”
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                  Moment score
                </span>
                <span className="text-[20px] font-medium tracking-[-0.025em] leading-none tabular-nums text-neutral-950 dark:text-white">
                  <Count
                    value={active.score}
                    format={(n) => `${Math.round(n)}`}
                    duration={420}
                  />
                  <span className="ms-1 text-[12px] font-normal text-neutral-500 dark:text-neutral-400">
                    / 100
                  </span>
                </span>
              </div>

              {!reducedMotion ? (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={
                    playingNow ? "Pause moment replay" : "Play moment replay"
                  }
                  aria-pressed={!playingNow}
                  className="btn-tactile-outline button-press-motion inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-200"
                >
                  {playingNow ? (
                    <Pause
                      className="size-3.5 fill-current"
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      className="size-3.5 translate-x-[0.5px] fill-current"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {/* Interactive audio waveform timeline (matte inner well) */}
          <div
            role="tablist"
            aria-label="Interview answer moments"
            className="grid grid-cols-1 gap-1.5 rounded-[14px] bg-[#f5f5f4] p-1.5 sm:grid-cols-3 dark:bg-[#1a1a1a]"
          >
            {MOMENTS.map((moment, idx) => {
              const isSelected = idx === activeIndex;
              const isPast = idx < activeIndex;

              return (
                <button
                  key={moment.id}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  id={`${baseId}-tab-${moment.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={panelId}
                  tabIndex={isSelected ? 0 : -1}
                  onClick={() => selectMoment(moment.id)}
                  onKeyDown={(e) => handleKeyDown(e, moment.id)}
                  className={cn(
                    "sc-seg-btn relative flex min-w-0 cursor-pointer flex-col gap-3 overflow-hidden rounded-[8px] border px-3.5 pt-3 pb-3 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500",
                    isSelected
                      ? "border-black/[0.08] bg-white shadow-[0_1px_2px_rgb(0_0_0/0.04)] dark:border-white/[0.11] dark:bg-[#232323]"
                      : "border-transparent bg-transparent hover:bg-black/[0.025] dark:hover:bg-white/[0.035]",
                  )}
                >
                  {/* Top row: moment label + timestamp + score */}
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className={cn(
                        "truncate text-[12.5px] font-medium leading-none",
                        isSelected
                          ? "text-neutral-950 dark:text-white"
                          : "text-neutral-600 dark:text-neutral-400",
                      )}
                    >
                      {moment.shortLabel}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 text-[11.5px] font-medium leading-none tabular-nums",
                        isSelected
                          ? "text-accent-600 dark:text-accent-400"
                          : "text-neutral-600 dark:text-neutral-400",
                      )}
                    >
                      {moment.timestamp} · {moment.score}
                    </span>
                  </div>

                  {/* Waveform bars reflecting spoken cadence */}
                  <div
                    aria-hidden="true"
                    className="flex h-12 w-full items-center justify-between gap-[3px]"
                  >
                    {moment.bars.map((bar, barIdx) => (
                      <span
                        key={bar.id}
                        data-state={
                          isSelected ? "active" : isPast ? "past" : "idle"
                        }
                        data-playing={
                          isSelected && playingNow ? "true" : undefined
                        }
                        className="sc-bar w-[3.5px] shrink-0 rounded-full bg-black/[0.14] dark:bg-white/[0.16]"
                        style={{
                          height: `${bar.h}px`,
                          animationDelay: `${barIdx * 36}ms`,
                        }}
                      />
                    ))}
                  </div>

                  {/* Calm bottom progress hairline when actively replaying */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-transparent"
                  >
                    {isSelected && playingNow && (
                      <span
                        key={activeIndex}
                        className="sc-progress-fill block h-full w-full bg-accent-600 dark:bg-accent-400"
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detail breakdown panel (shared horizontal gutters, space-first grouping) */}
          <div
            id={panelId}
            role="tabpanel"
            aria-labelledby={`${baseId}-tab-${active.id}`}
            className="grid grid-cols-1 gap-6 px-4 pt-6 pb-5 sm:px-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10"
          >
            {/* Leading column: spoken transcript + speech telemetry */}
            <div
              key={`quote-${active.id}`}
              className="sc-panel-enter flex min-w-0 flex-col justify-between gap-6"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                  <span className="text-neutral-900 dark:text-neutral-100">
                    {active.stageLabel}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {active.timestamp} ({active.duration})
                  </span>
                </div>

                <blockquote className="mt-3 max-w-[46ch] text-pretty text-[20px] font-medium tracking-[-0.02em] leading-[1.42] text-neutral-900 sm:text-[23px] dark:text-neutral-50">
                  “{active.quote}”
                </blockquote>
              </div>

              {/* Clean borderless speech metric pills */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f4] px-3 py-1.5 text-[12px] font-medium tabular-nums text-neutral-700 dark:bg-[#1f1f1f] dark:text-neutral-200">
                  <Gauge
                    className="size-3.5 shrink-0 text-neutral-500 dark:text-neutral-400"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>{active.wpm}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f4] px-3 py-1.5 text-[12px] font-medium tabular-nums text-neutral-700 dark:bg-[#1f1f1f] dark:text-neutral-200">
                  <MessageSquareText
                    className="size-3.5 shrink-0 text-neutral-500 dark:text-neutral-400"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>{active.fillers}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f4] px-3 py-1.5 text-[12px] font-medium tabular-nums text-neutral-700 dark:bg-[#1f1f1f] dark:text-neutral-200">
                  <Clock
                    className="size-3.5 shrink-0 text-neutral-500 dark:text-neutral-400"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  <span>{active.pause}</span>
                </span>
              </div>
            </div>

            {/* Trailing column: structured rubric note + STAR overview */}
            <div className="flex min-w-0 flex-col justify-between gap-5 rounded-[14px] bg-[#f5f5f4] p-5 dark:bg-[#1a1a1a]">
              <div key={`rubric-${active.id}`} className="sc-panel-enter">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex min-w-0 items-center gap-2 text-[14px] font-semibold text-neutral-900 dark:text-neutral-100">
                    <Check on size={15} />
                    <span className="truncate">{active.heading}</span>
                  </span>
                  <span className="shrink-0 rounded-full bg-accent-50 px-2.5 py-0.5 text-[11.5px] font-semibold tabular-nums text-accent-700 dark:bg-accent-950/70 dark:text-accent-300">
                    <States
                      value={String(active.id) as "0" | "1" | "2"}
                      align="end"
                      states={{
                        "0": "88 / 100",
                        "1": "92 / 100",
                        "2": "90 / 100",
                      }}
                    />
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 size-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                      strokeWidth={1.85}
                      aria-hidden="true"
                    />
                    <p className="min-w-0 text-[13.5px] leading-[1.52] text-neutral-700 dark:text-neutral-300">
                      <span className="font-medium text-neutral-900 dark:text-neutral-100">
                        Worked:{" "}
                      </span>
                      {active.worked}
                    </p>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <ArrowUpRight
                      className="mt-0.5 size-4 shrink-0 text-accent-600 dark:text-accent-400"
                      strokeWidth={1.9}
                      aria-hidden="true"
                    />
                    <p className="min-w-0 text-[13.5px] leading-[1.52] text-neutral-700 dark:text-neutral-300">
                      <span className="font-medium text-neutral-900 dark:text-neutral-100">
                        Next move:{" "}
                      </span>
                      {active.nextMove}
                    </p>
                  </div>
                </div>
              </div>

              {/* Compact STAR overview synced to active moment */}
              <div className="space-y-2.5 pt-2">
                <div className="grid grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-4">
                  {STAR_OVERVIEW.map((item) => {
                    const isCurrent = item.momentId === activeIndex;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => selectMoment(item.momentId)}
                        className="group flex min-w-0 cursor-pointer flex-col gap-1.5 text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500"
                      >
                        <div className="flex items-center justify-between gap-1 text-[11px] font-medium">
                          <span
                            className={cn(
                              "truncate transition-colors duration-150",
                              isCurrent
                                ? "text-neutral-950 dark:text-white"
                                : "text-neutral-500 dark:text-neutral-400",
                            )}
                          >
                            {item.label}
                          </span>
                          <span
                            className={cn(
                              "shrink-0 tabular-nums transition-colors duration-150",
                              isCurrent
                                ? "text-accent-600 dark:text-accent-400"
                                : "text-neutral-600 dark:text-neutral-400",
                            )}
                          >
                            {item.score}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.065] dark:bg-white/[0.09]">
                          <div
                            className={cn(
                              "sc-star-track h-full w-full rounded-full",
                              isCurrent
                                ? "bg-accent-600 dark:bg-accent-400"
                                : "bg-neutral-400/55 dark:bg-neutral-500/60",
                            )}
                            style={{ transform: `scaleX(${item.width})` }}
                          />
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                    Exportable as a timestamped PDF report
                  </span>
                  <Link
                    href="/dashboard/interview/create"
                    className="inline-flex shrink-0 items-center gap-1 text-[12px] font-medium text-accent-600 transition-colors hover:text-accent-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-accent-400 dark:hover:text-accent-300"
                  >
                    <span>Try a loop</span>
                    <ArrowUpRight className="size-3.5" strokeWidth={2} />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
