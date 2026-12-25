"use client";

import { Code2, MessageSquare, Mic } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useInterview } from "../_context/interview-context";
import { useChatViewMessages } from "../_hooks/use-chat-view-messages";
import { formatDuration, useSessionTimer } from "../_hooks/use-session-timer";
import { CodeEditor } from "./code-editor";
import { InterviewChat } from "./interview-chat";
import { SessionControls } from "./session-controls";
import { ConnectionNotice, SessionTopBar } from "./session-top-bar";

type Pane = "chat" | "code";

export function InterviewSession() {
  const {
    interview,
    status,
    messages,
    isRecording,
    isPlaying,
    isResponding,
    isHydrated,
    toggleMic,
    sendMessage,
    joinPhase,
    joinError,
    joinInterview,
    endInterview,
    isLoading,
    isEnding,
    transcript,
    interimTranscript,
    connectionState,
    connectSTT,
  } = useInterview();

  const [isEditorExpanded, setIsEditorExpanded] = useState(false);
  const [showMicReminder, setShowMicReminder] = useState(false);
  const [pane, setPane] = useState<Pane>("chat");

  const isLive = joinPhase === "joined" && status === "IN_PROGRESS";
  const elapsedTime = useSessionTimer(interview, isLive);
  const chatMessages = useChatViewMessages(messages);

  // Show mic reminder after AI finishes speaking and user hasn't started recording
  useEffect(() => {
    if (
      isLive &&
      connectionState === "connected" &&
      !isPlaying &&
      !isResponding &&
      !isRecording &&
      !transcript.trim() &&
      !interimTranscript.trim() &&
      messages.length > 0
    ) {
      const timer = setTimeout(() => {
        setShowMicReminder(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
    setShowMicReminder(false);
  }, [
    isLive,
    connectionState,
    isPlaying,
    isResponding,
    isRecording,
    transcript,
    interimTranscript,
    messages.length,
  ]);

  useEffect(() => {
    if (isRecording) {
      setShowMicReminder(false);
    }
  }, [isRecording]);

  // Spacebar hotkey to toggle mic hands-free (when not typing in an editor/input)
  useEffect(() => {
    if (!isLive) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code !== "Space" || e.repeat || e.defaultPrevented) return;

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const tagName = target.tagName.toLowerCase();
      const isEditable =
        tagName === "input" ||
        tagName === "textarea" ||
        target.isContentEditable ||
        Boolean(target.closest("button, a, [role='button'], .monaco-editor"));

      if (isEditable) return;

      e.preventDefault();
      void toggleMic();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isLive, toggleMic]);

  const handleCodeSubmit = useCallback(
    async (code: string, language: string) => {
      const success = await sendMessage(
        "Shared a code submission for review.",
        {
          codeSnippet: code,
          language,
        },
      );
      if (!success) {
        throw new Error("Failed to submit code. Please try again.");
      }
    },
    [sendMessage],
  );

  const handleEndInterview = useCallback(() => {
    endInterview(elapsedTime);
  }, [endInterview, elapsedTime]);

  const handleToggleExpand = useCallback(() => {
    setIsEditorExpanded((prev) => !prev);
  }, []);

  const handleReconnect = useCallback(() => {
    void connectSTT();
  }, [connectSTT]);

  const techStackArray = useMemo(
    () =>
      interview?.techStack
        ? interview.techStack
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean)
        : [],
    [interview?.techStack],
  );

  if (isLoading || !isHydrated) {
    return <SessionSkeleton />;
  }

  if (!interview) {
    return <InterviewNotFound />;
  }

  if (
    joinPhase !== "joined" &&
    (status === "SETUP" || status === "IN_PROGRESS")
  ) {
    return (
      <MicrophoneCheck
        jobTitle={interview.jobTitle}
        isResuming={status === "IN_PROGRESS"}
        isRequesting={joinPhase === "requesting"}
        isJoining={joinPhase === "joining"}
        error={joinError}
        onJoin={joinInterview}
      />
    );
  }

  const isTechnical = interview.type === "TECHNICAL";
  const questionsAnswered = messages.filter(
    (message) => message.role === "user",
  ).length;
  const targetQuestionCount = isTechnical ? 5 : 4;
  const currentPhase =
    questionsAnswered === 0
      ? "Opening"
      : questionsAnswered < 2
        ? "Discovery"
        : questionsAnswered < targetQuestionCount
          ? "Deep dive"
          : "Wrap up";

  const transcriptPanel = (
    <InterviewChat
      messages={chatMessages}
      draftTranscript={transcript}
      interimTranscript={interimTranscript}
    />
  );

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex h-full flex-col overflow-hidden bg-background">
        <SessionTopBar
          jobTitle={interview.jobTitle}
          interviewType={interview.type}
          techStack={techStackArray}
          phase={currentPhase}
          questionsAnswered={questionsAnswered}
          totalQuestions={targetQuestionCount}
          elapsed={formatDuration(elapsedTime)}
          connectionState={connectionState}
          isPlaying={isPlaying}
          isResponding={isResponding}
          isRecording={isRecording}
        />

        <ConnectionNotice
          connectionState={connectionState}
          onReconnect={handleReconnect}
        />

        {isTechnical ? (
          <>
            {/* Mobile pane switcher — both panes remain mounted so switching preserves editor state. */}
            <div className="flex shrink-0 items-center border-b border-border/70 bg-background px-4 py-2 lg:hidden">
              <div className="inline-flex w-full rounded-[10px] bg-muted p-1">
                <PaneTab
                  icon={MessageSquare}
                  label="Conversation"
                  isActive={pane === "chat"}
                  onClick={() => setPane("chat")}
                />
                <PaneTab
                  icon={Code2}
                  label="Code"
                  isActive={pane === "code"}
                  onClick={() => setPane("code")}
                />
              </div>
            </div>

            <div className="flex min-h-0 flex-1 lg:flex-row">
              <div
                className={cn(
                  "min-h-0 min-w-0 flex-1 flex-col transition-[width] duration-300 ease-out lg:flex lg:flex-none lg:border-e lg:border-border/70",
                  isEditorExpanded ? "lg:w-[40%]" : "lg:w-1/2",
                  pane === "chat" ? "flex" : "hidden",
                )}
              >
                {transcriptPanel}
              </div>

              <div
                className={cn(
                  "min-h-0 min-w-0 flex-1 flex-col transition-[width] duration-300 ease-out lg:flex lg:flex-none",
                  isEditorExpanded ? "lg:w-[60%]" : "lg:w-1/2",
                  pane === "code" ? "flex" : "hidden",
                )}
              >
                <CodeEditor
                  className="h-full rounded-none border-0"
                  isExpanded={isEditorExpanded}
                  onToggleExpand={handleToggleExpand}
                  onSubmit={handleCodeSubmit}
                  disabled={
                    status !== "IN_PROGRESS" || isResponding || isEnding
                  }
                />
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col">{transcriptPanel}</div>
        )}

        <SessionControls
          isMicOn={isRecording}
          onToggleMic={toggleMic}
          onEndInterview={handleEndInterview}
          isEnding={isEnding}
          showMicReminder={showMicReminder && !isRecording}
        />
      </div>
    </TooltipProvider>
  );
}

function MicrophoneCheck({
  jobTitle,
  isResuming,
  isRequesting,
  isJoining,
  error,
  onJoin,
}: {
  jobTitle: string;
  isResuming: boolean;
  isRequesting: boolean;
  isJoining: boolean;
  error: string | null;
  onJoin: () => Promise<void>;
}) {
  const joinLabel = isResuming ? "Allow mic and resume" : "Allow mic and start";
  const progress = isRequesting
    ? "Select Allow in your browser’s microphone prompt."
    : isJoining
      ? isResuming
        ? "Resuming interview…"
        : "Starting interview…"
      : null;

  return (
    <div className="flex min-h-full flex-col px-5 py-8 sm:px-8">
      <section className="m-auto w-full max-w-md space-y-5 rounded-2xl border border-border bg-card p-5 sm:p-7">
        <div className="space-y-3">
          <span className="inline-flex size-10 items-center justify-center rounded-lg bg-muted text-foreground">
            <Mic aria-hidden="true" className="size-5" strokeWidth={1.75} />
          </span>
          <div className="space-y-1">
            <h1 className="text-xl font-semibold tracking-tight text-foreground">
              Allow microphone access
            </h1>
            <p className="wrap-anywhere text-sm text-muted-foreground">
              {jobTitle}
            </p>
          </div>
          <p className="text-sm leading-relaxed text-muted-foreground">
            RoundZero uses your microphone to transcribe your answers during the
            interview.
          </p>
        </div>
        {error && (
          <p
            role="alert"
            className="rounded-lg bg-muted px-3 py-2 text-sm text-foreground"
          >
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => void onJoin()}
            disabled={isRequesting || isJoining}
            className="btn-tactile-primary button-press-motion inline-flex min-h-10 cursor-pointer items-center rounded-lg px-4 text-sm font-medium disabled:cursor-wait"
          >
            {isRequesting
              ? "Waiting for permission…"
              : isJoining
                ? "Connecting…"
                : joinLabel}
          </button>
          <Link
            href="/dashboard/interview"
            className="btn-tactile-outline button-press-motion inline-flex min-h-10 items-center rounded-lg px-4 text-sm font-medium"
          >
            Back to history
          </Link>
        </div>
        <output
          className={
            progress ? "block text-sm text-muted-foreground" : "sr-only"
          }
        >
          {progress}
        </output>
      </section>
    </div>
  );
}

function PaneTab({
  icon: Icon,
  label,
  isActive,
  onClick,
}: {
  icon: typeof MessageSquare;
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={isActive}
      className={cn(
        "flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[7px] px-3 py-1.5 text-[12.5px] font-medium transition-colors",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        isActive
          ? "bg-background text-foreground shadow-[var(--surface-ring)]"
          : "text-muted-foreground hover:text-foreground",
      )}
    >
      <Icon className="size-3.5" />
      {label}
    </button>
  );
}

const SKELETON_TURNS = ["a", "b", "c"];

function SessionSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      <div className="flex h-12 shrink-0 items-center gap-3 border-b border-border/70 px-4 md:px-5">
        <Skeleton className="size-7 rounded-[7px]" />
        <div className="flex-1 space-y-1.5">
          <Skeleton className="h-3.5 w-40" />
          <Skeleton className="h-2.5 w-24" />
        </div>
        <Skeleton className="h-4 w-12" />
        <Skeleton className="h-6 w-20 rounded-full" />
      </div>

      <div className="min-h-0 flex-1 px-4 py-8 md:px-6">
        <div className="mx-auto flex max-w-[740px] flex-col gap-7">
          {SKELETON_TURNS.map((key) => (
            <div key={key} className="space-y-6">
              <div className="space-y-2">
                <Skeleton className="h-3 w-20" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
              <div className="flex flex-col items-end gap-2">
                <Skeleton className="h-3 w-8" />
                <Skeleton className="h-10 w-1/2 rounded-[14px]" />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex shrink-0 items-center justify-center gap-3 border-t border-border/70 px-4 py-3.5 md:px-6">
        <Skeleton className="size-12 rounded-full" />
        <Skeleton className="h-9 w-28 rounded-[9px]" />
      </div>
    </div>
  );
}

function InterviewNotFound() {
  return (
    <div className="flex h-full flex-col items-center justify-center px-6 text-center">
      <div className="max-w-sm space-y-4">
        <div className="space-y-1.5">
          <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">
            Interview not found
          </h1>
          <p className="text-[13.5px] leading-relaxed text-muted-foreground">
            This session doesn&apos;t exist, or you don&apos;t have access to
            it.
          </p>
        </div>
        <Link
          href="/dashboard/interview"
          className="btn-tactile-outline button-press-motion inline-flex h-9 items-center justify-center rounded-[9px] px-4 text-[13.5px] font-medium"
        >
          Back to history
        </Link>
      </div>
    </div>
  );
}
