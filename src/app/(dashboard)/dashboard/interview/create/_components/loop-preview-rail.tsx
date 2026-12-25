"use client";

import { ArrowRight, Check, Loader2 } from "lucide-react";
import { DitherAvatar } from "@/app/(marketing)/_components/dither-avatar";
import { cn } from "@/lib/utils";
import {
  buildSamplePrompt,
  type ExperienceLevelValue,
  getExperienceMeta,
  getFormatMeta,
  type InterviewFormatValue,
} from "./config";

const WAVE_BARS = [
  10, 18, 28, 16, 34, 24, 14, 30, 38, 22, 16, 32, 20, 14, 26, 18, 10,
] as const;

interface LoopPreviewRailProps {
  type: InterviewFormatValue | undefined;
  includeDSA: boolean;
  jobTitle: string;
  techStack: string;
  experienceLevel: ExperienceLevelValue | undefined;
  companyName: string;
  hasRole: boolean;
  hasResume: boolean;
  resumeLabel: string | null;
  creditsLabel: string | null;
  isCreating: boolean;
  isParsing: boolean;
  canSubmit: boolean;
}

export function LoopPreviewRail({
  type,
  includeDSA,
  jobTitle,
  techStack,
  experienceLevel,
  companyName,
  hasRole,
  hasResume,
  resumeLabel,
  creditsLabel,
  isCreating,
  isParsing,
  canSubmit,
}: LoopPreviewRailProps) {
  const formatMeta = getFormatMeta(type);
  const experienceMeta = getExperienceMeta(experienceLevel);
  const samplePrompt = buildSamplePrompt({
    type,
    includeDSA,
    jobTitle,
    techStack,
    experienceLevel,
    companyName,
  });

  const avatarSeed = `${type ?? "TECHNICAL"}-${companyName || "roundzero"}`;

  return (
    <aside
      aria-label="Session preview and launch"
      className="min-w-0 space-y-4 lg:sticky lg:top-8"
    >
      {/* Concentric outer frame (18px - 8px padding = 10px inner card) */}
      <div className="min-w-0 rounded-[18px] bg-[#f4f4f2] p-2 dark:bg-[#141414]">
        <div className="min-w-0 overflow-hidden rounded-[10px] bg-[#121212] p-5 text-white dark:bg-[#0c0c0c]">
          {/* Interviewer header */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <DitherAvatar seed={avatarSeed} size={28} />
              <div className="min-w-0">
                <p className="truncate text-[13px] font-medium text-white">
                  {formatMeta.loopLabel}
                </p>
                <p className="truncate text-[11.5px] text-neutral-400">
                  {experienceMeta.label}
                  {companyName.trim() ? ` · ${companyName.trim()}` : ""}
                  {type === "TECHNICAL" && includeDSA ? " · DSA" : ""}
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/[0.08] px-2 py-0.5 text-[11px] font-medium text-neutral-300">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  canSubmit ? "bg-emerald-400" : "bg-neutral-500",
                )}
              />
              {canSubmit ? "Ready" : "Draft"}
            </span>
          </div>

          {/* Sample opening prompt */}
          <div className="mt-5 min-w-0">
            <p className="text-[11.5px] text-neutral-400">
              Sample opening prompt
            </p>
            <p className="mt-1.5 min-w-0 break-words text-pretty text-[14px] font-normal leading-[1.52] tracking-[-0.01em] text-neutral-100 [overflow-wrap:anywhere]">
              &ldquo;{samplePrompt}&rdquo;
            </p>
          </div>

          {/* Calm voice motif */}
          <div
            aria-hidden="true"
            className="mt-6 flex h-10 items-center gap-[5px] border-t border-white/[0.08] pt-4"
          >
            {WAVE_BARS.map((height, idx) => (
              <span
                key={`${idx}-${height}`}
                className={cn(
                  "w-[3px] rounded-full transition-colors duration-200",
                  idx >= 4 && idx <= 11 ? "bg-[#3b82f6]" : "bg-white/[0.2]",
                )}
                style={{ height: `${Math.round(height * 0.62)}px` }}
              />
            ))}
            <span className="ms-auto text-[11.5px] tabular-nums text-neutral-500">
              Voice · Live
            </span>
          </div>
        </div>

        {/* Quiet 2-item launch readiness list inside the matte well */}
        <div className="space-y-2 px-3 pt-3.5 pb-2">
          <div className="flex items-center justify-between gap-2 text-[12.5px]">
            <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
              <span
                className={cn(
                  "inline-flex size-4 shrink-0 items-center justify-center rounded-full transition-colors",
                  hasRole
                    ? "bg-emerald-600 text-white dark:bg-emerald-500"
                    : "bg-black/[0.08] dark:bg-white/[0.12]",
                )}
              >
                {hasRole && <Check className="size-2.5" strokeWidth={2.75} />}
              </span>
              <span className="truncate">Target role</span>
            </span>
            <span
              title={hasRole ? jobTitle.trim() : undefined}
              className={cn(
                "min-w-0 max-w-[140px] truncate font-medium",
                hasRole ? "text-foreground" : "text-muted-foreground/80",
              )}
            >
              {hasRole ? jobTitle.trim() : "Required"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 text-[12.5px]">
            <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
              <span
                className={cn(
                  "inline-flex size-4 shrink-0 items-center justify-center rounded-full transition-colors",
                  hasResume
                    ? "bg-emerald-600 text-white dark:bg-emerald-500"
                    : "bg-black/[0.08] dark:bg-white/[0.12]",
                )}
              >
                {hasResume && <Check className="size-2.5" strokeWidth={2.75} />}
              </span>
              <span className="truncate">Resume</span>
            </span>
            <span
              title={hasResume && resumeLabel ? resumeLabel : undefined}
              className={cn(
                "max-w-[140px] truncate font-medium",
                hasResume ? "text-foreground" : "text-muted-foreground/80",
              )}
            >
              {hasResume ? resumeLabel || "Attached" : "Required"}
            </span>
          </div>
        </div>
      </div>

      {/* Single primary action matching DOM & visual reading order */}
      <div className="space-y-2.5">
        <button
          type="submit"
          disabled={!canSubmit || isCreating || isParsing}
          className="btn-tactile-primary button-press-motion flex h-10 w-full cursor-pointer items-center justify-center gap-2 rounded-[10px] ps-4 pe-3.5 text-[13.5px] font-medium disabled:cursor-not-allowed"
        >
          {isCreating ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              Starting session...
            </>
          ) : isParsing ? (
            <>
              <Loader2 className="size-4 animate-spin" strokeWidth={2} />
              Reading resume...
            </>
          ) : (
            <>
              Continue to microphone check
              <ArrowRight className="size-4" strokeWidth={1.85} />
            </>
          )}
        </button>

        {creditsLabel && (
          <p className="text-center text-[12px] tabular-nums text-muted-foreground">
            {creditsLabel}
          </p>
        )}
      </div>
    </aside>
  );
}
