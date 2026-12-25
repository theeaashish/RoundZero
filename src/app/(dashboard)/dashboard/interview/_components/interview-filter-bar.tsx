"use client";

import { Check, ChevronDown } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  INTERVIEW_STATUS,
  type InterviewStatus,
} from "@/server/routers/interview/schemas";

interface InterviewFilterBarProps {
  currentStatus: InterviewStatus | "ALL";
  onStatusChange: (status: InterviewStatus | "ALL") => void;
}

const FILTER_OPTIONS: ReadonlyArray<{
  label: string;
  value: InterviewStatus | "ALL";
  dotClass: string;
}> = [
  {
    label: "All statuses",
    value: "ALL",
    dotClass: "border border-muted-foreground/55 bg-transparent",
  },
  {
    label: "Completed",
    value: INTERVIEW_STATUS.COMPLETED,
    dotClass: "bg-emerald-500",
  },
  {
    label: "In progress",
    value: INTERVIEW_STATUS.IN_PROGRESS,
    dotClass: "bg-amber-500",
  },
  {
    label: "Setup",
    value: INTERVIEW_STATUS.SETUP,
    dotClass: "bg-muted-foreground/55",
  },
  {
    label: "Failed",
    value: INTERVIEW_STATUS.FAILED,
    dotClass: "bg-rose-500",
  },
];

export function InterviewFilterBar({
  currentStatus,
  onStatusChange,
}: InterviewFilterBarProps) {
  const activeOption =
    FILTER_OPTIONS.find((opt) => opt.value === currentStatus) ??
    FILTER_OPTIONS[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex h-8.5 shrink-0 cursor-pointer items-center gap-2 rounded-[9px] border border-border/80 bg-card px-3 text-[12.5px] font-medium text-foreground transition-colors hover:bg-muted/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {currentStatus !== "ALL" ? (
            <span
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                activeOption.dotClass,
              )}
              aria-hidden="true"
            />
          ) : null}
          <span>{activeOption.label}</span>
          <ChevronDown
            className="size-3.5 text-muted-foreground"
            strokeWidth={1.75}
          />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="start"
        sideOffset={6}
        className="w-[172px] rounded-[12px] border border-border/80 bg-popover p-1 shadow-lg"
      >
        {FILTER_OPTIONS.map((option) => {
          const selected = currentStatus === option.value;
          return (
            <DropdownMenuItem
              key={option.value}
              onClick={() => onStatusChange(option.value)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 rounded-[8px] px-2.5 py-1.5 text-[13px] transition-colors focus:bg-muted focus:text-foreground",
                selected ? "font-medium text-foreground" : "text-foreground/85",
              )}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <span
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    option.dotClass,
                  )}
                  aria-hidden="true"
                />
                <span className="truncate">{option.label}</span>
              </span>
              {selected ? (
                <Check
                  className="size-3.5 shrink-0 text-foreground"
                  strokeWidth={2}
                />
              ) : null}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
