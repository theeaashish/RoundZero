import { Plus } from "lucide-react";
import { headers } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { serverClient } from "@/lib/orpc-server";
import { os_context } from "@/server/orpc";
import { HistoryStats } from "./_components/history-stats";
import { HistoryWorkspace } from "./_components/history-workspace";

export const metadata = {
  title: "History",
  description: "Review interviews and system design attempts",
};

export default async function InterviewPage() {
  const context = await os_context({ headers: await headers() });

  if (!context.user) {
    redirect("/sign-in?error=session");
  }

  const [initialData, initialAttempts, interviewStats, inProgressData] =
    await Promise.all([
      serverClient.interview.list({
        limit: 12,
        offset: 0,
      }),
      serverClient.practice.listAttempts({
        limit: 12,
        offset: 0,
      }),
      serverClient.interview.stats({}),
      serverClient.interview.list({
        limit: 1,
        offset: 0,
        status: "IN_PROGRESS",
      }),
    ]);

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-6 px-5 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1">
          <h1 className="text-[24px] font-medium leading-[1.15] tracking-[-0.03em] text-foreground sm:text-[28px]">
            History
          </h1>
          <p className="text-[13.5px] text-muted-foreground">
            Past mock interviews and system design attempts.
          </p>
        </div>

        <Link
          href="/dashboard/interview/create"
          className="btn-tactile-primary button-press-motion inline-flex h-8 w-fit items-center gap-1.5 rounded-[8px] ps-2.5 pe-3 text-[13px] font-medium whitespace-nowrap"
        >
          <Plus className="size-3.5" strokeWidth={2} />
          New interview
        </Link>
      </div>

      <HistoryStats
        totalSessions={interviewStats.totalSessions}
        completedSessions={interviewStats.completedCount}
        inProgressSessions={inProgressData.total}
        averageScore={interviewStats.averageScore}
      />

      <HistoryWorkspace
        initialInterviews={initialData}
        initialAttempts={initialAttempts}
      />
    </div>
  );
}
