"use client";

import { memo } from "react";
import { DitherAvatar } from "@/app/(marketing)/_components/dither-avatar";
import { cn } from "@/lib/utils";
import type { ChatViewMessage } from "../_hooks/use-chat-view-messages";
import { CodeSnippet } from "./code-snippet";

interface ChatMessageProps {
  message: ChatViewMessage;
  showLabel: boolean;
}

export const ChatMessage = memo(
  function ChatMessage({ message, showLabel }: ChatMessageProps) {
    const isAssistant = message.role === "assistant";

    return (
      <div
        className={cn(
          "flex w-full flex-col gap-1.5 animate-in fade-in-0 slide-in-from-bottom-1 duration-200 motion-reduce:animate-none",
          isAssistant ? "items-start" : "items-end",
        )}
      >
        {showLabel ? (
          <div className="flex items-center gap-2">
            {isAssistant ? (
              <DitherAvatar seed="interviewer-live" size={18} />
            ) : null}
            <span className="text-[12.5px] font-medium text-foreground">
              {isAssistant ? "Interviewer" : "You"}
            </span>
            <span className="text-[11.5px] text-muted-foreground tabular-nums">
              {message.timestamp}
            </span>
          </div>
        ) : null}

        <div
          className={cn(
            "flex w-full min-w-0 flex-col gap-2",
            isAssistant ? "items-start ps-[26px]" : "items-end",
          )}
        >
          {message.content || message.isTyping ? (
            <div
              className={cn(
                "min-w-0 max-w-full",
                isAssistant
                  ? "max-w-[70ch] text-[14.5px] leading-[1.68] text-foreground"
                  : "max-w-[85%] rounded-[14px] bg-muted/75 px-4 py-2.5 text-[14px] leading-relaxed text-foreground md:max-w-[76%]",
              )}
            >
              {message.content ? (
                <p className="whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
                  {message.content}
                  {message.isTyping ? (
                    <span className="ms-1 inline-block h-3.5 w-1.5 animate-pulse rounded-[2px] bg-primary align-middle motion-reduce:animate-none" />
                  ) : null}
                </p>
              ) : (
                <div className="flex items-center gap-1.5 py-2">
                  <span className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none" />
                  <span
                    className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none"
                    style={{ animationDelay: "150ms" }}
                  />
                  <span
                    className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none"
                    style={{ animationDelay: "300ms" }}
                  />
                </div>
              )}
            </div>
          ) : null}

          {message.codeSnippet ? (
            <CodeSnippet
              code={message.codeSnippet}
              language={message.language || "text"}
              className="w-full"
            />
          ) : null}
        </div>
      </div>
    );
  },
  (prevProps, nextProps) =>
    prevProps.showLabel === nextProps.showLabel &&
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.content === nextProps.message.content &&
    prevProps.message.isTyping === nextProps.message.isTyping &&
    prevProps.message.codeSnippet === nextProps.message.codeSnippet &&
    prevProps.message.language === nextProps.message.language &&
    prevProps.message.timestamp === nextProps.message.timestamp &&
    prevProps.message.role === nextProps.message.role,
);
