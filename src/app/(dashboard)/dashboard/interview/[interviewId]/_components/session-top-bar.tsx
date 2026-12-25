"use client";

import { AlertTriangle, ArrowLeft, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { memo } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { ConnectionState } from "../_hooks/use-interview-media";

const TYPE_LABEL: Record<string, string> = {
  TECHNICAL: "Technical",
  BEHAVIORAL: "Behavioral",
  SYSTEM_DESIGN: "System design",
};

type ActivityTone = "recording" | "live" | "thinking" | "warn" | "error";

interface Activity {
  label: string;
  announcement: string;
  tone: ActivityTone;
}

function deriveActivity({
  connectionState,
  isPlaying,
  isResponding,
  isRecording,
}: {
  connectionState: ConnectionState;
  isPlaying: boolean;
  isResponding: boolean;
  isRecording: boolean;
}): Activity {
  if (connectionState === "failed") {
    return {
      label: "Mic offline",
      announcement: "Microphone is offline",
      tone: "error",
    };
  }

  if (connectionState === "connecting") {
    return {
      label: "Connecting",
      announcement: "Connecting the microphone",
      tone: "warn",
    };
  }

  if (connectionState === "disconnected") {
    return {
      label: "Mic off",
      announcement: "Microphone is not connected",
      tone: "warn",
    };
  }

  if (isPlaying) {
    return {
      label: "Speaking",
      announcement: "The interviewer is speaking",
      tone: "live",
    };
  }

  if (isResponding) {
    return {
      label: "Thinking",
      announcement: "The interviewer is thinking",
      tone: "thinking",
    };
  }

  if (isRecording) {
    return {
      label: "Listening",
      announcement: "Listening — your microphone is live",
      tone: "recording",
    };
  }

  return {
    label: "Muted",
    announcement: "Your microphone is muted",
    tone: "thinking",
  };
}

const SEGMENT_KEYS = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"];

const ACTIVITY_DOT: Record<ActivityTone, { dot: string; ping?: boolean }> = {
  recording: { dot: "bg-primary", ping: true },
  live: { dot: "bg-emerald-500" },
  thinking: { dot: "bg-muted-foreground/50" },
  warn: { dot: "bg-amber-500" },
  error: { dot: "bg-rose-500" },
};

interface SessionTopBarProps {
  jobTitle: string;
  interviewType: string;
  techStack: string[];
  phase: string;
  questionsAnswered: number;
  totalQuestions: number;
  elapsed: string;
  connectionState: ConnectionState;
  isPlaying: boolean;
  isResponding: boolean;
  isRecording: boolean;
}

export const SessionTopBar = memo(function SessionTopBar({
  jobTitle,
  interviewType,
  techStack,
  phase,
  questionsAnswered,
  totalQuestions,
  elapsed,
  connectionState,
  isPlaying,
  isResponding,
  isRecording,
}: SessionTopBarProps) {
  const router = useRouter();

  const activity = deriveActivity({
    connectionState,
    isPlaying,
    isResponding,
    isRecording,
  });

  const subtitle = [TYPE_LABEL[interviewType] ?? interviewType, ...techStack]
    .filter(Boolean)
    .join(" · ");

  const dotStyle = ACTIVITY_DOT[activity.tone];

  return (
    <header className="flex h-12 shrink-0 items-center gap-3 border-b border-border/70 bg-background px-4 md:gap-4 md:px-5">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
            onClick={() => router.back()}
            aria-label="Exit interview"
          >
            <ArrowLeft className="size-4" />
          </button>
        </TooltipTrigger>
        <TooltipContent>Exit interview</TooltipContent>
      </Tooltip>

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 items-baseline gap-2">
          <h1 className="truncate text-[13.5px] font-semibold capitalize leading-tight tracking-[-0.01em] text-foreground">
            {jobTitle}
          </h1>
          <span className="hidden truncate text-[12px] text-muted-foreground sm:inline">
            {subtitle}
          </span>
        </div>
      </div>

      {/* Progress segments */}
      <div className="hidden items-center gap-2.5 md:flex">
        <div
          className="flex items-center gap-1"
          role="progressbar"
          aria-label="Interview progress"
          aria-valuemin={0}
          aria-valuemax={totalQuestions}
          aria-valuenow={questionsAnswered}
          aria-valuetext={`${questionsAnswered} of ${totalQuestions} answers given`}
        >
          {SEGMENT_KEYS.slice(0, totalQuestions).map((key, index) => (
            <span
              key={key}
              className={cn(
                "h-1.5 w-4 rounded-full transition-colors duration-200",
                index < questionsAnswered
                  ? "bg-foreground"
                  : index === questionsAnswered
                    ? "bg-primary/50"
                    : "bg-muted",
              )}
            />
          ))}
        </div>
        <span className="text-[12px] font-medium text-muted-foreground tabular-nums">
          {questionsAnswered}/{totalQuestions}
        </span>
        <span className="hidden text-[12px] text-muted-foreground/80 lg:inline">
          · {phase}
        </span>
      </div>

      <span className="hidden h-4 w-px bg-border/70 md:block" />

      <span className="shrink-0 text-[12.5px] font-medium text-foreground tabular-nums">
        {elapsed}
      </span>

      <span className="sr-only" aria-live="polite">
        {activity.announcement}
      </span>

      <div
        aria-hidden="true"
        className="flex shrink-0 items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[12px] font-medium text-foreground"
      >
        <span className="relative flex size-1.5">
          {dotStyle.ping ? (
            <span className="absolute inline-flex size-1.5 animate-ping rounded-full bg-primary opacity-75 motion-reduce:animate-none" />
          ) : null}
          <span
            className={cn(
              "relative inline-flex size-1.5 rounded-full",
              dotStyle.dot,
            )}
          />
        </span>
        <span>{activity.label}</span>
      </div>
    </header>
  );
});

export const ConnectionNotice = memo(function ConnectionNotice({
  connectionState,
  onReconnect,
}: {
  connectionState: ConnectionState;
  onReconnect: () => void;
}) {
  if (connectionState === "connected") {
    return null;
  }

  return (
    <div className="flex shrink-0 items-center gap-2.5 border-b border-amber-500/20 bg-amber-500/[0.06] px-4 py-2 md:px-5">
      <AlertTriangle
        className="size-3.5 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
      <p className="min-w-0 flex-1 truncate text-[12.5px] text-foreground/85">
        {connectionState === "connecting"
          ? "Connecting live transcription..."
          : "Live transcription is unavailable. Reconnect to keep speaking."}
      </p>
      {connectionState !== "connecting" ? (
        <button
          type="button"
          onClick={onReconnect}
          className="btn-tactile-outline button-press-motion inline-flex h-7 shrink-0 cursor-pointer items-center gap-1.5 rounded-[7px] px-2.5 text-[12px] font-medium"
        >
          <RefreshCw className="size-3" />
          Retry
        </button>
      ) : null}
    </div>
  );
});
