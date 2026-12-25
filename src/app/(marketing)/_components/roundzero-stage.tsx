"use client";

import {
  Activity,
  ChevronRight,
  Clock,
  Code2,
  LayoutGrid,
  Network,
  Plus,
  Search,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { RoundZeroLogoIcon } from "./brand-mark";
import { DitherAvatar } from "./dither-avatar";
import "./roundzero-stage.css";

export type SlashModeId =
  | "voice-loop"
  | "system-design"
  | "behavioral-star"
  | "resume-drill"
  | "live-code";

export interface SlashMode {
  id: SlashModeId;
  slash: string;
  rolePreset: string;
  placeholder: string;
  statusLabel: string;
  cta: string;
  href: string;
}

export const SLASH_MODES: readonly SlashMode[] = [
  {
    id: "voice-loop",
    slash: "voice-loop",
    rolePreset: "Senior Backend Engineer",
    placeholder: "Start a mock loop for Senior Backend Engineer…",
    statusLabel: "~850 ms P50",
    cta: "Run voice loop",
    href: "/dashboard/interview/create?role=Senior%20Backend%20Engineer",
  },
  {
    id: "system-design",
    slash: "system-design",
    rolePreset: "Distributed Rate Limiter",
    placeholder: "Design a multi-region rate limiter for 120k req/s…",
    statusLabel: "100K RPS",
    cta: "Open arena",
    href: "/dashboard/practice/design",
  },
  {
    id: "behavioral-star",
    slash: "behavioral-star",
    rolePreset: "Engineering Leadership",
    placeholder: "Practice a conflict or ownership story scored on STAR…",
    statusLabel: "STAR 89 / 100",
    cta: "Practice STAR",
    href: "/dashboard/interview/create?role=Engineering%20Leadership",
  },
  {
    id: "resume-drill",
    slash: "resume-drill",
    rolePreset: "Staff Frontend Engineer",
    placeholder: "Paste a target role or upload your PDF resume…",
    statusLabel: "PDF tailored",
    cta: "Drill resume",
    href: "/dashboard/interview/create?role=Staff%20Frontend%20Engineer",
  },
  {
    id: "live-code",
    slash: "live-code",
    rolePreset: "Algorithms & Walkthrough",
    placeholder: "Solve a coding prompt out loud while explaining invariants…",
    statusLabel: "3/3 tests pass",
    cta: "Start coding",
    href: "/dashboard/interview/create?role=Algorithms%20Walkthrough",
  },
] as const;

type PreviewTab = "overview" | "history" | "analytics" | "design";

function mapModeToTab(modeId: SlashModeId): PreviewTab {
  if (modeId === "system-design") return "design";
  if (modeId === "behavioral-star" || modeId === "resume-drill")
    return "history";
  if (modeId === "live-code") return "analytics";
  return "overview";
}

function RoundedSidebarGlyph() {
  return (
    <svg
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
      className="size-3.5"
    >
      <rect
        x="2"
        y="3"
        width="14"
        height="12"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M6.75 3.75v10.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

const NAV_ITEMS: ReadonlyArray<{
  id: PreviewTab;
  label: string;
  icon: typeof LayoutGrid;
}> = [
  { id: "overview", label: "Overview", icon: LayoutGrid },
  { id: "history", label: "History", icon: Clock },
  { id: "analytics", label: "Analytics", icon: Activity },
  { id: "design", label: "System design", icon: Network },
];

const METRICS = [
  { label: "Total sessions", value: "18", sub: "Last 30 days" },
  {
    label: "Average score",
    value: "84",
    unit: "/ 100",
    sub: "Completed loops",
  },
  { label: "Completion rate", value: "89", unit: "%", sub: "16 completed" },
  { label: "Practice time", value: "6.7h", sub: "22 min avg" },
] as const;

/* Deterministic 12-week cadence matrix (0 = empty, 1..4 = cobalt intensity) */
const CADENCE_WEEKS: ReadonlyArray<ReadonlyArray<number>> = [
  [0, 1, 0, 2, 0, 0, 1],
  [1, 0, 2, 1, 0, 1, 0],
  [0, 2, 3, 0, 1, 0, 0],
  [2, 1, 0, 2, 3, 0, 1],
  [0, 0, 2, 1, 2, 1, 0],
  [1, 3, 2, 0, 1, 2, 0],
  [2, 2, 4, 2, 1, 0, 1],
  [0, 1, 2, 3, 2, 0, 0],
  [1, 2, 3, 1, 4, 1, 0],
  [2, 1, 2, 3, 2, 1, 1],
  [1, 3, 4, 2, 3, 0, 0],
  [2, 3, 2, 4, 3, 1, 0],
];

const CADENCE_CELL_CLASS = [
  "bg-black/[0.045] dark:bg-white/[0.06]",
  "bg-[#dbeafe] dark:bg-[#1e3a8a]/65",
  "bg-[#93c5fd] dark:bg-[#1d4ed8]/80",
  "bg-[#3b82f6] dark:bg-[#2563eb]",
  "bg-[#155dfc] dark:bg-[#3b82f6]",
] as const;

const RECENT_SESSIONS = [
  {
    id: "r1",
    role: "Senior backend engineer",
    type: "Technical",
    duration: "24 min",
    when: "2 hours ago",
    status: "Completed",
    dot: "bg-emerald-500",
    score: 88,
    icon: Code2,
  },
  {
    id: "r2",
    role: "Distributed rate limiter",
    type: "System design",
    duration: "38 min",
    when: "Yesterday",
    status: "Completed",
    dot: "bg-emerald-500",
    score: 84,
    icon: Network,
  },
  {
    id: "r3",
    role: "Staff frontend engineer",
    type: "Behavioral",
    duration: "16 min",
    when: "3 days ago",
    status: "In progress",
    dot: "bg-amber-500",
    score: null,
    icon: Users,
  },
  {
    id: "r4",
    role: "Platform infrastructure",
    type: "Technical",
    duration: "28 min",
    when: "5 days ago",
    status: "Completed",
    dot: "bg-emerald-500",
    score: 79,
    icon: Code2,
  },
] as const;

const SKILL_BARS = [
  { label: "Problem solving", score: 88 },
  { label: "System design", score: 84 },
  { label: "Communication", score: 81 },
  { label: "Time management", score: 78 },
] as const;

const DESIGN_PROMPTS = [
  {
    id: "p1",
    title: "Distributed Key-Value Store",
    difficulty: "Hard",
    dot: "bg-rose-500",
    meta: "Data · Senior",
    summary:
      "Consistent hashing, quorum reads/writes, and failure detection across regions.",
    tags: ["Consistent hashing", "LSM-trees", "Gossip"],
  },
  {
    id: "p2",
    title: "Global Rate Limiter",
    difficulty: "Medium",
    dot: "bg-amber-500",
    meta: "Platform · Mid",
    summary:
      "Low-latency sliding window enforcement across edge POPs with Redis sync.",
    tags: ["Token bucket", "Redis", "Edge"],
  },
  {
    id: "p3",
    title: "Realtime Notification Hub",
    difficulty: "Medium",
    dot: "bg-amber-500",
    meta: "Messaging · Senior",
    summary:
      "Fan-out queues, delivery retries, deduplication, and per-user preferences.",
    tags: ["Queues", "WebSockets", "DLQ"],
  },
  {
    id: "p4",
    title: "URL Shortener & Analytics",
    difficulty: "Easy",
    dot: "bg-emerald-500",
    meta: "Data · Junior",
    summary:
      "Base62 key generation, cache-aside redirects, and async click aggregation.",
    tags: ["Base62", "Caching", "TTL"],
  },
] as const;

const TREND_POINTS = [
  { x: 0, y: 82 },
  { x: 18, y: 74 },
  { x: 36, y: 66 },
  { x: 54, y: 58 },
  { x: 72, y: 46 },
  { x: 86, y: 38 },
  { x: 100, y: 26 },
] as const;

/**
 * Full-width minimalist replica of the actual redesigned RoundZero dashboard.
 * Seamlessly matches light mode (#ffffff / #f7f7f5) and dark mode (#0a0a0a / #101010).
 */
export function HeroDashboard({ mode }: { mode: SlashMode }) {
  const [prevModeId, setPrevModeId] = useState<SlashModeId>(mode.id);
  const [activeTab, setActiveTab] = useState<PreviewTab>(() =>
    mapModeToTab(mode.id),
  );

  if (mode.id !== prevModeId) {
    setPrevModeId(mode.id);
    setActiveTab(mapModeToTab(mode.id));
  }

  const currentNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label ?? "Overview";

  const trendPolyline = TREND_POINTS.map((p) => `${p.x},${p.y}`).join(" ");
  const trendArea = `M0,100 L${TREND_POINTS.map((p) => `${p.x},${p.y}`).join(" L")} L100,100 Z`;

  return (
    <div className="mx-auto w-full max-w-[1140px] text-start">
      {/* Real RoundZero outer shell (fixed height so tab switches never shift the hero) */}
      <div className="flex h-[580px] flex-col overflow-hidden rounded-[18px] border border-black/[0.08] bg-[#f7f7f5] p-0 shadow-[0_30px_80px_-38px_rgb(0_0_0/0.16),0_2px_8px_-2px_rgb(0_0_0/0.04)] sm:h-[620px] md:h-[668px] md:flex-row md:p-2 md:gap-0 dark:border-white/[0.09] dark:bg-[#101010] dark:shadow-none">
        {/* Real AppSidebar replica */}
        <aside className="hidden w-[204px] shrink-0 flex-col justify-between px-2.5 py-2.5 md:flex">
          <div>
            <div className="flex h-8 items-center gap-2 px-1.5">
              <RoundZeroLogoIcon className="size-5.5 shrink-0 rounded-[6px]" />
              <span className="text-[14px] font-semibold tracking-[-0.02em] text-foreground">
                RoundZero
              </span>
            </div>

            <div className="pt-2.5 pb-3">
              <Link
                href={mode.href}
                className="btn-tactile-primary button-press-motion flex h-8 w-full items-center justify-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium whitespace-nowrap"
              >
                <Plus className="size-3.5 shrink-0" strokeWidth={2.2} />
                <span>New interview</span>
              </Link>
            </div>

            <nav
              aria-label="Dashboard preview navigation"
              className="space-y-0.5"
            >
              {NAV_ITEMS.slice(0, 3).map((item) => {
                const active = activeTab === item.id;
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[8px] px-2 text-start text-[13px] transition-colors",
                      active
                        ? "bg-black/[0.065] font-medium text-foreground dark:bg-white/[0.1] dark:text-white"
                        : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-3.5 shrink-0",
                        active ? "text-foreground" : "text-muted-foreground",
                      )}
                      strokeWidth={active ? 1.9 : 1.65}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}

              <div className="pt-3">
                {NAV_ITEMS.slice(3).map((item) => {
                  const active = activeTab === item.id;
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={cn(
                        "flex h-8 w-full cursor-pointer items-center gap-2 rounded-[8px] px-2 text-start text-[13px] transition-colors",
                        active
                          ? "bg-black/[0.065] font-medium text-foreground dark:bg-white/[0.1] dark:text-white"
                          : "text-muted-foreground hover:bg-black/[0.04] hover:text-foreground dark:hover:bg-white/[0.06]",
                      )}
                    >
                      <Icon
                        className={cn(
                          "size-3.5 shrink-0",
                          active ? "text-foreground" : "text-muted-foreground",
                        )}
                        strokeWidth={active ? 1.9 : 1.65}
                      />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          <div className="space-y-1.5 pt-4">
            <div className="rounded-[10px] bg-black/[0.035] px-2.5 py-2 dark:bg-white/[0.045]">
              <div className="flex items-center justify-between text-[12px] font-medium text-foreground">
                <span>Pro plan</span>
                <span className="tabular-nums text-muted-foreground">
                  12 / 30
                </span>
              </div>
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-white/[0.12]">
                <div className="h-full w-2/5 rounded-full bg-primary" />
              </div>
            </div>

            <div className="flex items-center gap-2 rounded-[8px] px-1.5 py-1.5">
              <DitherAvatar seed="maya@roundzero.dev" size={26} />
              <div className="min-w-0 leading-tight">
                <p className="truncate text-[12.5px] font-medium text-foreground">
                  Maya Patel
                </p>
                <p className="truncate text-[11px] text-muted-foreground">
                  maya@roundzero.dev
                </p>
              </div>
            </div>
          </div>
        </aside>

        {/* Real SidebarInset main frame */}
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-background md:rounded-[12px] md:border md:border-border/70">
          {/* Compact real DashboardHeader replica */}
          <div className="flex h-11 shrink-0 items-center gap-2.5 border-b border-border/60 px-4">
            <span className="inline-flex size-6 items-center justify-center rounded-[6px] text-muted-foreground">
              <RoundedSidebarGlyph />
            </span>
            <span className="text-[13px] font-medium text-foreground">
              {currentNavLabel}
            </span>

            {/* Mobile inline tab pills */}
            <div className="ms-2 flex items-center gap-1 md:hidden">
              {NAV_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={cn(
                      "cursor-pointer rounded-[6px] px-2 py-0.5 text-[11.5px] font-medium transition-colors",
                      active
                        ? "bg-muted text-foreground"
                        : "text-muted-foreground",
                    )}
                  >
                    {item.id === "design" ? "Design" : item.label}
                  </button>
                );
              })}
            </div>

            <div className="ms-auto hidden h-7 w-48 items-center justify-between gap-2 rounded-[8px] border border-black/[0.08] bg-black/[0.025] ps-2 pe-1.5 text-[11.5px] text-muted-foreground sm:flex dark:border-white/[0.09] dark:bg-white/[0.035]">
              <span className="flex items-center gap-1.5 truncate">
                <Search className="size-3 shrink-0" strokeWidth={1.75} />
                <span className="truncate">Search or jump to...</span>
              </span>
              <kbd className="inline-flex h-4.5 items-center rounded-[4px] bg-black/[0.055] px-1 font-sans text-[10px] font-medium leading-none dark:bg-white/[0.09]">
                ⌘K
              </kbd>
            </div>
          </div>

          {/* Active dashboard screen */}
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {activeTab === "overview" ? (
              <div key="tab-overview" className="rz-dash-fade space-y-5">
                {/* WelcomeHeader replica */}
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-[20px] font-semibold tracking-[-0.025em] text-foreground">
                      Good morning, Maya
                    </div>
                    <p className="text-[12.5px] text-muted-foreground tabular-nums">
                      16 completed interviews · 6h 40m practiced
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab("history")}
                      className="btn-tactile-outline button-press-motion inline-flex h-8 cursor-pointer items-center rounded-[8px] px-3 text-[12px] font-medium"
                    >
                      View history
                    </button>
                    <Link
                      href={mode.href}
                      className="btn-tactile-primary button-press-motion inline-flex h-8 items-center rounded-[8px] px-3 text-[12px] font-medium"
                    >
                      Start interview
                    </Link>
                  </div>
                </div>

                {/* Hairline-divided 4-column metric bar */}
                <div className="grid grid-cols-2 divide-y divide-border/70 overflow-hidden rounded-[14px] border border-border/80 bg-card sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                  {METRICS.map((metric) => (
                    <div key={metric.label} className="px-4 py-3.5">
                      <p className="text-[12px] text-muted-foreground">
                        {metric.label}
                      </p>
                      <div className="mt-1 flex items-baseline gap-1 tabular-nums">
                        <span className="text-[22px] font-semibold tracking-[-0.025em] text-foreground">
                          {metric.value}
                        </span>
                        {"unit" in metric ? (
                          <span className="text-[12px] text-muted-foreground">
                            {metric.unit}
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-0.5 text-[11px] text-muted-foreground">
                        {metric.sub}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Bottom split: Recent interviews + Skill progress & cadence */}
                <div className="grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
                  <div className="overflow-hidden rounded-[14px] border border-border/80 bg-card">
                    <div className="flex items-center justify-between border-b border-border/60 px-4 py-2.5">
                      <span className="text-[13px] font-semibold text-foreground">
                        Recent interviews
                      </span>
                      <button
                        type="button"
                        onClick={() => setActiveTab("history")}
                        className="cursor-pointer text-[12px] font-medium text-muted-foreground transition-colors hover:text-foreground"
                      >
                        View all
                      </button>
                    </div>
                    <div className="divide-y divide-border/60">
                      {RECENT_SESSIONS.slice(0, 3).map((item) => {
                        const Icon = item.icon;
                        return (
                          <div
                            key={item.id}
                            className="flex items-center justify-between gap-3 px-4 py-3"
                          >
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f4f4f2] text-foreground/70 dark:bg-[#1b1b1b] dark:text-neutral-300">
                                <Icon className="size-3.5" strokeWidth={1.7} />
                              </span>
                              <div className="min-w-0">
                                <p className="truncate text-[13px] font-medium text-foreground">
                                  {item.role}
                                </p>
                                <p className="truncate text-[11.5px] text-muted-foreground tabular-nums">
                                  {item.type} · {item.duration} · {item.when}
                                </p>
                              </div>
                            </div>
                            <div className="shrink-0 text-end tabular-nums">
                              {item.score !== null ? (
                                <span className="text-[13px] font-medium text-foreground">
                                  {item.score}
                                  <span className="ms-0.5 text-[11px] font-normal text-muted-foreground">
                                    / 100
                                  </span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-foreground/85">
                                  <span
                                    className={cn(
                                      "size-1.5 rounded-full",
                                      item.dot,
                                    )}
                                  />
                                  {item.status}
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-4">
                    {/* Practice cadence mini heatmap */}
                    <div className="rounded-[14px] border border-border/80 bg-card p-4">
                      <div className="mb-2.5 flex items-center justify-between text-[12px]">
                        <span className="font-semibold text-foreground">
                          Practice cadence
                        </span>
                        <span className="text-muted-foreground">12 weeks</span>
                      </div>
                      <div className="grid grid-cols-12 gap-1">
                        {CADENCE_WEEKS.map((week, wIdx) => (
                          <div
                            key={`wk-${wIdx}-${week.join("")}`}
                            className="flex flex-col gap-1"
                          >
                            {week.map((level, dIdx) => (
                              <span
                                key={`d-${wIdx}-${dIdx}-${level}`}
                                className={cn(
                                  "aspect-square w-full rounded-[3px]",
                                  CADENCE_CELL_CLASS[level] ??
                                    CADENCE_CELL_CLASS[0],
                                )}
                              />
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Skill progress */}
                    <div className="rounded-[14px] border border-border/80 bg-card p-4">
                      <div className="mb-3 flex items-center justify-between text-[12px]">
                        <span className="font-semibold text-foreground">
                          Skill progress
                        </span>
                        <span className="text-muted-foreground tabular-nums">
                          Avg 84 / 100
                        </span>
                      </div>
                      <div className="space-y-2.5">
                        {SKILL_BARS.slice(0, 3).map((skill, idx) => (
                          <div key={skill.label} className="space-y-1">
                            <div className="flex items-center justify-between text-[11.5px]">
                              <span className="text-muted-foreground">
                                {skill.label}
                              </span>
                              <span className="font-medium text-foreground tabular-nums">
                                {skill.score}
                              </span>
                            </div>
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                              <div
                                className={cn(
                                  "h-full rounded-full",
                                  idx === 0 ? "bg-primary" : "bg-foreground/70",
                                )}
                                style={{ width: `${skill.score}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "history" ? (
              <div key="tab-history" className="rz-dash-fade space-y-4">
                <div className="space-y-0.5">
                  <div className="text-[20px] font-semibold tracking-[-0.025em] text-foreground">
                    History
                  </div>
                  <p className="text-[12.5px] text-muted-foreground">
                    Past interviews and scorecards across every format.
                  </p>
                </div>

                <div className="overflow-hidden rounded-[14px] border border-border/80 bg-card">
                  <div className="hidden grid-cols-[minmax(0,1.6fr)_120px_84px_76px] items-center gap-3 border-b border-border/60 px-4 py-2 text-[11.5px] font-medium text-muted-foreground sm:grid">
                    <span>Session</span>
                    <span>Status</span>
                    <span className="text-end">Score</span>
                    <span className="text-end">Action</span>
                  </div>
                  <div className="divide-y divide-border/60">
                    {RECENT_SESSIONS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <div
                          key={item.id}
                          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:grid-cols-[minmax(0,1.6fr)_120px_84px_76px]"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-[#f4f4f2] text-foreground/70 dark:bg-[#1b1b1b] dark:text-neutral-300">
                              <Icon className="size-3.5" strokeWidth={1.7} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-[13px] font-medium text-foreground">
                                {item.role}
                              </p>
                              <p className="truncate text-[11.5px] text-muted-foreground tabular-nums">
                                {item.type} · {item.duration} · {item.when}
                              </p>
                            </div>
                          </div>

                          <div className="hidden items-center gap-1.5 sm:flex">
                            <span
                              className={cn(
                                "size-1.5 shrink-0 rounded-full",
                                item.dot,
                              )}
                            />
                            <span className="text-[12px] font-medium text-foreground/90">
                              {item.status}
                            </span>
                          </div>

                          <div className="text-end tabular-nums">
                            {item.score !== null ? (
                              <span className="text-[13px] font-medium text-foreground">
                                {item.score}
                                <span className="ms-0.5 text-[11px] font-normal text-muted-foreground">
                                  / 100
                                </span>
                              </span>
                            ) : (
                              <span className="text-[12px] text-muted-foreground">
                                —
                              </span>
                            )}
                          </div>

                          <div className="hidden justify-end sm:flex">
                            <span
                              className={cn(
                                "inline-flex items-center gap-0.5 text-[12px] font-medium",
                                item.score !== null
                                  ? "text-muted-foreground"
                                  : "text-primary dark:text-[#60a5fa]",
                              )}
                            >
                              {item.score !== null ? "Report" : "Resume"}
                              <ChevronRight className="size-3" />
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "analytics" ? (
              <div key="tab-analytics" className="rz-dash-fade space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="text-[20px] font-semibold tracking-[-0.025em] text-foreground">
                      Analytics
                    </div>
                    <p className="text-[12.5px] text-muted-foreground">
                      Score trajectory and skill balance across the last 30
                      days.
                    </p>
                  </div>
                  <div className="inline-flex rounded-[8px] bg-muted p-0.5 text-[11.5px] font-medium">
                    <span className="px-2 py-1 text-muted-foreground">7d</span>
                    <span className="rounded-[6px] bg-background px-2 py-1 text-foreground shadow-[var(--surface-ring)]">
                      30d
                    </span>
                    <span className="px-2 py-1 text-muted-foreground">90d</span>
                  </div>
                </div>

                <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
                  <div className="rounded-[14px] border border-border/80 bg-card p-4">
                    <div className="mb-3 flex items-baseline justify-between">
                      <div>
                        <p className="text-[12px] text-muted-foreground">
                          Score trend
                        </p>
                        <p className="mt-0.5 text-[22px] font-semibold tracking-[-0.025em] text-foreground tabular-nums">
                          84{" "}
                          <span className="text-[12px] font-normal text-muted-foreground">
                            / 100 avg
                          </span>
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-foreground tabular-nums">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                        +14 pts
                      </span>
                    </div>

                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      className="h-[170px] w-full overflow-visible"
                      aria-hidden="true"
                    >
                      <defs>
                        <linearGradient
                          id="rz-trend-fill"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="var(--primary)"
                            stopOpacity="0.18"
                          />
                          <stop
                            offset="100%"
                            stopColor="var(--primary)"
                            stopOpacity="0"
                          />
                        </linearGradient>
                      </defs>
                      {[25, 50, 75].map((y) => (
                        <line
                          key={y}
                          x1="0"
                          y1={y}
                          x2="100"
                          y2={y}
                          stroke="var(--border)"
                          strokeWidth="0.6"
                        />
                      ))}
                      <path d={trendArea} fill="url(#rz-trend-fill)" />
                      <polyline
                        points={trendPolyline}
                        fill="none"
                        stroke="var(--primary)"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        vectorEffect="non-scaling-stroke"
                      />
                    </svg>
                  </div>

                  <div className="rounded-[14px] border border-border/80 bg-card p-4">
                    <p className="mb-3 text-[13px] font-semibold text-foreground">
                      Category scores
                    </p>
                    <div className="space-y-3.5">
                      {SKILL_BARS.map((skill, idx) => (
                        <div key={skill.label} className="space-y-1.5">
                          <div className="flex justify-between text-[12px]">
                            <span className="text-muted-foreground">
                              {skill.label}
                            </span>
                            <span className="font-medium text-foreground tabular-nums">
                              {skill.score}
                            </span>
                          </div>
                          <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
                            <div
                              className={cn(
                                "h-full rounded-full",
                                idx === 0 ? "bg-primary" : "bg-foreground/75",
                              )}
                              style={{ width: `${skill.score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ) : null}

            {activeTab === "design" ? (
              <div key="tab-design" className="rz-dash-fade space-y-4">
                <div className="space-y-0.5">
                  <div className="text-[20px] font-semibold tracking-[-0.025em] text-foreground">
                    System design
                  </div>
                  <p className="text-[12.5px] text-muted-foreground">
                    Architecture prompts with requirements, canvas workspace,
                    and load checks.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {DESIGN_PROMPTS.map((prompt) => (
                    <div
                      key={prompt.id}
                      className="flex flex-col rounded-[14px] border border-border/80 bg-card p-4"
                    >
                      <div className="flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
                        <span
                          className={cn("size-1.5 rounded-full", prompt.dot)}
                        />
                        <span className="font-medium text-foreground">
                          {prompt.difficulty}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{prompt.meta}</span>
                      </div>
                      <p className="mt-2 text-[14.5px] font-medium tracking-[-0.015em] text-foreground">
                        {prompt.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-muted-foreground">
                        {prompt.summary}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {prompt.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
