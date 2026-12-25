"use client";

import { format } from "date-fns";
import { ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import { CodeSnippet } from "../../_components/code-snippet";
import { AudioPlayButton } from "./audio-play-button";

interface Message {
  id: string;
  role: "system" | "user" | "assistant";
  content: string;
  audioUrl: string | null;
  codeSnippet?: string | null;
  language?: string | null;
  createdAt: Date;
}

interface TranscriptSectionProps {
  messages: Message[];
  focusMessage?: { messageId: string; seq: number } | null;
}

interface QAPair {
  question: Message | null;
  answer: Message | null;
  index: number;
  key: string;
}

function parseQAPairs(messages: Message[]): QAPair[] {
  const pairs: QAPair[] = [];
  const conversationMessages = messages.filter((m) => m.role !== "system");

  for (let i = 0; i < conversationMessages.length; i++) {
    const msg = conversationMessages[i];
    if (msg.role === "assistant") {
      const nextUserMsg = conversationMessages[i + 1];
      pairs.push({
        question: msg,
        answer: nextUserMsg?.role === "user" ? nextUserMsg : null,
        index: pairs.length,
        key: msg.id,
      });
      if (nextUserMsg?.role === "user") {
        i++;
      }
    } else {
      pairs.push({
        question: null,
        answer: msg,
        index: pairs.length,
        key: msg.id,
      });
    }
  }

  return pairs;
}

function QAPairRow({
  pair,
  focusMessage,
}: {
  pair: QAPair;
  focusMessage?: { messageId: string; seq: number } | null;
}) {
  const [isOpen, setIsOpen] = useState(true);
  const [lastFocusSeq, setLastFocusSeq] = useState<number | null>(null);

  const isFocusedRow =
    focusMessage != null &&
    (pair.question?.id === focusMessage.messageId ||
      pair.answer?.id === focusMessage.messageId);

  if (focusMessage && isFocusedRow && lastFocusSeq !== focusMessage.seq) {
    setLastFocusSeq(focusMessage.seq);
    if (!isOpen) {
      setIsOpen(true);
    }
  }

  if (!pair.question && pair.answer) {
    return (
      <article
        data-message-id={pair.answer.id}
        className="py-5 first:pt-2 last:pb-2"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[12px] font-medium text-muted-foreground tabular-nums">
            {pair.index + 1}
          </span>

          <div className="min-w-0 flex-1 rounded-[12px] bg-muted/50 px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="font-medium text-foreground">You</span>
                  <span className="text-muted-foreground tabular-nums">
                    {format(new Date(pair.answer.createdAt), "h:mm a")}
                  </span>
                </div>
                <p className="min-w-0 max-w-[78ch] break-words text-[13.5px] leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
                  {pair.answer.content || (
                    <span className="text-muted-foreground">
                      No transcript captured.
                    </span>
                  )}
                </p>
                {pair.answer.codeSnippet ? (
                  <CodeSnippet
                    code={pair.answer.codeSnippet}
                    language={pair.answer.language || "text"}
                    className="mt-3"
                  />
                ) : null}
              </div>
              <AudioPlayButton
                audioUrl={pair.answer.audioUrl}
                size="sm"
                className="shrink-0"
              />
            </div>
          </div>
        </div>
      </article>
    );
  }

  const question = pair.question;
  if (!question) return null;

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <article
        data-message-id={question.id}
        className="py-5 first:pt-2 last:pb-2"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-[12px] font-medium text-muted-foreground tabular-nums">
            {pair.index + 1}
          </span>

          <div className="min-w-0 flex-1 space-y-3">
            {/* Question */}
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-[12px]">
                  <span className="font-medium text-foreground">
                    Interviewer
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {format(new Date(question.createdAt), "h:mm a")}
                  </span>
                </div>
                <CollapsibleTrigger className="group flex w-full min-w-0 cursor-pointer items-start justify-between gap-2 rounded-[6px] text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
                  <p
                    className={cn(
                      "min-w-0 max-w-[78ch] break-words text-[14px] leading-relaxed text-foreground [overflow-wrap:anywhere]",
                      !isOpen && "line-clamp-2",
                    )}
                  >
                    {question.content}
                  </p>
                  <ChevronDown
                    className={cn(
                      "mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 ease-out",
                      isOpen && "rotate-180",
                    )}
                  />
                </CollapsibleTrigger>
              </div>
              <AudioPlayButton
                audioUrl={question.audioUrl}
                size="sm"
                className="shrink-0"
              />
            </div>

            {/* Answer */}
            <CollapsibleContent>
              <div
                data-message-id={pair.answer?.id}
                className="rounded-[12px] bg-muted/50 px-4 py-3.5"
              >
                {pair.answer ? (
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 text-[12px]">
                        <span className="font-medium text-foreground">You</span>
                        <span className="text-muted-foreground tabular-nums">
                          {format(new Date(pair.answer.createdAt), "h:mm a")}
                        </span>
                      </div>
                      <p className="min-w-0 max-w-[78ch] break-words text-[13.5px] leading-relaxed text-foreground/90 [overflow-wrap:anywhere]">
                        {pair.answer.content || (
                          <span className="text-muted-foreground">
                            No transcript captured.
                          </span>
                        )}
                      </p>
                      {pair.answer.codeSnippet ? (
                        <CodeSnippet
                          code={pair.answer.codeSnippet}
                          language={pair.answer.language || "text"}
                          className="mt-3"
                        />
                      ) : null}
                    </div>
                    <AudioPlayButton
                      audioUrl={pair.answer.audioUrl}
                      size="sm"
                      className="shrink-0"
                    />
                  </div>
                ) : (
                  <p className="text-[13px] text-muted-foreground">
                    No answer recorded for this turn.
                  </p>
                )}
              </div>
            </CollapsibleContent>
          </div>
        </div>
      </article>
    </Collapsible>
  );
}

export function TranscriptSection({
  messages,
  focusMessage,
}: TranscriptSectionProps) {
  const qaPairs = parseQAPairs(messages);

  return (
    <section className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border/70 px-5 py-4 sm:px-6">
        <div className="space-y-0.5">
          <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
            Transcript
          </h2>
          <p className="text-[13px] text-muted-foreground">
            {qaPairs.length > 0
              ? `${qaPairs.length} turn${qaPairs.length === 1 ? "" : "s"} · expand or replay any turn`
              : "No conversation recorded yet."}
          </p>
        </div>
      </div>

      {qaPairs.length > 0 ? (
        <div className="divide-y divide-border/70 px-5 py-2 sm:px-6">
          {qaPairs.map((pair) => (
            <QAPairRow key={pair.key} pair={pair} focusMessage={focusMessage} />
          ))}
        </div>
      ) : null}
    </section>
  );
}
