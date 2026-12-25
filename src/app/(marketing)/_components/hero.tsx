"use client";

import { ArrowUp, Check, ChevronDown, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useRef, useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { FIELD_LIMITS } from "@/lib/zod-schemas/create-interview";
import { HeroBackground } from "./hero-background";
import {
  HeroDashboard,
  SLASH_MODES,
  type SlashModeId,
} from "./roundzero-stage";

interface ComposerMode {
  id: SlashModeId;
  label: string;
  queryType: string;
  placeholder: string;
  trayLeft: string;
  trayRight: string;
  emptyHref?: string;
}

const COMPOSER_MODES: readonly ComposerMode[] = [
  {
    id: "voice-loop",
    label: "Technical",
    queryType: "technical",
    placeholder: "Role or topic for your next mock loop…",
    trayLeft: "Full-duplex voice",
    trayRight: "Live barge-in",
  },
  {
    id: "system-design",
    label: "System design",
    queryType: "system-design",
    placeholder: "Design a multi-region rate limiter for 120k req/s…",
    trayLeft: "Interactive canvas",
    trayRight: "Load simulation",
    emptyHref: "/dashboard/practice/design",
  },
  {
    id: "behavioral-star",
    label: "Behavioral",
    queryType: "behavioral",
    placeholder: "Leadership story, conflict, or outage postmortem…",
    trayLeft: "STAR rubric",
    trayRight: "Scored feedback",
  },
  {
    id: "live-code",
    label: "Coding",
    queryType: "coding",
    placeholder: "Algorithms walkthrough or data-structure prompt…",
    trayLeft: "Live code editor",
    trayRight: "Test walkthrough",
  },
] as const;

export function Hero() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [role, setRole] = useState("");
  const [activeId, setActiveId] = useState<SlashModeId>("voice-loop");

  const activeMode =
    COMPOSER_MODES.find((m) => m.id === activeId) ?? COMPOSER_MODES[0];
  const activeStageMode =
    SLASH_MODES.find((m) => m.id === activeId) ?? SLASH_MODES[0];

  const buildCreateHref = (mode: ComposerMode, value: string) => {
    const trimmed = value.trim().slice(0, FIELD_LIMITS.jobTitle.max);
    const params = new URLSearchParams({ type: mode.queryType });
    if (trimmed) {
      params.set("role", trimmed);
    }
    return `/dashboard/interview/create?${params.toString()}`;
  };

  const handleSelectMode = (mode: ComposerMode) => {
    setActiveId(mode.id);
    inputRef.current?.focus();
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = role.trim().slice(0, FIELD_LIMITS.jobTitle.max);
    if (!trimmed && activeMode.emptyHref) {
      router.push(activeMode.emptyHref);
      return;
    }
    router.push(buildCreateHref(activeMode, trimmed));
  };

  const resumeHref = buildCreateHref(activeMode, role);

  return (
    <section
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip bg-background pt-14 pb-18 sm:pt-18 sm:pb-24"
    >
      <HeroBackground />

      <div className="relative z-10 mx-auto w-full max-w-[1200px] px-4 sm:px-6">
        <div className="mx-auto max-w-[640px]">
          <div className="text-center">
            <h1
              id="hero-heading"
              className="hero-enter-1 text-balance font-medium tracking-[-0.036em] leading-[1.07] text-[clamp(2.25rem,1.3rem+2.8vw,3.45rem)] text-neutral-950 dark:text-white"
            >
              Practice interviews like the real loop.
            </h1>
            <p className="hero-enter-2 mx-auto mt-3.5 max-w-[46ch] text-pretty text-[15px] leading-[1.58] text-neutral-500 sm:text-[16.5px] dark:text-neutral-400">
              Full-duplex voice interviews with live barge-in, resume-grounded
              follow-ups, and a system design arena.
            </p>
          </div>

          {/* Nested tray composer inspired by clean-agent-chat-desktop & gpt-prompt-bar */}
          <form onSubmit={handleSubmit} className="hero-enter-2 mt-7">
            {/* Outer radius 22px, uniform 6px padding -> inner card 16px (concentric) */}
            <div className="rz-composer-shell rounded-[22px] bg-[#f3f3f1] p-[6px] dark:bg-[#1a1a1a]">
              <div className="rz-hero-prompt rounded-[16px] bg-white px-4 pt-3.5 pb-3 dark:bg-[#121212]">
                <label htmlFor="hero-role-input" className="sr-only">
                  Target interview role or topic
                </label>
                <input
                  ref={inputRef}
                  id="hero-role-input"
                  type="text"
                  autoComplete="off"
                  maxLength={FIELD_LIMITS.jobTitle.max}
                  value={role}
                  onChange={(e) =>
                    setRole(e.target.value.slice(0, FIELD_LIMITS.jobTitle.max))
                  }
                  placeholder={activeMode.placeholder}
                  className="rz-hero-input h-8 w-full bg-transparent text-[15px] leading-snug text-neutral-950 caret-primary placeholder:text-neutral-500 focus:outline-none dark:text-neutral-50 dark:placeholder:text-neutral-400"
                />

                <div className="mt-5 flex items-center justify-between gap-2">
                  {/* Left: quiet attach action */}
                  <Link
                    href={resumeHref}
                    className="rz-composer-tab inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2 text-[13px] font-medium text-neutral-500 hover:bg-black/[0.045] hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-neutral-400 dark:hover:bg-white/[0.07] dark:hover:text-neutral-100"
                  >
                    <Plus className="size-3.5 shrink-0" strokeWidth={1.85} />
                    <span>Resume</span>
                  </Link>

                  {/* Right: inline format selector and circular cobalt send */}
                  <div className="flex min-w-0 items-center gap-1">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          type="button"
                          className="rz-composer-tab inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-full px-2.5 text-[13px] font-medium whitespace-nowrap text-neutral-700 hover:bg-black/[0.045] hover:text-neutral-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-neutral-300 dark:hover:bg-white/[0.07] dark:hover:text-white"
                        >
                          <span>{activeMode.label}</span>
                          <ChevronDown
                            className="size-3.5 shrink-0 text-neutral-400 dark:text-neutral-500"
                            strokeWidth={1.85}
                          />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent
                        align="end"
                        sideOffset={8}
                        className="min-w-[180px] rounded-[12px] border-black/[0.08] bg-white p-1 shadow-[0_10px_30px_-10px_rgb(0_0_0/0.14)] dark:border-white/[0.1] dark:bg-[#1a1a1a] dark:shadow-[0_14px_36px_-10px_rgb(0_0_0/0.6)]"
                      >
                        {COMPOSER_MODES.map((item) => {
                          const selected = item.id === activeId;
                          return (
                            <DropdownMenuItem
                              key={item.id}
                              onSelect={() => handleSelectMode(item)}
                              className="flex cursor-pointer items-center justify-between gap-3 rounded-[8px] px-2.5 py-1.5 text-[13px] font-medium"
                            >
                              <span>{item.label}</span>
                              {selected ? (
                                <Check
                                  className="size-3.5 text-primary dark:text-[#60a5fa]"
                                  strokeWidth={2}
                                />
                              ) : null}
                            </DropdownMenuItem>
                          );
                        })}
                      </DropdownMenuContent>
                    </DropdownMenu>

                    <button
                      type="submit"
                      aria-label={
                        role.trim()
                          ? `Start ${activeMode.label.toLowerCase()} loop for ${role.trim()}`
                          : `Start ${activeMode.label.toLowerCase()} loop`
                      }
                      className="btn-tactile-primary button-press-motion ms-0.5 inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <ArrowUp className="size-4" strokeWidth={2.1} />
                    </button>
                  </div>
                </div>
              </div>

              {/* Quiet docked footer strip showing live mode context */}
              <div className="flex items-center justify-between gap-3 px-3 pt-2 pb-1.5 text-[12px] text-neutral-500 dark:text-neutral-400">
                <span className="inline-flex min-w-0 items-center gap-2 truncate">
                  <span
                    aria-hidden="true"
                    className="size-1.5 shrink-0 rounded-full bg-primary dark:bg-accent-400"
                  />
                  <span className="truncate">{activeMode.trayLeft}</span>
                </span>
                <span className="shrink-0 text-neutral-600 dark:text-neutral-400">
                  {activeMode.trayRight}
                </span>
              </div>
            </div>
          </form>

          {/* Quiet centered mode presets directly below (intuned-style symmetry) */}
          <div
            role="tablist"
            aria-label="Interview formats"
            className="hero-enter-3 mt-3.5 flex flex-wrap items-center justify-center gap-1.5"
          >
            {COMPOSER_MODES.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleSelectMode(item)}
                  className={cn(
                    "rz-composer-tab inline-flex h-7.5 cursor-pointer items-center rounded-[8px] px-3 text-[12.5px] font-medium whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                    isActive
                      ? "bg-black/[0.06] text-neutral-950 dark:bg-white/[0.09] dark:text-white"
                      : "bg-transparent text-neutral-500 hover:bg-black/[0.035] hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/[0.05] dark:hover:text-neutral-100",
                  )}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Full-width RoundZero dashboard preview */}
        <div className="hero-enter-3 mt-9 sm:mt-11">
          <HeroDashboard mode={activeStageMode} />
        </div>
      </div>
    </section>
  );
}
