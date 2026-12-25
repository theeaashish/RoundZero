"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { Skeleton } from "@/components/ui/skeleton";

const emptySubscribe = () => () => {};
const getServerGreeting = () => "Welcome back";

interface WelcomeHeaderProps {
  userName?: string | null;
  totalSessions?: number;
  completedCount?: number;
  totalDurationSec?: number;
  isStatsLoading?: boolean;
  isStatsUnavailable?: boolean;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function formatPracticeTime(totalDurationSec: number): string {
  if (totalDurationSec <= 0) return "0m";
  const hours = totalDurationSec / 3600;
  if (hours >= 1) {
    const rounded = Math.round(hours * 10) / 10;
    return `${rounded}h`;
  }
  return `${Math.max(1, Math.round(totalDurationSec / 60))}m`;
}

export function WelcomeHeader({
  userName,
  totalSessions = 0,
  completedCount = 0,
  totalDurationSec = 0,
  isStatsLoading,
  isStatsUnavailable,
}: WelcomeHeaderProps) {
  const greeting = useSyncExternalStore(
    emptySubscribe,
    getGreeting,
    getServerGreeting,
  );

  const firstName = userName?.trim().split(/\s+/)[0];
  const subtitle = isStatsUnavailable
    ? "Practice summary unavailable."
    : totalSessions > 0
      ? `${completedCount} of ${totalSessions} loops completed · ${formatPracticeTime(totalDurationSec)} practiced`
      : "Start a voice interview or system design prompt to build your score history.";

  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div className="min-w-0 space-y-1">
        <h1 className="text-[24px] font-medium tracking-[-0.03em] leading-[1.15] wrap-anywhere text-foreground sm:text-[28px]">
          {firstName ? `${greeting}, ${firstName}` : greeting}
        </h1>
        {isStatsLoading ? (
          <div className="flex h-5 items-center">
            <Skeleton className="h-3.5 w-68 max-w-full" />
          </div>
        ) : (
          <p className="text-[13.5px] tabular-nums text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/dashboard/interview"
          className="btn-tactile-outline button-press-motion inline-flex h-8 items-center justify-center rounded-[8px] px-3 text-[13px] font-medium whitespace-nowrap"
        >
          View history
        </Link>
        <Link
          href="/dashboard/interview/create"
          className="btn-tactile-primary button-press-motion inline-flex h-8 items-center justify-center gap-1.5 rounded-[8px] ps-2.5 pe-3 text-[13px] font-medium whitespace-nowrap"
        >
          <Play
            className="size-3.5 translate-x-px fill-current"
            strokeWidth={1.75}
          />
          Start interview
        </Link>
      </div>
    </div>
  );
}
