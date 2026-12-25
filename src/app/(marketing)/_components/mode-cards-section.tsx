"use client";

import {
  Check as CheckIcon,
  Database,
  Download,
  Globe,
  Layers,
  Mic,
  Pause,
  Play,
  Plus,
  Server,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import {
  type Act,
  Bar,
  Check,
  Collapse,
  Connector,
  Count,
  type Rect,
  States,
  Stream,
  useReducedMotion,
} from "@/components/stageshow-kit";
import { cn } from "@/lib/utils";
import { DitherAvatar } from "./dither-avatar";
import { PictureStage, usePictureWidth } from "./picture-stage";
import "./mode-cards-section.css";

/* ──────────────────────────────────────────────────────────────────────────
 * Shared small helpers
 * ────────────────────────────────────────────────────────────────────────── */

function StatusChip({
  label,
  tone,
}: {
  label: string;
  tone: "blue" | "emerald" | "amber" | "neutral";
}) {
  const toneClass =
    tone === "emerald"
      ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
      : tone === "amber"
        ? "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
        : tone === "blue"
          ? "bg-accent-50 text-accent-700 dark:bg-accent-950/60 dark:text-accent-300"
          : "bg-black/[0.045] text-neutral-600 dark:bg-white/[0.08] dark:text-neutral-300";

  const dotClass =
    tone === "emerald"
      ? "bg-emerald-500"
      : tone === "amber"
        ? "bg-amber-500"
        : tone === "blue"
          ? "bg-accent-600 dark:bg-accent-400"
          : "bg-neutral-400";

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[10.5px] font-medium whitespace-nowrap leading-[1.3]",
        toneClass,
      )}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", dotClass)} />
      <span>{label}</span>
    </span>
  );
}

function PlayToggle({
  playing,
  onToggle,
  label,
}: {
  playing: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? `Pause ${label} preview` : `Play ${label} preview`}
      aria-pressed={!playing}
      className="btn-tactile-outline button-press-motion inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-[8px] text-neutral-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-300"
    >
      {playing ? (
        <Pause className="size-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Play
          className="size-3.5 translate-x-[0.5px] fill-current"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Film 1 — Full-width flagship Voice Loop (no cursor: system & speech story)
 * ────────────────────────────────────────────────────────────────────────── */

type VoicePhase = "asking" | "speaking" | "barge-in" | "scored";

interface VoiceState {
  phase: VoicePhase;
  words: number;
  bargeShown: boolean;
  score: number;
  elapsed: number;
  check1: boolean;
  check2: boolean;
  check3: boolean;
}

const VOICE_REPLY =
  "I added a 30s TTL in Redis and deleted the keyed entry on every write, capping stale reads to a single request.";
const VOICE_WORD_COUNT = VOICE_REPLY.split(" ").length;

const VOICE_INITIAL: VoiceState = {
  phase: "asking",
  words: 0,
  bargeShown: false,
  score: 82,
  elapsed: 18,
  check1: false,
  check2: false,
  check3: false,
};

const VOICE_POSTER: VoiceState = {
  phase: "scored",
  words: VOICE_WORD_COUNT,
  bargeShown: true,
  score: 91,
  elapsed: 27,
  check1: true,
  check2: true,
  check3: true,
};

async function voiceLoopScript(a: Act<VoiceState>) {
  a.mark("asking");
  await a.wait(900);

  a.mark("speaking");
  await a.set({ phase: "speaking" });

  // Stream the candidate's spoken answer word-by-word like a live transcript
  const firstBatch = 10;
  for (let i = 1; i <= firstBatch; i++) {
    await a.set({ words: i, elapsed: 18 + Math.floor(i / 3) });
    await a.wait(115);
  }
  await a.set({ check1: true, score: 85 });

  // Natural barge-in moment: candidate interrupts follow-up cleanly in < 10 ms
  a.mark("barge-in");
  await a.set({ phase: "barge-in", bargeShown: true });
  await a.wait(420);

  for (let i = firstBatch + 1; i <= VOICE_WORD_COUNT; i++) {
    await a.set({
      words: i,
      elapsed: 21 + Math.floor((i - firstBatch) / 2),
      check2: i >= 15,
    });
    await a.wait(105);
  }

  // Payoff: live rubric finishes checking off and STAR score rolls smoothly
  a.mark("scored");
  await a.set({ phase: "scored", check2: true, check3: true, score: 91 });
  await a.wait(2400);

  // Clean invisible-feeling in-place reset for next loop
  await a.snap(VOICE_INITIAL);
  await a.wait(450);
}

const VOICE_BARS = [9, 16, 12, 24, 18, 28, 14, 22, 17, 26, 13, 20, 10];

function VoiceLoopFilm({
  theme,
  playing,
}: {
  theme: "light" | "dark";
  playing: boolean;
}) {
  const [hostRef, width] = usePictureWidth();
  const isCompact = width > 0 && width < 640;
  const stageHeight = isCompact ? 328 : 316;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="mc-film-well w-full"
      style={{ minHeight: stageHeight }}
    >
      <PictureStage<VoiceState>
        className="rz-tailwind mc-stage"
        width={width}
        height={stageHeight}
        compact={{ below: 640, width: 358, height: 328 }}
        theme={theme}
        initial={VOICE_INITIAL}
        poster={VOICE_POSTER}
        play="loop"
        paused={!playing}
        script={voiceLoopScript}
      >
        {(s, _rect, layout) => {
          const compact = layout === "compact";
          const waveActive = s.phase === "speaking" || s.phase === "barge-in";

          return (
            <div className="relative h-full w-full overflow-hidden select-none">
              {/* Main cropped RoundZero live interview session window */}
              <div
                className={cn(
                  "mc-panel absolute top-6 rounded-t-[14px] border-b-0",
                  compact
                    ? "inset-x-4 bottom-0"
                    : "left-8 right-[276px] bottom-0",
                )}
              >
                {/* Session top chrome */}
                <div className="flex items-center justify-between gap-3 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.07]">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <DitherAvatar seed="maya@roundzero.dev" size={22} />
                    <div className="min-w-0">
                      <div className="truncate text-[12.5px] font-medium leading-[1.2] text-neutral-900 dark:text-neutral-100">
                        Senior Backend Loop
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span className="hidden text-[11px] font-medium tabular-nums text-neutral-400 sm:inline dark:text-neutral-500">
                      00:{String(s.elapsed).padStart(2, "0")}
                    </span>
                    <States
                      value={s.phase}
                      align="end"
                      states={{
                        asking: (
                          <StatusChip label="Interviewer" tone="neutral" />
                        ),
                        speaking: <StatusChip label="Listening" tone="blue" />,
                        "barge-in": (
                          <StatusChip label="Barge-in · <10 ms" tone="amber" />
                        ),
                        scored: (
                          <StatusChip label="Turn scored" tone="emerald" />
                        ),
                      }}
                    />
                  </div>
                </div>

                {/* Session body */}
                <div className="flex flex-col gap-3.5 px-4 pt-4 pb-6 sm:px-5">
                  {/* Interviewer prompt */}
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                      Interviewer
                    </span>
                    <p className="text-[13.5px] font-medium leading-[1.42] tracking-[-0.012em] text-neutral-900 sm:text-[14.5px] dark:text-neutral-100">
                      “How did you prevent stale reads after migrating hot
                      queries to Redis?”
                    </p>
                  </div>

                  {/* Live waveform strip */}
                  <div className="flex items-center justify-between gap-3 rounded-[10px] bg-[#f6f6f5] px-3 py-2.5 dark:bg-[#171717]">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
                          waveActive
                            ? "bg-accent-600 text-white dark:bg-accent-500"
                            : "bg-black/[0.06] text-neutral-500 dark:bg-white/[0.1] dark:text-neutral-400",
                        )}
                      >
                        <Mic className="size-3" strokeWidth={2} />
                      </span>
                      <div className="flex h-7 items-center gap-[3.5px]">
                        {VOICE_BARS.map((h, i) => (
                          <span
                            key={h}
                            data-live={waveActive || undefined}
                            data-paused={!playing || undefined}
                            className={cn(
                              "mc-wave-bar w-[2.5px] rounded-full",
                              waveActive && i >= 3 && i <= 9
                                ? "bg-accent-600 dark:bg-accent-400"
                                : "bg-black/[0.18] dark:bg-white/[0.22]",
                            )}
                            style={{
                              height: `${h}px`,
                              animationDelay: `${i * 70}ms`,
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    <span className="shrink-0 text-[10.5px] font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
                      <States
                        value={s.bargeShown ? "cut" : "duplex"}
                        align="end"
                        states={{
                          duplex: "850 ms P50",
                          cut: "3+ words · audio cut",
                        }}
                      />
                    </span>
                  </div>

                  {/* Streaming candidate transcript */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-medium text-neutral-400 dark:text-neutral-500">
                        Your response
                      </span>
                      {compact && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold tabular-nums text-accent-600 dark:text-accent-400">
                          <span>STAR</span>
                          <Count
                            value={s.score}
                            format={(n) => `${Math.round(n)}/100`}
                            duration={500}
                          />
                        </span>
                      )}
                    </div>
                    <p className="min-h-[3.1em] text-[13px] leading-[1.52] text-neutral-700 sm:text-[13.5px] dark:text-neutral-300">
                      <Stream
                        text={VOICE_REPLY}
                        count={s.words}
                        mark={(w) =>
                          s.phase === "scored" &&
                          (w.includes("30s") ||
                            w.includes("TTL") ||
                            w.includes("single"))
                        }
                      />
                    </p>
                  </div>

                  {/* Filler context row cropped cleanly by bottom edge */}
                  <div className="mc-fade-bottom mt-1 space-y-2 pt-2 border-t border-black/[0.05] dark:border-white/[0.06]">
                    <Bar w="42%" h={7} r={3.5} tone={2} />
                    <Bar w="86%" h={6} r={3} tone={1} />
                  </div>
                </div>
              </div>

              {/* Right satellite card — live STAR rubric readout */}
              {!compact && (
                <div className="mc-satellite absolute top-11 right-8 w-[224px] rounded-[13px] p-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                      Live rubric
                    </span>
                    <span className="text-[22px] font-medium tracking-[-0.03em] leading-none tabular-nums text-neutral-950 dark:text-white">
                      <Count
                        value={s.score}
                        format={(n) => `${Math.round(n)}`}
                        duration={560}
                      />
                      <span className="ms-0.5 text-[11px] font-normal text-neutral-500 dark:text-neutral-400">
                        /100
                      </span>
                    </span>
                  </div>

                  <div className="mt-3.5 space-y-2.5 border-t border-black/[0.06] pt-3.5 dark:border-white/[0.08]">
                    {[
                      { label: "Problem framed", on: s.check1 },
                      { label: "Trade-off named", on: s.check2 },
                      { label: "Result quantified", on: s.check3 },
                    ].map((row) => (
                      <div
                        key={row.label}
                        className="flex items-center justify-between gap-2 text-[12px]"
                      >
                        <span
                          className={cn(
                            "font-medium transition-colors duration-200",
                            row.on
                              ? "text-neutral-900 dark:text-neutral-100"
                              : "text-neutral-400 dark:text-neutral-500",
                          )}
                        >
                          {row.label}
                        </span>
                        <Check pending={!row.on} on={row.on} size={14} />
                      </div>
                    ))}
                  </div>

                  <Collapse open={s.bargeShown} reveal="drop" from="above">
                    <div className="mt-3.5 flex items-center justify-between rounded-[8px] bg-accent-50/80 px-2.5 py-2 text-[10.5px] font-medium text-accent-700 dark:bg-accent-950/60 dark:text-accent-300">
                      <span className="inline-flex items-center gap-1.5">
                        <Mic className="size-3" strokeWidth={2} />
                        <span>Barge-in handled</span>
                      </span>
                      <span className="tabular-nums">8 ms</span>
                    </div>
                  </Collapse>

                  <div className="mt-3.5 flex items-center justify-between border-t border-black/[0.06] pt-2.5 text-[10.5px] font-medium tabular-nums text-neutral-500 dark:border-white/[0.08] dark:text-neutral-400">
                    <span>136 WPM</span>
                    <span>0 fillers</span>
                  </div>
                </div>
              )}
            </div>
          );
        }}
      </PictureStage>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Film 2 — System Design Arena (cursor adds Redis Cache & latency drops)
 * ────────────────────────────────────────────────────────────────────────── */

interface DesignState {
  cached: boolean;
  connected: boolean;
  latency: number;
  healthy: boolean;
}

const DESIGN_INITIAL: DesignState = {
  cached: false,
  connected: false,
  latency: 148,
  healthy: false,
};

const DESIGN_POSTER: DesignState = {
  cached: true,
  connected: true,
  latency: 2.1,
  healthy: true,
};

async function designFilmScript(a: Act<DesignState>) {
  a.mark("bottleneck");
  await a.wait(850);

  a.mark("add-cache");
  await a.click({ at: "sd-add-btn", x: 0.72, y: 0.55 });
  await a.set({ cached: true });
  await a.wait(320);

  a.mark("connect");
  await a.set({ connected: true });
  await a.wait(650);

  a.mark("resolved");
  await a.set({ latency: 2.1, healthy: true });
  await a.move(
    a.layout === "compact" ? { x: 280, y: 230 } : { x: 340, y: 235 },
  );
  await a.wait(2400);

  // Calm exit around anchor and reset for next loop
  await a.set({ healthy: false, connected: false });
  await a.wait(320);
  await a.snap(DESIGN_INITIAL);
  await a.wait(500);
}

const rightMid = (r: Rect) => ({ x: r.x + r.width, y: r.y + r.height / 2 });
const leftMid = (r: Rect) => ({ x: r.x, y: r.y + r.height / 2 });

function SystemDesignFilm({
  theme,
  playing,
}: {
  theme: "light" | "dark";
  playing: boolean;
}) {
  const [hostRef, width] = usePictureWidth();
  const stageHeight = 292;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="mc-film-well mc-canvas-dots w-full"
      style={{ minHeight: stageHeight }}
    >
      <PictureStage<DesignState>
        className="rz-tailwind mc-stage"
        width={width}
        height={stageHeight}
        compact={{ below: 420, width: 358, height: 292 }}
        theme={theme}
        initial={DESIGN_INITIAL}
        poster={DESIGN_POSTER}
        cursor={{
          at: {
            wide: { x: 260, y: 220 },
            compact: { x: 210, y: 220 },
          },
          style: "arrow",
        }}
        play="loop"
        paused={!playing}
        script={designFilmScript}
      >
        {(s, rect, layout) => {
          const compact = layout === "compact";
          const gw = rect("sd-gw");
          const cache = rect("sd-cache");
          const db = rect("sd-db");

          return (
            <div className="relative h-full w-full overflow-hidden select-none">
              {/* Top canvas telemetry pill */}
              <div className="absolute top-4 left-4 right-4 z-10 flex items-center justify-between gap-2">
                <div className="mc-panel inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium text-neutral-700 dark:text-neutral-200">
                  <Globe
                    className="size-3.5 text-neutral-400"
                    strokeWidth={1.8}
                  />
                  <span>120k req/s</span>
                </div>

                <div
                  className={cn(
                    "mc-panel inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium tabular-nums transition-colors duration-300",
                    s.healthy
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-amber-700 dark:text-amber-300",
                  )}
                >
                  <span
                    className={cn(
                      "size-1.5 rounded-full transition-colors duration-300",
                      s.healthy ? "bg-emerald-500" : "bg-amber-500",
                    )}
                  />
                  <span>
                    p95{" "}
                    <Count
                      value={s.latency}
                      format={(n) =>
                        n >= 10 ? `${Math.round(n)} ms` : `${n.toFixed(1)} ms`
                      }
                      duration={620}
                    />
                  </span>
                </div>
              </div>

              {/* Architecture DAG nodes */}
              <div
                className={cn(
                  "relative z-10 flex h-full items-center justify-between pb-8",
                  compact ? "gap-2 px-3" : "gap-5 px-7",
                )}
              >
                {/* API Gateway node */}
                <div
                  data-target="sd-gw"
                  className={cn(
                    "mc-panel flex shrink-0 flex-col gap-1 rounded-[11px] px-3 py-2.5",
                    compact ? "w-[84px]" : "w-[112px]",
                  )}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-900 dark:text-neutral-100">
                    <Server
                      className="size-3.5 shrink-0 text-neutral-500"
                      strokeWidth={1.8}
                    />
                    <span className="truncate">Gateway</span>
                  </div>
                  <span className="text-[10px] tabular-nums text-neutral-400 dark:text-neutral-500">
                    Edge router
                  </span>
                </div>

                {/* Redis Cache node slot (drops in cleanly when clicked) */}
                <div
                  data-target="sd-cache"
                  data-on={s.cached || undefined}
                  className={cn(
                    "mc-cache-node mc-panel flex shrink-0 flex-col gap-1 rounded-[11px] px-3 py-2.5",
                    compact ? "w-[88px]" : "w-[116px]",
                    s.healthy && "ring-1 ring-accent-500/35",
                  )}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-accent-700 dark:text-accent-300">
                    <Layers className="size-3.5 shrink-0" strokeWidth={2} />
                    <span className="truncate">Redis</span>
                  </div>
                  <span className="text-[10px] tabular-nums text-emerald-700 dark:text-emerald-300">
                    {s.healthy ? "94% hit rate" : "Warming…"}
                  </span>
                </div>

                {/* Primary DB node */}
                <div
                  data-target="sd-db"
                  className={cn(
                    "mc-panel flex shrink-0 flex-col gap-1 rounded-[11px] px-3 py-2.5",
                    compact ? "w-[84px]" : "w-[112px]",
                  )}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-900 dark:text-neutral-100">
                    <Database
                      className={cn(
                        "size-3.5 shrink-0 transition-colors duration-300",
                        s.healthy
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-amber-600 dark:text-amber-400",
                      )}
                      strokeWidth={1.8}
                    />
                    <span className="truncate">Primary DB</span>
                  </div>
                  <span
                    className={cn(
                      "text-[10px] tabular-nums transition-colors duration-300",
                      s.healthy
                        ? "text-neutral-400 dark:text-neutral-500"
                        : "text-amber-600 dark:text-amber-400",
                    )}
                  >
                    {s.healthy ? "6% load" : "Hot spot"}
                  </span>
                </div>
              </div>

              {/* Amber bypass path shown before cache insertion */}
              {!s.cached && gw && db && gw.width > 0 && db.width > 0 && (
                <svg
                  className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
                  aria-hidden="true"
                >
                  <path
                    d={`M ${gw.x + gw.width} ${gw.y + gw.height / 2} C ${gw.x + gw.width + 45} ${gw.y + gw.height / 2 - 42}, ${db.x - 45} ${db.y + db.height / 2 - 42}, ${db.x} ${db.y + db.height / 2}`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    data-paused={!playing || undefined}
                    className="mc-bypass-line"
                  />
                </svg>
              )}

              {/* Stageshow Connectors drawing cleanly through Redis */}
              {gw && cache && gw.width > 0 && cache.width > 0 && (
                <Connector
                  from={rightMid(gw)}
                  to={leftMid(cache)}
                  route="straight"
                  show={s.connected}
                />
              )}
              {cache && db && cache.width > 0 && db.width > 0 && (
                <Connector
                  from={rightMid(cache)}
                  to={leftMid(db)}
                  route="straight"
                  show={s.connected}
                />
              )}

              {/* Moving traffic dot traveling cleanly between node cards */}
              {s.healthy &&
                playing &&
                gw &&
                db &&
                gw.width > 0 &&
                db.width > 0 && (
                  <svg
                    className="pointer-events-none absolute inset-0 z-[5] h-full w-full overflow-visible"
                    aria-hidden="true"
                  >
                    <circle
                      r="3"
                      fill="#155dfc"
                      data-paused={!playing || undefined}
                      className="mc-packet-dot"
                      style={{
                        offsetPath: `path("M ${gw.x + gw.width} ${gw.y + gw.height / 2} L ${db.x} ${db.y + db.height / 2}")`,
                      }}
                    />
                  </svg>
                )}

              {/* Bottom floating toolbar */}
              <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1.5">
                <button
                  type="button"
                  data-target="sd-add-btn"
                  data-cursor="hand"
                  tabIndex={-1}
                  className={cn(
                    "mc-action-btn mc-panel inline-flex h-8 cursor-default items-center gap-1.5 rounded-full px-3 text-[11.5px] font-medium whitespace-nowrap",
                    s.cached
                      ? "text-emerald-700 dark:text-emerald-300"
                      : "text-neutral-900 dark:text-neutral-100",
                  )}
                >
                  <States
                    value={s.cached ? "added" : "add"}
                    align="center"
                    states={{
                      add: (
                        <span className="inline-flex items-center gap-1">
                          <Plus className="size-3.5 text-accent-600 dark:text-accent-400" />
                          <span>Add Redis cache</span>
                        </span>
                      ),
                      added: (
                        <span className="inline-flex items-center gap-1">
                          <CheckIcon className="size-3.5" strokeWidth={2.2} />
                          <span>Cache active</span>
                        </span>
                      ),
                    }}
                  />
                </button>
              </div>
            </div>
          );
        }}
      </PictureStage>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Film 3 — STAR Scorecard (cursor clicks Action row, opens rubric, exports)
 * ────────────────────────────────────────────────────────────────────────── */

interface ScoreState {
  expanded: boolean;
  checked: boolean;
  score: number;
  exported: boolean;
}

const SCORE_INITIAL: ScoreState = {
  expanded: false,
  checked: false,
  score: 86,
  exported: false,
};

const SCORE_POSTER: ScoreState = {
  expanded: true,
  checked: true,
  score: 91,
  exported: true,
};

async function scoreFilmScript(a: Act<ScoreState>) {
  a.mark("idle");
  await a.wait(900);

  a.mark("inspect-action");
  await a.click({ at: "sc-action", x: 0.78, y: 0.5 });
  await a.set({ expanded: true });
  await a.wait(360);
  await a.set({ checked: true, score: 91 });
  await a.wait(950);

  a.mark("export");
  await a.click({ at: "sc-export", x: 0.65, y: 0.55 });
  await a.set({ exported: true });
  await a.move(
    a.layout === "compact" ? { x: 285, y: 228 } : { x: 320, y: 230 },
  );
  await a.wait(2300);

  a.mark("reset");
  await a.set({ exported: false, expanded: false });
  await a.wait(420);
  await a.snap(SCORE_INITIAL);
  await a.wait(450);
}

function ScorecardFilm({
  theme,
  playing,
}: {
  theme: "light" | "dark";
  playing: boolean;
}) {
  const [hostRef, width] = usePictureWidth();
  const stageHeight = 292;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className="mc-film-well w-full"
      style={{ minHeight: stageHeight }}
    >
      <PictureStage<ScoreState>
        className="rz-tailwind mc-stage"
        width={width}
        height={stageHeight}
        compact={{ below: 420, width: 358, height: 292 }}
        theme={theme}
        initial={SCORE_INITIAL}
        poster={SCORE_POSTER}
        cursor={{
          at: {
            wide: { x: 250, y: 225 },
            compact: { x: 210, y: 225 },
          },
          style: "arrow",
        }}
        play="loop"
        paused={!playing}
        script={scoreFilmScript}
      >
        {(s) => (
          <div className="relative h-full w-full overflow-hidden select-none">
            <div className="mc-panel absolute top-6 right-5 bottom-0 left-5 overflow-hidden rounded-t-[14px] border-b-0">
              {/* Scorecard header */}
              <div className="flex items-center justify-between gap-2 border-b border-black/[0.06] px-4 py-3 dark:border-white/[0.07]">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-medium leading-none text-neutral-900 dark:text-neutral-100">
                    STAR Report
                  </span>
                  <span className="text-[12.5px] font-semibold leading-none tabular-nums text-accent-600 dark:text-accent-400">
                    <Count
                      value={s.score}
                      format={(n) => `${Math.round(n)}/100`}
                      duration={520}
                    />
                  </span>
                </div>

                <button
                  type="button"
                  data-target="sc-export"
                  data-cursor="hand"
                  tabIndex={-1}
                  className={cn(
                    "mc-action-btn inline-flex h-7 cursor-default items-center gap-1 rounded-[7px] border px-2.5 text-[11px] font-medium whitespace-nowrap",
                    s.exported
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900/70 dark:bg-emerald-950/60 dark:text-emerald-300"
                      : "border-black/[0.08] bg-[#fafafa] text-neutral-700 dark:border-white/[0.12] dark:bg-[#2a2a2a] dark:text-neutral-200",
                  )}
                >
                  <States
                    value={s.exported ? "saved" : "export"}
                    align="center"
                    states={{
                      export: (
                        <span className="inline-flex items-center gap-1">
                          <Download className="size-3" strokeWidth={1.9} />
                          <span>Export PDF</span>
                        </span>
                      ),
                      saved: (
                        <span className="inline-flex items-center gap-1">
                          <CheckIcon className="size-3" strokeWidth={2.3} />
                          <span>Saved PDF</span>
                        </span>
                      ),
                    }}
                  />
                </button>
              </div>

              {/* Moment rows */}
              <div className="divide-y divide-black/[0.05] dark:divide-white/[0.06]">
                {/* Row 1 */}
                <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[12px]">
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">
                    Situation · 12:01
                  </span>
                  <span className="tabular-nums text-neutral-600 dark:text-neutral-400">
                    88
                  </span>
                </div>

                {/* Row 2 — Interactive target */}
                <div>
                  <div
                    data-target="sc-action"
                    data-cursor="hand"
                    data-active={s.expanded || undefined}
                    className="mc-score-row flex items-center justify-between gap-2 px-4 py-2.5 text-[12px]"
                  >
                    <span className="flex items-center gap-2 font-medium text-neutral-900 dark:text-neutral-100">
                      <Check pending={!s.checked} on={s.checked} size={13} />
                      <span>Action · 12:03</span>
                    </span>
                    <span className="tabular-nums font-medium text-accent-600 dark:text-accent-400">
                      92
                    </span>
                  </div>

                  <Collapse open={s.expanded} reveal="clip">
                    <div className="border-t border-black/[0.04] bg-[#f8f8f7] px-4 py-2.5 dark:border-white/[0.05] dark:bg-[#191919]">
                      <p className="text-[11.5px] leading-[1.45] text-neutral-700 dark:text-neutral-300">
                        Named single-flight locking before jumping to Redis
                        invalidation.
                      </p>
                      <span className="mt-1 inline-block text-[10.5px] font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
                        136 WPM · zero filler words
                      </span>
                    </div>
                  </Collapse>
                </div>

                {/* Row 3 */}
                <div className="flex items-center justify-between gap-2 px-4 py-2.5 text-[12px]">
                  <span className="font-medium text-neutral-700 dark:text-neutral-300">
                    Result · 12:04
                  </span>
                  <span className="tabular-nums text-neutral-600 dark:text-neutral-400">
                    90
                  </span>
                </div>

                {/* Filler rows softly running off bottom crop */}
                <div className="mc-fade-bottom space-y-2.5 px-4 py-3">
                  <div className="flex items-center justify-between">
                    <Bar w="44%" h={6.5} r={3} tone={2} />
                    <Bar w={22} h={6.5} r={3} tone={1} />
                  </div>
                  <div className="flex items-center justify-between">
                    <Bar w="58%" h={6.5} r={3} tone={1} />
                    <Bar w={22} h={6.5} r={3} tone={1} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </PictureStage>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Section shell
 * ────────────────────────────────────────────────────────────────────────── */

const emptySubscribe = () => () => {};

export function ModeCardsSection() {
  const { resolvedTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [playingVoice, setPlayingVoice] = useState(true);
  const [playingDesign, setPlayingDesign] = useState(true);
  const [playingScore, setPlayingScore] = useState(true);

  const theme: "light" | "dark" =
    mounted && resolvedTheme === "dark" ? "dark" : "light";

  return (
    <section
      id="modes"
      aria-labelledby="mode-cards-heading"
      className="mc-section bg-white py-18 sm:py-24 dark:bg-[#0a0a0a]"
    >
      <div className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="mode-cards-heading"
            className="text-balance font-medium tracking-[-0.03em] leading-[1.12] text-[clamp(1.625rem,1.1rem+1.8vw,2.375rem)] text-neutral-900 dark:text-neutral-50"
          >
            Three rounds, running live.
          </h2>
          <p className="mx-auto mt-3.5 max-w-[50ch] text-pretty text-[15px] leading-[1.58] text-neutral-500 sm:text-[16px] dark:text-neutral-400">
            Speak through follow-ups with barge-in, test architectures under
            load, and inspect timestamped STAR feedback.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:mt-12 lg:grid-cols-2">
          {/* Card 1: Full-width flagship Voice Loop film */}
          <article className="mc-card flex flex-col rounded-[20px] border border-black/[0.07] bg-white p-2 lg:col-span-2 dark:border-white/[0.08] dark:bg-[#141414]">
            <VoiceLoopFilm theme={theme} playing={playingVoice} />

            <div className="flex flex-col gap-3 px-3 pt-4 pb-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
                  Full-duplex voice loop
                </h3>
                <p className="mt-1 text-[13.5px] leading-[1.48] text-neutral-500 dark:text-neutral-400">
                  Real-time questioning grounded in your resume, with
                  speech-aware barge-in that cuts audio in under 10 ms.
                </p>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {!reducedMotion ? (
                  <PlayToggle
                    playing={playingVoice}
                    onToggle={() => setPlayingVoice((p) => !p)}
                    label="voice loop"
                  />
                ) : null}
                <Link
                  href="/dashboard/interview/create"
                  className="btn-tactile-outline button-press-motion inline-flex h-8 items-center rounded-[8px] px-3.5 text-[12.5px] font-medium whitespace-nowrap"
                >
                  Start voice loop
                </Link>
              </div>
            </div>
          </article>

          {/* Card 2: System Design Arena film */}
          <article className="mc-card flex flex-col rounded-[20px] border border-black/[0.07] bg-white p-2 dark:border-white/[0.08] dark:bg-[#141414]">
            <SystemDesignFilm theme={theme} playing={playingDesign} />

            <div className="flex flex-1 flex-col justify-between gap-4 px-3 pt-4 pb-3">
              <div>
                <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
                  System design arena
                </h3>
                <p className="mt-1 text-[13.5px] leading-[1.48] text-neutral-500 dark:text-neutral-400">
                  Wire services on an interactive canvas, drop in a cache, and
                  watch deterministic load checks settle live.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!reducedMotion ? (
                  <PlayToggle
                    playing={playingDesign}
                    onToggle={() => setPlayingDesign((p) => !p)}
                    label="system design"
                  />
                ) : null}
                <Link
                  href="/dashboard/practice/design"
                  className="btn-tactile-outline button-press-motion inline-flex h-8 items-center rounded-[8px] px-3.5 text-[12.5px] font-medium whitespace-nowrap"
                >
                  Open arena
                </Link>
              </div>
            </div>
          </article>

          {/* Card 3: STAR Scorecard film */}
          <article className="mc-card flex flex-col rounded-[20px] border border-black/[0.07] bg-white p-2 dark:border-white/[0.08] dark:bg-[#141414]">
            <ScorecardFilm theme={theme} playing={playingScore} />

            <div className="flex flex-1 flex-col justify-between gap-4 px-3 pt-4 pb-3">
              <div>
                <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
                  Evidence-backed scorecard
                </h3>
                <p className="mt-1 text-[13.5px] leading-[1.48] text-neutral-500 dark:text-neutral-400">
                  Every rating links straight to the line you spoke, pacing
                  metrics, and an exportable PDF report.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {!reducedMotion ? (
                  <PlayToggle
                    playing={playingScore}
                    onToggle={() => setPlayingScore((p) => !p)}
                    label="scorecard"
                  />
                ) : null}
                <Link
                  href="#scorecard"
                  className="btn-tactile-outline button-press-motion inline-flex h-8 items-center rounded-[8px] px-3.5 text-[12.5px] font-medium whitespace-nowrap"
                >
                  Inspect scorecard
                </Link>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
