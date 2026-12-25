"use client";

import {
  ArrowRight,
  Database,
  Download,
  FileText,
  Globe,
  Layers,
  Mic,
  Pause,
  Play,
  Server,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import {
  Check,
  Count,
  Stream,
  useReducedMotion,
} from "@/components/stageshow-kit";
import { cn } from "@/lib/utils";
import { RoundZeroLogoIcon } from "./brand-mark";
import { DitherAvatar } from "./dither-avatar";
import "./pipeline-section.css";

interface Chapter {
  id: string;
  label: string;
  caption: string;
  statusLabel: string;
}

const CHAPTERS: readonly Chapter[] = [
  {
    id: "resume",
    label: "Resume & setup",
    caption: "Parsed against your target role",
    statusLabel: "Tailoring plan",
  },
  {
    id: "voice",
    label: "Live voice loop",
    caption: "Full-duplex WSS · barge-in armed",
    statusLabel: "Speaking live",
  },
  {
    id: "design",
    label: "System design",
    caption: "React Flow DAG · load simulator",
    statusLabel: "120k req/s verified",
  },
  {
    id: "scorecard",
    label: "STAR scorecard",
    caption: "Timestamped transcript · PDF export",
    statusLabel: "Report ready",
  },
] as const;

const CHAPTER_MS = 5400;

/* Seamless 600px-period SVG sine paths duplicated across 1200px */
const WAVE_PRIMARY =
  "M0,56 C75,16 150,96 225,56 C300,16 375,96 450,56 C525,16 562,74 600,56 " +
  "C675,16 750,96 825,56 C900,16 975,96 1050,56 C1125,16 1162,74 1200,56";

const WAVE_SECONDARY =
  "M0,56 C80,86 160,26 240,56 C320,86 400,26 480,56 C540,78 570,40 600,56 " +
  "C680,86 760,26 840,56 C920,86 1000,26 1080,56 C1140,78 1170,40 1200,56";

/* ──────────────────────────────────────────────────────────────────────────
 * Chapter 1 — Resume Upload & Tailored Interview Plan (full-bleed app view)
 * ────────────────────────────────────────────────────────────────────────── */

function ResumeChapter() {
  const plan = [
    {
      title: "Redis invalidation under write spikes",
      tag: "System depth",
      delay: "80ms",
    },
    {
      title: "Idempotent billing webhook retries",
      tag: "Reliability",
      delay: "150ms",
    },
    {
      title: "Cutting dashboard p95 from 4.2s to 120ms",
      tag: "Debugging",
      delay: "220ms",
    },
    {
      title: "Disagreement with tech lead on release scope",
      tag: "Leadership",
      delay: "290ms",
    },
  ] as const;

  return (
    <div className="pl-view-enter grid min-h-[388px] grid-cols-1 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
      {/* Left setup pane */}
      <div className="flex flex-col justify-between gap-6 border-b border-black/[0.06] bg-[#fafaf9] p-6 sm:p-7 lg:border-b-0 lg:border-e dark:border-white/[0.07] dark:bg-[#171717]">
        <div className="space-y-5">
          <div>
            <p className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
              Uploaded resume
            </p>
            <div className="mt-2 rounded-[12px] border border-black/[0.07] bg-white p-3.5 dark:border-white/[0.09] dark:bg-[#202020]">
              <div className="flex items-center gap-3">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[9px] bg-accent-50 text-accent-600 dark:bg-accent-950/70 dark:text-accent-400">
                  <FileText className="size-4" strokeWidth={1.85} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-neutral-900 dark:text-neutral-100">
                    maya-patel-resume.pdf
                  </p>
                  <p className="text-[11.5px] tabular-nums text-neutral-500 dark:text-neutral-400">
                    2 pages · 4 key projects extracted
                  </p>
                </div>
                <Check on size={15} />
              </div>

              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.09]">
                <div className="pl-parse-bar h-full w-full rounded-full bg-emerald-500" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-1">
            <div>
              <p className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Target role
              </p>
              <div className="mt-1.5 rounded-[10px] border border-black/[0.07] bg-white px-3.5 py-2.5 text-[13px] font-medium text-neutral-900 dark:border-white/[0.09] dark:bg-[#202020] dark:text-neutral-100">
                Senior Backend Engineer (L5)
              </div>
            </div>

            <div>
              <p className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
                Loop format
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {["Voice", "System Design", "STAR"].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full bg-white px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 shadow-[0_1px_2px_rgb(0_0_0/0.05)] dark:bg-[#242424] dark:text-neutral-200 dark:shadow-none"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-[12px] text-neutral-500 dark:text-neutral-400">
          <span>Grounded directly in your PDF</span>
          <span className="font-medium text-emerald-700 dark:text-emerald-400">
            Ready
          </span>
        </div>
      </div>

      {/* Right generated interview plan */}
      <div className="flex flex-col justify-between gap-5 p-6 sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
              Tailored question plan
            </h3>
            <span className="rounded-full bg-accent-50 px-2.5 py-0.5 text-[11.5px] font-medium tabular-nums text-accent-700 dark:bg-accent-950/70 dark:text-accent-300">
              4 deep-dives
            </span>
          </div>

          <div className="mt-4 divide-y divide-black/[0.055] dark:divide-white/[0.07]">
            {plan.map((item) => (
              <div
                key={item.title}
                className="pl-stagger flex items-center justify-between gap-3 py-3.5"
                style={{ animationDelay: item.delay }}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <Check on size={15} />
                  <span className="truncate text-[13.5px] font-medium text-neutral-900 dark:text-neutral-100">
                    {item.title}
                  </span>
                </div>
                <span className="shrink-0 rounded-full bg-[#f5f5f4] px-2.5 py-0.5 text-[11px] font-medium text-neutral-600 dark:bg-[#222222] dark:text-neutral-300">
                  {item.tag}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <span className="text-[12px] text-neutral-500 dark:text-neutral-400">
            Adaptive follow-ups unlock as you speak
          </span>
          <Link
            href="/dashboard/interview/create"
            className="btn-tactile-primary button-press-motion inline-flex h-8.5 items-center gap-1.5 rounded-[9px] px-3.5 text-[12.5px] font-medium"
          >
            <span>Launch mock loop</span>
            <ArrowRight className="size-3.5" strokeWidth={2} />
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Chapter 2 — Full-Duplex Voice Loop Room (streaming transcript + liquid wave)
 * ────────────────────────────────────────────────────────────────────────── */

const VOICE_TRANSCRIPT =
  "We moved read traffic to Redis with a 30s TTL and deleted keyed entries on write mutation—capping stale reads to one request.";

function VoiceChapter({ active }: { active: boolean }) {
  const wordsTotal = VOICE_TRANSCRIPT.split(" ").length;
  const [prevActive, setPrevActive] = useState(active);
  const [shownWords, setShownWords] = useState(active ? 0 : wordsTotal);

  if (active !== prevActive) {
    setPrevActive(active);
    if (active) {
      setShownWords(0);
    }
  }

  useEffect(() => {
    if (!active) return;
    let count = 0;
    const id = window.setInterval(() => {
      count += 1;
      setShownWords(count);
      if (count >= wordsTotal) window.clearInterval(id);
    }, 150);
    return () => window.clearInterval(id);
  }, [active, wordsTotal]);

  const visibleWords = active ? shownWords : wordsTotal;

  return (
    <div className="pl-view-enter grid min-h-[388px] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px]">
      {/* Main live room */}
      <div className="flex flex-col justify-between gap-6 p-6 sm:p-7">
        {/* Interviewer prompt */}
        <div className="flex items-start gap-3.5">
          <DitherAvatar
            seed="maya@roundzero.dev"
            size={36}
            className="mt-0.5 shrink-0"
          />
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] text-neutral-500 dark:text-neutral-400">
              <span className="font-semibold text-neutral-900 dark:text-neutral-100">
                Interviewer
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">Turn 2 of 6</span>
            </div>
            <p className="mt-1.5 max-w-[46ch] text-pretty text-[18px] font-medium tracking-[-0.02em] leading-[1.38] text-neutral-950 sm:text-[20px] dark:text-white">
              “How did you prevent stale reads after migrating hot queries to
              Redis?”
            </p>
          </div>
        </div>

        {/* Full-width liquid SVG audio ribbon */}
        <div className="relative flex flex-col gap-2 rounded-[14px] bg-[#141414] px-4 py-4 dark:bg-[#0f0f0f]">
          <div className="flex items-center justify-between gap-2 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1.5 text-neutral-200">
              <Mic className="size-3.5 text-blue-400" strokeWidth={2} />
              <span>Full-duplex audio stream</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-emerald-300">
              <span className="size-1.5 rounded-full bg-emerald-400" />
              <span>Barge-in ready · &lt;10 ms</span>
            </span>
          </div>

          <div className="pl-wave-fade relative h-[76px] w-full overflow-hidden">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-white/[0.08]"
            />
            <svg
              viewBox="0 0 600 112"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full"
              fill="none"
              aria-hidden="true"
            >
              <g className={cn(active && "pl-liquid-a")}>
                <path
                  d={WAVE_PRIMARY}
                  stroke="#3b82f6"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </g>
              <g className={cn(active && "pl-liquid-b")}>
                <path
                  d={WAVE_SECONDARY}
                  stroke="#34d399"
                  strokeOpacity="0.65"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Live streaming transcript */}
        <div className="rounded-[12px] bg-[#fafaf9] px-4 py-3.5 dark:bg-[#1a1a1a]">
          <span className="text-[11px] font-medium text-neutral-500 dark:text-neutral-400">
            Live transcript
          </span>
          <p className="mt-1 min-h-[2.9em] text-[14px] leading-[1.52] text-neutral-800 dark:text-neutral-200">
            <Stream text={VOICE_TRANSCRIPT} count={visibleWords} />
          </p>
        </div>
      </div>

      {/* Side live telemetry rail */}
      <div className="flex flex-col justify-between gap-6 border-t border-black/[0.06] bg-[#fafaf9] p-6 lg:border-t-0 lg:border-s dark:border-white/[0.07] dark:bg-[#171717]">
        <div className="space-y-5">
          <div>
            <span className="text-[12px] font-medium text-neutral-500 dark:text-neutral-400">
              Live STAR score
            </span>
            <div className="mt-1 flex items-baseline gap-1 text-[34px] font-medium tracking-[-0.035em] leading-none tabular-nums text-neutral-950 dark:text-white">
              <Count
                value={91}
                format={(n) => `${Math.round(n)}`}
                duration={600}
              />
              <span className="text-[14px] font-normal text-neutral-500 dark:text-neutral-400">
                / 100
              </span>
            </div>
          </div>

          <div className="space-y-2.5 border-t border-black/[0.06] pt-4 dark:border-white/[0.07]">
            {[
              { k: "Turn onset (P50)", v: "~850 ms" },
              { k: "Barge-in cancel", v: "< 10 ms" },
              { k: "Speaking pace", v: "136 WPM" },
              { k: "Filler words", v: "0 detected" },
            ].map((stat) => (
              <div
                key={stat.k}
                className="flex items-center justify-between gap-2 text-[12.5px]"
              >
                <span className="text-neutral-500 dark:text-neutral-400">
                  {stat.k}
                </span>
                <span className="font-medium tabular-nums text-neutral-900 dark:text-neutral-100">
                  {stat.v}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Link
          href="/dashboard/interview/create"
          className="inline-flex items-center justify-between rounded-[10px] border border-black/[0.07] bg-white px-3.5 py-2.5 text-[12.5px] font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-white/[0.09] dark:bg-[#222222] dark:text-neutral-100 dark:hover:bg-[#282828]"
        >
          <span>Start voice loop</span>
          <ArrowRight className="size-3.5 text-accent-600 dark:text-accent-400" />
        </Link>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Chapter 3 — System Design Arena (full-bleed DAG canvas + evaluator rail)
 * ────────────────────────────────────────────────────────────────────────── */

function DesignChapter({ active }: { active: boolean }) {
  const checks = [
    { label: "No single point of failure", val: "Pass" },
    { label: "Redis cache hit ratio", val: "94%" },
    { label: "Simulated p95 latency", val: "2.1 ms" },
    { label: "Primary DB load", val: "6%" },
  ] as const;

  return (
    <div className="pl-view-enter grid min-h-[388px] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_280px]">
      {/* Full-bleed architectural dot-grid canvas */}
      <div className="pl-arena-dots relative flex flex-col justify-between gap-6 bg-[#f7f7f6] p-6 sm:p-7 dark:bg-[#161616]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11.5px] font-medium text-neutral-700 shadow-[0_1px_3px_rgb(0_0_0/0.06)] dark:bg-[#242424] dark:text-neutral-200 dark:shadow-none">
            <Globe className="size-3.5 text-neutral-400" strokeWidth={1.8} />
            <span>Rate Limiter · 120k req/s</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11.5px] font-medium tabular-nums text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            <span>Healthy</span>
          </span>
        </div>

        {/* Connected horizontal DAG nodes */}
        <div className="relative my-auto flex items-center justify-between gap-2 py-6 sm:gap-4">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-1/2 h-px -translate-y-1/2 bg-black/20 dark:bg-white/20"
          >
            <div
              className={cn("absolute inset-0", active && "pl-packet-track")}
            >
              <span className="absolute top-1/2 start-0 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#155dfc]" />
            </div>
            <div
              className={cn("absolute inset-0", active && "pl-packet-track")}
              style={{ animationDelay: "900ms" }}
            >
              <span className="absolute top-1/2 start-0 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#10b981]" />
            </div>
          </div>

          <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-1 rounded-[12px] border border-black/[0.06] bg-white p-3 shadow-[0_6px_18px_-10px_rgb(0_0_0/0.12)] sm:p-4 dark:border-white/[0.09] dark:bg-[#232323] dark:shadow-none">
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-neutral-900 sm:text-[12.5px] dark:text-neutral-100">
              <Server
                className="size-3.5 shrink-0 text-neutral-500"
                strokeWidth={1.8}
              />
              <span className="truncate">Gateway</span>
            </div>
            <span className="truncate text-[10.5px] text-neutral-500 dark:text-neutral-400">
              Edge limiter
            </span>
          </div>

          <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-1 rounded-[12px] border border-accent-500/40 bg-white p-3 shadow-[0_6px_20px_-10px_rgb(21_93_252/0.22)] sm:p-4 dark:bg-[#232323] dark:shadow-none">
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-accent-700 sm:text-[12.5px] dark:text-accent-300">
              <Layers className="size-3.5 shrink-0" strokeWidth={2} />
              <span className="truncate">Redis</span>
            </div>
            <span className="truncate text-[10.5px] font-medium tabular-nums text-emerald-700 dark:text-emerald-300">
              94% hit · 2.1 ms
            </span>
          </div>

          <div className="relative z-10 flex min-w-0 flex-1 flex-col gap-1 rounded-[12px] border border-black/[0.06] bg-white p-3 shadow-[0_6px_18px_-10px_rgb(0_0_0/0.12)] sm:p-4 dark:border-white/[0.09] dark:bg-[#232323] dark:shadow-none">
            <div className="flex items-center gap-1.5 text-[11.5px] font-semibold text-neutral-900 sm:text-[12.5px] dark:text-neutral-100">
              <Database
                className="size-3.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                strokeWidth={1.8}
              />
              <span className="truncate">Primary</span>
            </div>
            <span className="truncate text-[10.5px] tabular-nums text-neutral-500 dark:text-neutral-400">
              Replica ready
            </span>
          </div>
        </div>

        <p className="text-[12px] text-neutral-500 dark:text-neutral-400">
          Deterministic simulation runs before streamed AI architecture review.
        </p>
      </div>

      {/* Right evaluator rail */}
      <div className="flex flex-col justify-between gap-6 border-t border-black/[0.06] bg-[#fafaf9] p-6 lg:border-t-0 lg:border-s dark:border-white/[0.07] dark:bg-[#171717]">
        <div>
          <h3 className="text-[13.5px] font-semibold text-neutral-900 dark:text-neutral-100">
            Load simulator checks
          </h3>
          <div className="mt-4 divide-y divide-black/[0.055] dark:divide-white/[0.07]">
            {checks.map((item, idx) => (
              <div
                key={item.label}
                className="pl-stagger flex items-center justify-between gap-2 py-2.5 text-[12px]"
                style={{ animationDelay: `${idx * 80}ms` }}
              >
                <span className="truncate text-neutral-600 dark:text-neutral-300">
                  {item.label}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                  {item.val}
                </span>
              </div>
            ))}
          </div>
        </div>

        <Link
          href="/dashboard/practice/design"
          className="inline-flex items-center justify-between rounded-[10px] border border-black/[0.07] bg-white px-3.5 py-2.5 text-[12.5px] font-medium text-neutral-900 transition-colors hover:bg-neutral-50 dark:border-white/[0.09] dark:bg-[#222222] dark:text-neutral-100 dark:hover:bg-[#282828]"
        >
          <span>Open arena</span>
          <ArrowRight className="size-3.5 text-accent-600 dark:text-accent-400" />
        </Link>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Chapter 4 — Finished STAR Scorecard Report (score + timestamped quotes)
 * ────────────────────────────────────────────────────────────────────────── */

function ScorecardChapter() {
  const breakdown = [
    { label: "Situation", score: "88", w: 88 },
    { label: "Task", score: "86", w: 86 },
    { label: "Action", score: "92", w: 92 },
    { label: "Result", score: "90", w: 90 },
  ] as const;

  const evidence = [
    {
      time: "12:01",
      tag: "Problem framing",
      note: "Opened directly with the 4.2s p95 metric and isolated the N+1 root cause.",
    },
    {
      time: "12:03",
      tag: "Technical depth",
      note: "Explained targeted write invalidation; next move: call out stampede risk early.",
    },
    {
      time: "12:04",
      tag: "Quantified outcome",
      note: "Closed cleanly on 120ms p95 and a single-request staleness window.",
    },
  ] as const;

  return (
    <div className="pl-view-enter grid min-h-[388px] grid-cols-1 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,0.58fr)]">
      {/* Overall score + STAR bars */}
      <div className="flex flex-col justify-between gap-6 border-b border-black/[0.06] bg-[#fafaf9] p-6 sm:p-7 lg:border-b-0 lg:border-e dark:border-white/[0.07] dark:bg-[#171717]">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-[12.5px] font-medium text-neutral-500 dark:text-neutral-400">
              Overall readiness
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300">
              <ShieldCheck className="size-3" strokeWidth={2} />
              <span>Strong hire</span>
            </span>
          </div>

          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-[40px] font-medium tracking-[-0.04em] leading-none tabular-nums text-neutral-950 dark:text-white">
              <Count
                value={90}
                format={(n) => `${Math.round(n)}`}
                duration={600}
              />
            </span>
            <span className="text-[15px] font-medium text-neutral-500 dark:text-neutral-400">
              / 100
            </span>
          </div>

          <div className="mt-6 space-y-3.5">
            {breakdown.map((row, idx) => (
              <div key={row.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-[12px] font-medium">
                  <span className="text-neutral-700 dark:text-neutral-300">
                    {row.label}
                  </span>
                  <span className="tabular-nums text-neutral-500 dark:text-neutral-400">
                    {row.score}
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-black/[0.065] dark:bg-white/[0.1]">
                  <div
                    className={cn(
                      "pl-score-bar h-full rounded-full",
                      idx === 2
                        ? "bg-accent-600 dark:bg-accent-400"
                        : "bg-neutral-400/70 dark:bg-neutral-500",
                    )}
                    style={{
                      width: `${row.w}%`,
                      animationDelay: `${idx * 75}ms`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-[11.5px] font-medium tabular-nums text-neutral-500 dark:text-neutral-400">
          <span>132 WPM</span>
          <span aria-hidden="true">·</span>
          <span>1 filler word</span>
          <span aria-hidden="true">·</span>
          <span>0.6s closing beat</span>
        </div>
      </div>

      {/* Evidence highlights */}
      <div className="flex flex-col justify-between gap-5 p-6 sm:p-7">
        <div>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[15px] font-semibold tracking-[-0.015em] text-neutral-900 dark:text-neutral-100">
              Timestamped evidence
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-[8px] border border-black/[0.08] bg-[#fafafa] px-2.5 py-1 text-[11.5px] font-medium text-neutral-700 dark:border-white/[0.1] dark:bg-[#222222] dark:text-neutral-200">
              <Download className="size-3.5" strokeWidth={1.85} />
              <span>Export PDF</span>
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {evidence.map((item, idx) => (
              <div
                key={item.time}
                className="pl-stagger rounded-[12px] bg-[#fafaf9] p-4 dark:bg-[#1a1a1a]"
                style={{ animationDelay: `${idx * 90}ms` }}
              >
                <div className="flex items-center justify-between gap-2 text-[12px] font-medium">
                  <span className="text-neutral-900 dark:text-neutral-100">
                    {item.tag}
                  </span>
                  <span className="tabular-nums text-accent-600 dark:text-accent-400">
                    {item.time}
                  </span>
                </div>
                <p className="mt-1.5 text-[13px] leading-[1.5] text-neutral-600 dark:text-neutral-300">
                  {item.note}
                </p>
              </div>
            ))}
          </div>
        </div>

        <Link
          href="#scorecard"
          className="group inline-flex items-center gap-1.5 self-end text-[12.5px] font-medium text-accent-600 transition-colors hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-300"
        >
          <span>Inspect full timeline</span>
          <ArrowRight
            className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5"
            strokeWidth={2}
          />
        </Link>
      </div>
    </div>
  );
}

/* ──────────────────────────────────────────────────────────────────────────
 * Section Shell — Connected chapter scrubber + one continuous living window
 * ────────────────────────────────────────────────────────────────────────── */

export function PipelineSection() {
  const baseId = useId();
  const panelId = `${baseId}-panel`;
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [userPaused, setUserPaused] = useState(false);

  const current = CHAPTERS[activeIndex] ?? CHAPTERS[0];
  const playingNow = isPlaying && !userPaused && inView && !reducedMotion;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(Boolean(entry?.isIntersecting)),
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playingNow) return;
    const timer = window.setTimeout(() => {
      setActiveIndex((activeIndex + 1) % CHAPTERS.length);
    }, CHAPTER_MS);
    return () => window.clearTimeout(timer);
  }, [playingNow, activeIndex]);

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
    index: number,
  ) => {
    let next: number;
    if (event.key === "ArrowRight") {
      next = (index + 1) % CHAPTERS.length;
    } else if (event.key === "ArrowLeft") {
      next = (index + CHAPTERS.length - 1) % CHAPTERS.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = CHAPTERS.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    setActiveIndex(next);
    tabRefs.current[next]?.focus();
  };

  return (
    <section
      ref={sectionRef}
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="pl-section pl-kit bg-white py-18 sm:py-24 dark:bg-[#0a0a0a]"
    >
      <div className="mx-auto w-full max-w-[1060px] px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2
            id="how-it-works-heading"
            className="text-balance font-medium tracking-[-0.03em] leading-[1.12] text-[clamp(1.625rem,1.1rem+1.8vw,2.375rem)] text-neutral-900 dark:text-neutral-50"
          >
            One continuous loop from resume to offer-ready.
          </h2>
          <p className="mx-auto mt-3.5 max-w-[54ch] text-pretty text-[15px] leading-[1.58] text-neutral-500 sm:text-[16px] dark:text-neutral-400">
            Step through the exact RoundZero workspace—from parsing your PDF to
            reviewing a finished STAR report.
          </p>
        </div>

        {/* Horizontal connected chapter scrubber */}
        <div
          role="tablist"
          aria-label="Interview loop chapters"
          className="mt-10 grid grid-cols-2 border-b border-black/[0.08] sm:grid-cols-4 dark:border-white/[0.1]"
        >
          {CHAPTERS.map((chapter, index) => {
            const isSelected = index === activeIndex;
            return (
              <button
                key={chapter.id}
                id={`${baseId}-${chapter.id}`}
                ref={(el) => {
                  tabRefs.current[index] = el;
                }}
                type="button"
                role="tab"
                aria-selected={isSelected}
                aria-controls={panelId}
                tabIndex={isSelected ? 0 : -1}
                onClick={() => setActiveIndex(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                className={cn(
                  "pl-chapter relative flex min-w-0 cursor-pointer flex-col gap-0.5 px-3 py-3.5 text-start focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent-500",
                  isSelected
                    ? "text-neutral-950 dark:text-white"
                    : "text-neutral-600 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-neutral-200",
                )}
              >
                <span className="truncate text-[13.5px] font-semibold tracking-[-0.012em]">
                  {chapter.label}
                </span>
                <span className="truncate text-[11.5px] text-neutral-500 dark:text-neutral-400">
                  {chapter.caption}
                </span>

                {/* Active chapter underline / playback progress bar */}
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-x-0 -bottom-px h-[2px]",
                    isSelected
                      ? "bg-black/[0.08] dark:bg-white/[0.12]"
                      : "bg-transparent",
                  )}
                >
                  {isSelected &&
                    (playingNow ? (
                      <span
                        key={activeIndex}
                        className="pl-chapter-progress block h-full w-full bg-accent-600 dark:bg-accent-400"
                      />
                    ) : (
                      <span className="block h-full w-full bg-accent-600 dark:bg-accent-400" />
                    ))}
                </span>
              </button>
            );
          })}
        </div>

        {/* Full-width realistic RoundZero product workspace window */}
        <div
          id={panelId}
          role="tabpanel"
          aria-labelledby={`${baseId}-${current.id}`}
          className="mt-5 overflow-hidden rounded-[20px] border border-black/[0.08] bg-white shadow-[0_24px_60px_-28px_rgb(0_0_0/0.12)] dark:border-white/[0.1] dark:bg-[#141414] dark:shadow-none"
        >
          {/* Persistent app chrome bar (never jumps between chapters) */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/[0.06] px-5 py-3 dark:border-white/[0.07]">
            <div className="flex min-w-0 items-center gap-2.5">
              <RoundZeroLogoIcon className="size-6 shrink-0" />
              <span className="truncate text-[13px] font-semibold tracking-[-0.01em] text-neutral-900 dark:text-neutral-100">
                Senior Backend Loop
              </span>
              <span
                aria-hidden="true"
                className="hidden text-neutral-300 sm:inline dark:text-neutral-600"
              >
                /
              </span>
              <span className="hidden truncate text-[12.5px] font-medium text-neutral-500 sm:inline dark:text-neutral-400">
                {current.label}
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f5f5f4] px-2.5 py-1 text-[11px] font-medium text-neutral-700 dark:bg-[#222222] dark:text-neutral-200">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                <span>{current.statusLabel}</span>
              </span>

              {!reducedMotion ? (
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  aria-label={
                    playingNow ? "Pause workflow tour" : "Play workflow tour"
                  }
                  aria-pressed={!playingNow}
                  className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] border border-black/[0.08] bg-[#fafafa] text-neutral-700 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-500 dark:border-white/[0.1] dark:bg-[#222222] dark:text-neutral-200 dark:hover:bg-[#2a2a2a]"
                >
                  {playingNow ? (
                    <Pause className="size-3 fill-current" aria-hidden="true" />
                  ) : (
                    <Play
                      className="size-3 translate-x-[0.5px] fill-current"
                      aria-hidden="true"
                    />
                  )}
                </button>
              ) : null}
            </div>
          </div>

          {/* Seamless morphing chapter body */}
          {activeIndex === 0 && <ResumeChapter key="ch-resume" />}
          {activeIndex === 1 && (
            <VoiceChapter key="ch-voice" active={playingNow} />
          )}
          {activeIndex === 2 && (
            <DesignChapter key="ch-design" active={playingNow} />
          )}
          {activeIndex === 3 && <ScorecardChapter key="ch-scorecard" />}
        </div>
      </div>
    </section>
  );
}
