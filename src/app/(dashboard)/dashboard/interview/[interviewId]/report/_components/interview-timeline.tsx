"use client";

import { format } from "date-fns";
import { useCallback, useState } from "react";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  role: "system" | "user" | "assistant";
  content: string;
  createdAt: Date;
}

interface InterviewTimelineProps {
  messages: Message[];
  onNodeClick?: (messageId: string) => void;
}

export function InterviewTimeline({
  messages,
  onNodeClick,
}: InterviewTimelineProps) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const conversationMessages = messages.filter((m) => m.role !== "system");

  const handleNodeClick = useCallback(
    (id: string) => {
      setActiveId(id);
      onNodeClick?.(id);
    },
    [onNodeClick],
  );

  if (conversationMessages.length === 0) {
    return null;
  }

  return (
    <section className="overflow-hidden rounded-[16px] border border-border/80 bg-card px-5 py-4 sm:px-6">
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-[14px] font-semibold text-foreground">
          Conversation timeline
        </h2>
        <p className="text-[12.5px] text-muted-foreground tabular-nums">
          {conversationMessages.length} turn
          {conversationMessages.length === 1 ? "" : "s"} · select a marker to
          jump
        </p>
      </div>

      <div className="cmdk-scroll overflow-x-auto pb-1">
        <div className="flex min-w-max items-center gap-1.5 py-1">
          {conversationMessages.map((message, index) => {
            const isInterviewer = message.role === "assistant";
            const isActive = activeId === message.id;
            const speaker = isInterviewer ? "Interviewer" : "You";
            const timestamp = format(new Date(message.createdAt), "h:mm");

            return (
              <button
                key={message.id}
                type="button"
                title={`${speaker} at ${timestamp}: ${message.content.slice(0, 90)}`}
                aria-label={`Jump to turn ${index + 1}, ${speaker} at ${timestamp}`}
                onClick={() => handleNodeClick(message.id)}
                className={cn(
                  "button-press-motion inline-flex cursor-pointer items-center gap-2 rounded-[8px] px-2.5 py-1.5 text-[12px] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isActive
                    ? "bg-foreground text-background"
                    : "bg-muted/70 text-foreground hover:bg-muted",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 shrink-0 rounded-full",
                    isActive
                      ? "bg-background"
                      : isInterviewer
                        ? "bg-primary"
                        : "bg-muted-foreground/60",
                  )}
                />
                <span className="font-medium">
                  {isInterviewer ? "Q" : "A"}
                  {Math.floor(index / 2) + 1}
                </span>
                <span
                  className={cn(
                    "tabular-nums",
                    isActive ? "text-background/75" : "text-muted-foreground",
                  )}
                >
                  {timestamp}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
