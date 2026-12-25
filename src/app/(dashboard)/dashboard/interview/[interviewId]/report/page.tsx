"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { ArrowLeft, Check, FileText, Loader2, Share2 } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { orpc } from "@/lib/orpc-client";
import { FeedbackSection } from "./_components/feedback-section";
import { InterviewSummary } from "./_components/interview-summary";
import { InterviewTimeline } from "./_components/interview-timeline";
import { OverallScoreCard } from "./_components/overall-score-card";
import { PDFDownloadButton } from "./_components/pdf-download-button";
import { TranscriptSection } from "./_components/transcript-section";

const ReportRadarChart = dynamic(
  () =>
    import("./_components/report-radar-chart").then(
      (mod) => mod.ReportRadarChart,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="h-[340px] animate-pulse rounded-[16px] bg-muted" />
    ),
  },
);

export default function InterviewReportPage() {
  const params = useParams<{ interviewId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [copied, setCopied] = useState(false);
  const [jumpTarget, setJumpTarget] = useState<{
    messageId: string;
    seq: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const { data, isLoading, error } = useQuery(
    orpc.interview.getById.queryOptions({
      input: { id: params.interviewId },
    }),
  );

  const { mutateAsync: retryEndSession, isPending: isRetryingReport } =
    useMutation(orpc.interview.end.mutationOptions());

  const handleRetryReport = useCallback(async () => {
    if (!data?.interview) return;
    try {
      await retryEndSession({
        interviewId: params.interviewId,
        durationSec: data.interview.durationSec,
      });
      await queryClient.invalidateQueries();
      toast.success("Report generated.");
    } catch {
      toast.error("Report generation failed. Please try again.");
    }
  }, [data, params.interviewId, retryEndSession, queryClient]);

  const handleShare = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Report link copied.");
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      copyTimerRef.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy link.");
    }
  }, []);

  const handleTimelineNodeClick = useCallback((messageId: string) => {
    setJumpTarget((prev) => ({ messageId, seq: (prev?.seq ?? 0) + 1 }));
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const escaped =
          typeof CSS !== "undefined" && typeof CSS.escape === "function"
            ? CSS.escape(messageId)
            : messageId.replace(/"/g, '\\"');
        const element = document.querySelector(
          `[data-message-id="${escaped}"]`,
        );
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      });
    });
  }, []);

  if (isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-6 px-4 py-7 sm:px-6 md:py-9">
        <div className="space-y-3">
          <Skeleton className="h-4 w-20" />
          <div className="flex items-end justify-between gap-4">
            <div className="space-y-2">
              <Skeleton className="h-8 w-56" />
              <Skeleton className="h-4 w-44" />
            </div>
            <div className="flex gap-2">
              <Skeleton className="h-8.5 w-20 rounded-[8px]" />
              <Skeleton className="h-8.5 w-28 rounded-[8px]" />
            </div>
          </div>
        </div>
        <Skeleton className="h-[180px] rounded-[16px]" />
        <div className="grid gap-5 lg:grid-cols-12">
          <Skeleton className="h-[340px] rounded-[16px] lg:col-span-5" />
          <Skeleton className="h-[340px] rounded-[16px] lg:col-span-7" />
        </div>
        <Skeleton className="h-[240px] rounded-[16px]" />
        <Skeleton className="h-[360px] rounded-[16px]" />
      </div>
    );
  }

  if (error || !data?.interview) {
    return (
      <div className="flex min-h-[75dvh] flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-5 rounded-[16px] border border-border/80 bg-card p-8 text-center">
          <div className="mx-auto flex size-11 items-center justify-center rounded-[12px] bg-rose-500/10 text-rose-600 dark:text-rose-400">
            <FileText className="size-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">
              Report unavailable
            </h1>
            <p className="text-[13.5px] leading-relaxed text-muted-foreground">
              {error
                ? "We couldn't load this interview report. Refresh the page or try again in a moment."
                : "This interview could not be found. It may have been deleted."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => router.push("/dashboard/interview")}
            className="btn-tactile-primary button-press-motion inline-flex h-9 w-full cursor-pointer items-center justify-center rounded-[9px] px-4 text-[13.5px] font-medium"
          >
            Back to history
          </button>
        </div>
      </div>
    );
  }

  const { interview } = data;
  const report = interview.report;

  if (!report) {
    return (
      <div className="flex min-h-[75dvh] flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md space-y-5 rounded-[16px] border border-border/80 bg-card p-8 text-center">
          <div className="mx-auto flex size-11 items-center justify-center rounded-[12px] bg-muted text-foreground">
            <FileText className="size-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-[20px] font-semibold tracking-[-0.02em] text-foreground">
              Report not ready yet
            </h1>
            <p className="text-[13.5px] leading-relaxed text-muted-foreground">
              Your interview hasn&apos;t been scored yet. Generate the report
              now to view category scores, feedback, and the transcript.
            </p>
          </div>
          <div className="flex items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => router.push("/dashboard/interview")}
              className="btn-tactile-outline button-press-motion inline-flex h-9 flex-1 cursor-pointer items-center justify-center rounded-[9px] px-4 text-[13.5px] font-medium"
            >
              History
            </button>
            <button
              type="button"
              onClick={handleRetryReport}
              disabled={isRetryingReport}
              className="btn-tactile-primary button-press-motion inline-flex h-9 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-[9px] px-4 text-[13.5px] font-medium disabled:cursor-not-allowed"
            >
              {isRetryingReport ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Generating...
                </>
              ) : (
                "Generate report"
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const radarData = [
    { category: "Communication", score: report.categoryScores.communication },
    {
      category: "Problem solving",
      score: report.categoryScores.problemSolving,
    },
    { category: "Technical", score: report.categoryScores.technicalKnowledge },
    { category: "Code quality", score: report.categoryScores.codeQuality },
    { category: "Time mgmt", score: report.categoryScores.timeManagement },
  ];

  const techStack = Array.isArray(interview.techStack)
    ? interview.techStack.filter(Boolean)
    : typeof interview.techStack === "string"
      ? (interview.techStack as string)
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-7 px-4 py-7 sm:px-6 md:py-9">
      {/* Header */}
      <div className="space-y-4">
        <Link
          href="/dashboard/interview"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="size-3.5" />
          History
        </Link>

        <header className="flex flex-col gap-4 border-b border-border/70 pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0 space-y-1">
            <h1 className="text-[26px] font-semibold tracking-[-0.025em] text-foreground">
              Interview report
            </h1>
            <p className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5 text-[14px] text-muted-foreground">
              <span className="min-w-0 break-words font-medium capitalize text-foreground [overflow-wrap:anywhere]">
                {interview.jobTitle}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {format(new Date(interview.startedAt), "MMMM d, yyyy")}
              </span>
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={handleShare}
              className="btn-tactile-outline button-press-motion inline-flex h-8.5 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-3 text-[13px] font-medium"
            >
              {copied ? (
                <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <Share2 className="size-3.5 text-muted-foreground" />
              )}
              {copied ? "Copied" : "Copy link"}
            </button>
            <PDFDownloadButton interview={interview} report={report} />
          </div>
        </header>
      </div>

      {/* Summary & Metadata */}
      <InterviewSummary
        summary={report.summary}
        jobTitle={interview.jobTitle}
        type={interview.type}
        experienceLevel={interview.experienceLevel}
        techStack={techStack}
        durationSec={interview.durationSec}
        startedAt={interview.startedAt}
      />

      {/* Overall Score & Radar Breakdown */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-5">
          <OverallScoreCard
            score={report.overallScore}
            categories={radarData}
          />
        </div>
        <div className="min-w-0 lg:col-span-7">
          <ReportRadarChart data={radarData} />
        </div>
      </div>

      {/* Actionable Feedback */}
      <FeedbackSection
        strengths={report.strengths ?? []}
        weaknesses={report.weaknesses ?? []}
        suggestions={report.suggestions ?? []}
      />

      {/* Conversation Flow */}
      {interview.messages && interview.messages.length > 0 ? (
        <InterviewTimeline
          messages={interview.messages}
          onNodeClick={handleTimelineNodeClick}
        />
      ) : null}

      {/* Full Transcript */}
      {interview.messages && interview.messages.length > 0 ? (
        <TranscriptSection
          messages={interview.messages}
          focusMessage={jumpTarget}
        />
      ) : null}
    </div>
  );
}
