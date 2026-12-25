"use client";

import { memo, useCallback, useLayoutEffect, useRef } from "react";
import { DitherAvatar } from "@/app/(marketing)/_components/dither-avatar";
import { cn } from "@/lib/utils";
import type { ChatViewMessage } from "../_hooks/use-chat-view-messages";
import { ChatMessage } from "./chat-message";

interface InterviewChatProps {
  messages: ChatViewMessage[];
  draftTranscript?: string;
  interimTranscript?: string;
  className?: string;
}

export const InterviewChat = memo(function InterviewChat({
  messages,
  draftTranscript,
  interimTranscript,
  className,
}: InterviewChatProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const prevMessageCountRef = useRef(messages.length);

  const visibleDraftTranscript =
    interimTranscript?.trim() || draftTranscript?.trim() || "";
  const isLiveTranscriptVisible = Boolean(interimTranscript?.trim());

  const handleScroll = useCallback(() => {
    if (!scrollRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
    isNearBottomRef.current = scrollHeight - (scrollTop + clientHeight) < 100;
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: re-pin as the draft transcript grows
  useLayoutEffect(() => {
    const isNewMessage = messages.length > prevMessageCountRef.current;
    prevMessageCountRef.current = messages.length;

    if (isNewMessage) {
      isNearBottomRef.current = true;
    }

    if (isNearBottomRef.current && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, visibleDraftTranscript]);

  return (
    <div
      ref={scrollRef}
      onScroll={handleScroll}
      className={cn(
        "cmdk-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 md:px-6",
        className,
      )}
    >
      <section
        aria-label="Interview transcript"
        className="mx-auto flex max-w-[740px] flex-col gap-6 py-7"
      >
        <p className="sr-only" aria-live="polite" aria-atomic="true">
          {messages.length > 0 && !messages[messages.length - 1]?.isTyping
            ? `${messages[messages.length - 1]?.role === "assistant" ? "Interviewer" : "You"}: ${messages[messages.length - 1]?.content ?? ""}`
            : ""}
        </p>
        {messages.length === 0 && !visibleDraftTranscript ? (
          <div className="flex flex-col items-center justify-center gap-3 py-20 text-center animate-in fade-in motion-reduce:animate-none">
            <DitherAvatar seed="interviewer-live" size={40} />
            <div className="space-y-1">
              <p className="text-[14px] font-medium text-foreground">
                Connecting your interviewer
              </p>
              <p className="text-[13px] text-muted-foreground">
                They will introduce the session in a moment.
              </p>
            </div>
          </div>
        ) : null}

        {messages.map((message, index) => (
          <ChatMessage
            key={message.id}
            message={message}
            showLabel={message.role !== messages[index - 1]?.role}
          />
        ))}

        {visibleDraftTranscript ? (
          <div className="flex flex-col items-end gap-1.5 animate-in fade-in slide-in-from-bottom-1 motion-reduce:animate-none">
            <div className="flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  isLiveTranscriptVisible
                    ? "animate-pulse bg-primary motion-reduce:animate-none"
                    : "bg-muted-foreground/60",
                )}
              />
              <span>
                {isLiveTranscriptVisible ? "You · speaking" : "You · queued"}
              </span>
            </div>
            <div className="min-w-0 max-w-[85%] rounded-[14px] bg-primary/[0.08] px-4 py-2.5 md:max-w-[76%]">
              <p
                className={cn(
                  "break-words text-[14px] leading-relaxed [overflow-wrap:anywhere]",
                  isLiveTranscriptVisible
                    ? "text-foreground/75"
                    : "text-foreground",
                )}
              >
                {visibleDraftTranscript}
              </p>
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
});
