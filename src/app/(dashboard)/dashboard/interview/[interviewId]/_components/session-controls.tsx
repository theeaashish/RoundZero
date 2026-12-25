"use client";

import { Loader2, Mic, MicOff, PhoneOff } from "lucide-react";
import { memo, useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { SelfPresence } from "./self-presence";

interface SessionControlsProps {
  isMicOn: boolean;
  onToggleMic: () => void;
  onEndInterview: () => void;
  isEnding: boolean;
  showMicReminder: boolean;
}

export const SessionControls = memo(function SessionControls({
  isMicOn,
  onToggleMic,
  onEndInterview,
  isEnding,
  showMicReminder,
}: SessionControlsProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const micLabel = isMicOn ? "Mute microphone" : "Unmute microphone";

  return (
    <div className="grid shrink-0 grid-cols-[1fr_auto_1fr] items-center gap-4 border-t border-border/70 bg-background px-4 py-3 md:px-5">
      <div className="hidden justify-self-start sm:block">
        <SelfPresence isMicOn={isMicOn} />
      </div>

      <div className="col-start-2 flex items-center gap-3 justify-self-center">
        <div className="relative">
          {showMicReminder ? (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap rounded-full bg-popover px-3 py-1 text-[12px] font-medium text-foreground shadow-[var(--surface-ring)] animate-in fade-in slide-in-from-bottom-1 motion-reduce:animate-none"
            >
              Press{" "}
              <kbd className="rounded bg-muted px-1 py-0.5 font-mono text-[10.5px] text-foreground">
                Space
              </kbd>{" "}
              to speak
            </span>
          ) : null}

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onToggleMic}
                aria-label={micLabel}
                aria-pressed={isMicOn}
                className={cn(
                  "button-press-motion flex size-12 cursor-pointer items-center justify-center rounded-full transition-colors duration-150",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
                  isMicOn
                    ? "bg-primary text-primary-foreground shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]"
                    : "bg-muted text-foreground hover:bg-muted/80",
                )}
              >
                {isMicOn ? (
                  <Mic className="size-5" />
                ) : (
                  <MicOff className="size-5 text-muted-foreground" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent className="flex items-center gap-1.5 text-xs">
              <span>{micLabel}</span>
              <kbd className="rounded border border-border/60 bg-background/80 px-1 font-mono text-[10px] text-muted-foreground">
                Space
              </kbd>
            </TooltipContent>
          </Tooltip>
        </div>

        <AlertDialog
          open={confirmOpen || isEnding}
          onOpenChange={(next) => {
            if (!isEnding) setConfirmOpen(next);
          }}
        >
          <AlertDialogTrigger asChild>
            <button
              type="button"
              disabled={isEnding}
              className="button-press-motion inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[9px] bg-muted/70 px-3.5 text-[13px] font-medium text-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-60 dark:hover:text-rose-400"
            >
              <PhoneOff className="size-3.5" />
              End session
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="rounded-[16px]">
            <AlertDialogHeader>
              <AlertDialogTitle>End interview?</AlertDialogTitle>
              <AlertDialogDescription>
                Your transcript and answers are saved. We&apos;ll generate your
                scored report right away.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isEnding} className="rounded-[8px]">
                Keep going
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={(event) => {
                  event.preventDefault();
                  onEndInterview();
                }}
                disabled={isEnding}
                className="rounded-[8px] bg-rose-600 text-white hover:bg-rose-700"
              >
                {isEnding ? (
                  <>
                    <Loader2 className="me-1.5 size-4 animate-spin" />
                    Ending...
                  </>
                ) : (
                  "End & score"
                )}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      <div className="hidden justify-self-end text-[12px] text-muted-foreground lg:block">
        <kbd className="rounded bg-muted px-1.5 py-0.5 font-mono text-[10.5px] text-foreground">
          Space
        </kbd>{" "}
        to toggle mic
      </div>
    </div>
  );
});
