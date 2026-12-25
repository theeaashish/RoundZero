"use client";

import { CornerDownLeft } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { CommandBadgeTone, CommandItem } from "./types";

const BADGE_DOT_CLASSES: Record<CommandBadgeTone, string> = {
  neutral: "bg-muted-foreground/60",
  amber: "bg-amber-500",
  emerald: "bg-emerald-500",
  cobalt: "bg-[#155dfc] dark:bg-[#3b82f6]",
};

interface CommandItemRowProps {
  item: CommandItem;
  active: boolean;
  scrollOnActive?: boolean;
  onActivate: () => void;
  onSelect: (item: CommandItem) => void;
}

export function CommandItemRow({
  item,
  active,
  scrollOnActive = false,
  onActivate,
  onSelect,
}: CommandItemRowProps) {
  const rowRef = useRef<HTMLButtonElement>(null);
  const Icon = item.icon;

  useEffect(() => {
    if (active && scrollOnActive) {
      rowRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [active, scrollOnActive]);

  return (
    <button
      ref={rowRef}
      id={`cmd-item-${item.id}`}
      type="button"
      role="option"
      tabIndex={-1}
      aria-selected={active}
      onPointerEnter={() => {
        if (!active) onActivate();
      }}
      onMouseDown={(event) => event.preventDefault()}
      onClick={() => onSelect(item)}
      className={cn(
        "group flex w-full cursor-pointer items-center justify-between gap-4 rounded-[8px] px-3 py-2.5 text-start transition-colors duration-100",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        active
          ? "bg-black/[0.06] text-foreground dark:bg-white/[0.09] dark:text-white"
          : "text-foreground/90 hover:bg-black/[0.04] dark:hover:bg-white/[0.06]",
      )}
    >
      <span className="flex min-w-0 items-center gap-3">
        <span
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-[8px] transition-colors",
            active
              ? "bg-white text-foreground shadow-[0_0_0_1px_oklch(0_0_0/0.06)] dark:bg-[#262626] dark:text-white dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08)]"
              : "bg-black/[0.04] text-muted-foreground dark:bg-white/[0.05] dark:text-neutral-400",
          )}
        >
          <Icon className="size-4" strokeWidth={1.65} />
        </span>

        <span className="flex min-w-0 flex-col">
          <span className="truncate text-[14px] font-medium leading-[1.3]">
            {item.title}
          </span>
          {item.subtitle && (
            <span className="truncate text-[12.5px] leading-[1.35] text-muted-foreground">
              {item.subtitle}
            </span>
          )}
        </span>
      </span>

      <span className="flex shrink-0 items-center gap-2">
        {item.badge && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-black/[0.045] px-2 py-0.5 text-[11.5px] font-medium leading-none text-muted-foreground dark:bg-white/[0.07] dark:text-neutral-300">
            <span
              aria-hidden="true"
              className={cn(
                "size-1.5 shrink-0 rounded-full",
                BADGE_DOT_CLASSES[item.badge.tone],
              )}
            />
            {item.badge.label}
          </span>
        )}

        {item.meta && (
          <span className="text-[12.5px] font-medium tabular-nums text-muted-foreground">
            {item.meta}
          </span>
        )}

        {active ? (
          <span className="inline-flex size-5 items-center justify-center rounded-[5px] bg-black/[0.06] text-muted-foreground dark:bg-white/[0.1] dark:text-neutral-300">
            <CornerDownLeft className="size-3" strokeWidth={1.85} />
          </span>
        ) : null}
      </span>
    </button>
  );
}
