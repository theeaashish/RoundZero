"use client";

import { Check, Mic, Pause, Play, ShieldCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/stageshow-kit";
import { RoundZeroLogoIcon } from "./brand-mark";
import "./features-bento.css";

/* ──────────────────────────────────────────────────────────────────────────
 * Full-Width Dark Studio Instrument — Concurrent Full-Duplex Pipeline &
 * Live Barge-In Waterfall (10s choreographed Stageshow sequence).
 * ────────────────────────────────────────────────────────────────────────── */

const TIMELINE_TICKS = ["0 ms", "250", "500", "750", "1,000 ms"] as const;

const METER_BARS = [
  { id: "m1", h: 38 },
  { id: "m2", h: 72 },
  { id: "m3", h: 52 },
  { id: "m4", h: 90 },
  { id: "m5", h: 64 },
  { id: "m6", h: 82 },
  { id: "m7", h: 46 },
  { id: "m8", h: 76 },
  { id: "m9", h: 58 },
  { id: "m10", h: 88 },
  { id: "m11", h: 44 },
  { id: "m12", h: 68 },
  { id: "m13", h: 80 },
  { id: "m14", h: 48 },
] as const;

function FullDuplexHeroCard() {
  return (
    <article className="fb-anim relative overflow-hidden rounded-[22px] bg-[#121212] text-white dark:bg-[#151515]">
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,0.41fr)_minmax(0,0.59fr)] lg:items-stretch">
        {/* Left editorial readout */}
        <div className="flex flex-col justify-between gap-6 p-7 sm:p-10">
          <div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-[clamp(2.5rem,2rem+1.6vw,3.5rem)] font-medium tracking-[-0.04em] leading-none tabular-nums text-white">
                ~850
              </span>
              <span className="text-[16px] font-medium text-[#60a5fa]">
                ms P50
              </span>
            </div>

            <h3 className="mt-4 text-balance text-[21px] font-medium tracking-[-0.025em] leading-[1.2] text-white sm:text-[23px]">
              Full-duplex voice, tuned like an instrument.
            </h3>
            <p className="mt-2.5 max-w-[38ch] text-pretty text-[14px] leading-[1.58] text-neutral-400">
              Nova-3 endpointing, Gemini token streaming, and parallel Aura TTS
              run concurrently—so you can interrupt naturally in under 10 ms.
            </p>
          </div>

          {/* Synchronized status readout */}
          <div className="relative flex h-6 items-center">
            <span className="fb-hero-pill-ai inline-flex items-center gap-2 text-[12px] font-medium text-neutral-300">
              <span className="size-1.5 rounded-full bg-[#3b82f6]" />
              <span>AI streaming · barge-in armed (3+ words)</span>
            </span>
            <span className="fb-hero-pill-cut absolute start-0 inline-flex items-center gap-2 text-[12px] font-medium text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <span>Candidate interrupted · audio cut in 8 ms</span>
            </span>
          </div>
        </div>

        {/* Right Stageshow voice pipeline & live barge-in choreography */}
        <div className="relative flex flex-col justify-between gap-4 border-t border-white/[0.06] bg-[#161616] p-5 sm:p-7 lg:border-t-0 lg:border-s dark:bg-[#191919]">
          {/* Layer 1: Live turn handoff strip */}
          <div className="space-y-2">
            {/* AI Interviewer line — clips smoothly as candidate barges in */}
            <div className="fb-turn-ai flex items-center gap-2.5 rounded-[11px] bg-[#1e1e1e] px-3 py-2.5 ring-1 ring-white/[0.06] dark:bg-[#212121]">
              <RoundZeroLogoIcon className="size-5 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12.5px] font-medium text-neutral-100">
                  <span className="fb-ai-spoken">
                    “Walk me through how you’d shard writes across—”
                  </span>
                </p>
              </div>
              <div
                aria-hidden="true"
                className="fb-ai-meter flex h-3.5 shrink-0 items-center gap-[2px]"
              >
                {METER_BARS.slice(0, 6).map((b, i) => (
                  <span
                    key={b.id}
                    className="fb-meter-tick w-[2px] rounded-full bg-[#60a5fa]"
                    style={{
                      height: `${Math.max(28, b.h)}%`,
                      animationDelay: `${i * 75}ms`,
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Candidate interruption — slides up right as barge-in fires */}
            <div className="fb-turn-user flex items-center gap-2.5 rounded-[11px] bg-[#13221c] px-3 py-2.5 ring-1 ring-emerald-400/25">
              <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-[6px] bg-emerald-400/15 text-emerald-300">
                <Mic className="size-3" strokeWidth={2} />
              </span>
              <p className="min-w-0 flex-1 truncate text-[12.5px] font-medium text-emerald-100">
                “Wait—I’d check hot keys before sharding.”
              </p>
              <span className="shrink-0 text-[11px] font-medium text-emerald-300/90">
                You
              </span>
            </div>
          </div>

          {/* Layer 2: Concurrent overlapping waterfall timeline (0 → 1,000 ms) */}
          <div className="relative rounded-[13px] bg-[#101010] px-3.5 pt-3.5 pb-3.5 ring-1 ring-white/[0.06] dark:bg-[#121212]">
            {/* Timeline axis ticks */}
            <div className="mb-3 flex items-center ps-[80px] text-[10.5px] tabular-nums text-neutral-400 sm:ps-[92px]">
              <div className="flex flex-1 items-center justify-between">
                {TIMELINE_TICKS.map((tick, idx) => (
                  <span
                    key={tick}
                    className={
                      idx === 1 || idx === 3 ? "hidden sm:inline" : undefined
                    }
                  >
                    {tick}
                  </span>
                ))}
              </div>
            </div>

            {/* Track stage */}
            <div className="relative space-y-2.5">
              {/* Subtle vertical column gridlines aligned behind tracks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 start-[80px] end-0 flex justify-between sm:start-[92px]"
              >
                {TIMELINE_TICKS.map((tick, idx) => (
                  <span
                    key={tick}
                    className={
                      idx === 1 || idx === 3
                        ? "hidden h-full w-px bg-white/[0.045] sm:block"
                        : "h-full w-px bg-white/[0.045]"
                    }
                  />
                ))}
              </div>

              {/* Moving cobalt playhead sweeping 0 → ~850 ms (composited transform) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-[-4px] start-[80px] end-0 z-10 sm:start-[92px]"
              >
                <span className="fb-playhead absolute inset-y-0 start-0 w-full">
                  <span className="absolute inset-y-0 start-0 w-[1.5px] bg-[#60a5fa]">
                    <span className="absolute -top-0.5 -start-[3px] size-[7.5px] rounded-full bg-[#60a5fa]" />
                  </span>
                </span>
              </div>

              {/* Emerald barge-in cut blade slicing down across active TTS */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-[-4px] start-[80px] end-0 z-20 sm:start-[92px]"
              >
                <div className="fb-cut-blade absolute inset-y-0 start-[68%] w-[1.5px] bg-emerald-400">
                  <span className="fb-cut-tag absolute top-0 end-2 whitespace-nowrap rounded-[5px] bg-emerald-400 px-1.5 py-[1px] text-[10px] font-semibold tabular-nums text-[#052e1e] sm:end-auto sm:start-2">
                    8 ms cut
                  </span>
                </div>
              </div>

              {/* Track 1: Nova-3 STT (0 → 340 ms) */}
              <div className="relative flex h-6 items-center">
                <span className="w-[80px] shrink-0 pe-2.5 text-[11px] font-medium text-neutral-400 sm:w-[92px] sm:pe-3 sm:text-[11.5px]">
                  Nova-3 STT
                </span>
                <div className="relative h-5 flex-1">
                  <div className="fb-bar-stt absolute inset-y-0 start-[0%] flex w-[34%] items-center justify-between overflow-hidden rounded-[6px] bg-[#1e3a8a]/55 px-2 ring-1 ring-[#3b82f6]/40">
                    <span className="truncate text-[10.5px] font-medium tabular-nums text-blue-200">
                      180 ms
                    </span>
                  </div>
                </div>
              </div>

              {/* Track 2: Gemini token stream (overlaps at 16% → 60%) */}
              <div className="relative flex h-6 items-center">
                <span className="w-[80px] shrink-0 pe-2.5 text-[11px] font-medium text-neutral-400 sm:w-[92px] sm:pe-3 sm:text-[11.5px]">
                  Gemini
                </span>
                <div className="relative h-5 flex-1">
                  <div className="fb-bar-llm absolute inset-y-0 start-[16%] flex w-[46%] items-center justify-between overflow-hidden rounded-[6px] bg-[#1d4ed8]/60 px-2 ring-1 ring-[#60a5fa]/45">
                    <span className="truncate text-[10.5px] font-medium tabular-nums text-blue-100">
                      first token
                    </span>
                  </div>
                </div>
              </div>

              {/* Track 3: Aura TTS (overlaps at 38% → 92%, visibly clipped at 68% cut!) */}
              <div className="relative flex h-6 items-center">
                <span className="w-[80px] shrink-0 pe-2.5 text-[11px] font-medium text-neutral-400 sm:w-[92px] sm:pe-3 sm:text-[11.5px]">
                  Aura TTS
                </span>
                <div className="relative h-5 flex-1">
                  {/* Live spoken audio segment (38% → 68%) */}
                  <div className="fb-bar-tts-live absolute inset-y-0 start-[38%] flex w-[30%] items-center gap-[3px] overflow-hidden rounded-s-[6px] bg-[#2563eb]/85 px-2 ring-1 ring-[#60a5fa]/70">
                    {METER_BARS.slice(0, 10).map((b, i) => (
                      <span
                        key={b.id}
                        className="w-[2px] flex-1 rounded-full bg-white/80"
                        style={{
                          height: `${Math.max(26, b.h * 0.72)}%`,
                          opacity: i % 3 === 0 ? 0.95 : 0.65,
                        }}
                      />
                    ))}
                  </div>
                  {/* Cancelled tail after barge-in (68% → 92%) */}
                  <div className="fb-bar-tts-tail absolute inset-y-0 start-[68%] flex w-[24%] items-center justify-end overflow-hidden rounded-e-[6px] border border-dashed border-white/[0.18] bg-white/[0.03] px-2">
                    <span className="truncate text-[10px] font-medium text-neutral-400">
                      muted
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Layer 3: Quiet measured readout rail */}
          <div className="flex items-center justify-between gap-3 px-0.5 text-[11.5px] text-neutral-400">
            <span className="tabular-nums">
              Concurrent overlap ·{" "}
              <span className="font-medium text-neutral-200">850 ms total</span>
            </span>
            <span className="fb-footer-cut font-medium tabular-nums text-neutral-300">
              Barge-in &lt;10 ms
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Tile 1 — Resume-Grounded Follow-Ups (borderless matte well, cropped sheet)
 * ────────────────────────────────────────────────────────────────────────── */

function ResumeTile() {
  return (
    <article className="fb-anim flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#f5f5f4] pt-6 px-6 dark:bg-[#151515]">
      <div>
        <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
          Resume-grounded loops
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-[1.5] text-neutral-500 dark:text-neutral-400">
          Follow-ups probe the real systems, metrics, and trade-offs listed on
          your PDF.
        </p>
      </div>

      {/* Cropped white resume sheet bleeding smoothly off the bottom */}
      <div className="relative mt-6 h-[178px] overflow-hidden">
        <div className="relative flex items-start gap-2.5">
          {/* Document sheet */}
          <div className="relative min-w-0 flex-1 overflow-hidden rounded-t-[14px] border border-b-0 border-black/[0.06] bg-white p-3.5 pb-10 dark:border-white/[0.08] dark:bg-[#212121]">
            <span
              aria-hidden="true"
              className="fb-scan-sweep pointer-events-none absolute inset-x-0 top-9 z-20 h-[1.5px] bg-accent-600 dark:bg-accent-400"
            />

            <div className="mb-3 text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              senior-resume.pdf
            </div>

            <div className="space-y-2.5 text-[11px] leading-[1.35] text-neutral-600 dark:text-neutral-300">
              <div className="relative rounded-[5px] px-1.5 py-1">
                <span className="fb-rline-1 absolute inset-0 rounded-[5px] bg-accent-50 dark:bg-accent-950/75" />
                <span className="relative block truncate">
                  Redis invalidation
                </span>
              </div>
              <div className="relative rounded-[5px] px-1.5 py-1">
                <span className="fb-rline-2 absolute inset-0 rounded-[5px] bg-accent-50 dark:bg-accent-950/75" />
                <span className="relative block truncate">
                  Idempotent webhooks
                </span>
              </div>
              <div className="relative rounded-[5px] px-1.5 py-1">
                <span className="fb-rline-3 absolute inset-0 rounded-[5px] bg-accent-50 dark:bg-accent-950/75" />
                <span className="relative block truncate">
                  p95 4.2s to 120ms
                </span>
              </div>
            </div>
          </div>

          {/* Floating extracted prompt chips aligned right beside scanned lines */}
          <div
            aria-hidden="true"
            className="flex w-[98px] shrink-0 flex-col gap-2.5 pt-[41px]"
          >
            <span className="fb-tag-1 inline-flex h-[24px] items-center gap-1 rounded-full bg-white px-2.5 text-[10.5px] font-medium whitespace-nowrap text-neutral-800 shadow-[0_2px_6px_-1px_rgb(0_0_0/0.06)] dark:bg-[#262626] dark:text-neutral-100">
              <Check
                className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.3}
              />
              <span>Caching</span>
            </span>
            <span className="fb-tag-2 inline-flex h-[24px] items-center gap-1 rounded-full bg-white px-2.5 text-[10.5px] font-medium whitespace-nowrap text-neutral-800 shadow-[0_2px_6px_-1px_rgb(0_0_0/0.06)] dark:bg-[#262626] dark:text-neutral-100">
              <Check
                className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.3}
              />
              <span>Retries</span>
            </span>
            <span className="fb-tag-3 inline-flex h-[24px] items-center gap-1 rounded-full bg-white px-2.5 text-[10.5px] font-medium whitespace-nowrap text-neutral-800 shadow-[0_2px_6px_-1px_rgb(0_0_0/0.06)] dark:bg-[#262626] dark:text-neutral-100">
              <Check
                className="size-3 shrink-0 text-emerald-600 dark:text-emerald-400"
                strokeWidth={2.3}
              />
              <span>Latency</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Tile 2 — Atomic Turn Locking (tactile layered depth stack, zero literal box)
 * ────────────────────────────────────────────────────────────────────────── */

function AtomicLockTile() {
  return (
    <article className="fb-anim flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#f5f5f4] p-6 dark:bg-[#151515]">
      <div>
        <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
          Atomic turn locking
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-[1.5] text-neutral-500 dark:text-neutral-400">
          Optimistic database transactions drop stale retries before transcripts
          can tangle.
        </p>
      </div>

      {/* Physical cascading card deck */}
      <div
        aria-hidden="true"
        className="relative mt-6 flex h-[154px] items-end justify-center pb-2"
      >
        <div className="relative h-[126px] w-full max-w-[248px]">
          {/* Back settled turn */}
          <div className="absolute inset-x-4 bottom-[44px] h-[64px] rounded-[13px] border border-black/[0.05] bg-white/75 px-3.5 py-2.5 dark:border-white/[0.07] dark:bg-[#1d1d1d]">
            <div className="flex items-center justify-between text-[11px] font-medium text-neutral-600 dark:text-neutral-400">
              <span>Turn #3</span>
              <span className="tabular-nums">Synced</span>
            </div>
          </div>

          {/* Primary committed turn */}
          <div className="fb-stack-front absolute inset-x-0 bottom-0 z-10 h-[78px] rounded-[14px] border border-black/[0.07] bg-white p-3.5 shadow-[0_8px_22px_-12px_rgb(0_0_0/0.12)] dark:border-white/[0.1] dark:bg-[#232323] dark:shadow-none">
            <span className="fb-lock-pulse pointer-events-none absolute inset-0 rounded-[14px] border-2 border-emerald-500/60" />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[13px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-neutral-100">
                Turn #4
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                <ShieldCheck className="size-3" strokeWidth={2} />
                <span>Committed</span>
              </span>
            </div>
            <p className="mt-2.5 text-[11px] text-neutral-500 dark:text-neutral-400">
              PostgreSQL tx · 1 row written
            </p>
          </div>

          {/* Duplicate retry peeling smoothly off the stack */}
          <div className="fb-stack-incoming absolute inset-x-2 bottom-[22px] z-20 flex h-[54px] items-center justify-between rounded-[13px] border border-amber-300/70 bg-amber-50 px-3.5 shadow-[0_10px_24px_-12px_rgb(0_0_0/0.15)] dark:border-amber-800/70 dark:bg-amber-950/95">
            <span className="text-[12px] font-medium text-amber-900 dark:text-amber-200">
              Retry #4b
            </span>
            <span className="text-[10.5px] font-medium text-amber-700 dark:text-amber-300">
              Stale · dropped
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Tile 3 — Deterministic Load Checks (double-comet edge-to-edge circuit)
 * ────────────────────────────────────────────────────────────────────────── */

const CIRCUIT_LANES = [
  {
    id: "cl-0",
    label: "Throughput",
    d: "M 92 34 C 138 34, 144 82, 188 82",
    delay: "0ms",
    top: 20,
  },
  {
    id: "cl-1",
    label: "Failover",
    d: "M 92 82 L 188 82",
    delay: "340ms",
    top: 68,
  },
  {
    id: "cl-2",
    label: "Hot keys",
    d: "M 92 130 C 138 130, 144 82, 188 82",
    delay: "680ms",
    top: 116,
  },
] as const;

function LoadChecksTile() {
  return (
    <article className="fb-anim flex flex-col justify-between overflow-hidden rounded-[22px] bg-[#f5f5f4] p-6 dark:bg-[#151515]">
      <div>
        <h3 className="text-[15.5px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
          Deterministic load checks
        </h3>
        <p className="mt-1.5 text-[13.5px] leading-[1.5] text-neutral-500 dark:text-neutral-400">
          Traffic invariants are verified on your DAG before AI critique begins.
        </p>
      </div>

      <div
        aria-hidden="true"
        className="mt-6 flex h-[154px] items-center justify-center"
      >
        <div className="relative h-[164px] w-[294px] shrink-0 origin-center scale-[0.84] min-[390px]:scale-[0.94] sm:scale-100">
          <svg
            viewBox="0 0 294 164"
            className="absolute inset-0 h-full w-full overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            {CIRCUIT_LANES.map((lane) => (
              <g key={lane.id}>
                <path
                  d={lane.d}
                  stroke="currentColor"
                  strokeOpacity="0.16"
                  strokeWidth="1.5"
                  className="text-neutral-900 dark:text-white"
                />
                <circle
                  r="3.4"
                  fill="#155dfc"
                  className="fb-comet-lead"
                  style={{
                    offsetPath: `path("${lane.d}")`,
                    animationDelay: lane.delay,
                  }}
                />
                <circle
                  r="2.4"
                  fill="#60a5fa"
                  className="fb-comet-tail"
                  style={{
                    offsetPath: `path("${lane.d}")`,
                    animationDelay: `calc(${lane.delay} + 90ms)`,
                  }}
                />
              </g>
            ))}
          </svg>

          {CIRCUIT_LANES.map((lane) => (
            <div
              key={`n-${lane.id}`}
              className="absolute left-0 flex h-[28px] w-[92px] items-center justify-center rounded-[8px] bg-white px-2 text-[11px] font-medium text-neutral-700 shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:bg-[#232323] dark:text-neutral-200"
              style={{ top: lane.top }}
            >
              {lane.label}
            </div>
          ))}

          {/* Always-crisp verified hub */}
          <div className="absolute top-[46px] right-0 flex h-[72px] w-[106px] items-center justify-center">
            <span className="fb-hub-ripple pointer-events-none absolute inset-0 rounded-[14px] border-2 border-emerald-500/60" />
            <div className="relative flex h-full w-full flex-col items-center justify-center gap-1.5 rounded-[13px] bg-white px-2 shadow-[0_8px_20px_-10px_rgb(0_0_0/0.12)] dark:bg-[#252525]">
              <span className="fb-hub-check flex size-5.5 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-950/80 dark:text-emerald-300">
                <Check className="size-3.5" strokeWidth={2.5} />
              </span>
              <span className="text-[11px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-neutral-100">
                DAG verified
              </span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Section Shell
 * ────────────────────────────────────────────────────────────────────────── */

export function FeaturesBento() {
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(false);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.12 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const running = playing && inView && !reducedMotion;

  return (
    <section
      ref={sectionRef}
      id="features"
      data-running={running}
      aria-labelledby="features-heading"
      className="fb-section bg-white py-18 sm:py-24 dark:bg-[#0a0a0a]"
    >
      <div className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
        {/* Left-aligned editorial header with quiet inline play/pause toggle */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2
              id="features-heading"
              className="text-balance font-medium tracking-[-0.03em] leading-[1.12] text-[clamp(1.625rem,1.1rem+1.8vw,2.375rem)] text-neutral-900 dark:text-neutral-50"
            >
              Built for real-time conversation, not turn-by-turn lag.
            </h2>
            <p className="mt-3 max-w-[52ch] text-pretty text-[15px] leading-[1.58] text-neutral-500 sm:text-[16px] dark:text-neutral-400">
              Every layer stays responsive under load—so speaking, interrupting,
              and scoring feel immediate.
            </p>
          </div>

          {!reducedMotion ? (
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={
                playing ? "Pause motion previews" : "Play motion previews"
              }
              aria-pressed={!playing}
              className="btn-tactile-outline button-press-motion inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full text-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:text-neutral-200"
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
          ) : null}
        </div>

        {/* Full-width dark studio centerpiece + 3 borderless matte motion tiles */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:mt-10 lg:grid-cols-3">
          <div className="lg:col-span-3">
            <FullDuplexHeroCard />
          </div>
          <ResumeTile />
          <AtomicLockTile />
          <LoadChecksTile />
        </div>
      </div>
    </section>
  );
}
