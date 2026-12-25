"use client";

import { useQuery } from "@tanstack/react-query";
import { DashboardQueryError } from "@/components/dashboard-query-error";
import { orpc } from "@/lib/orpc-client";
import { PracticeCadence } from "./practice-cadence";
import { QuickStart } from "./quick-start";
import { RecentInterviews } from "./recent-interviews";
import { RecommendedPractice } from "./recommended-practice";
import { SkillProgress } from "./skill-progress";
import { StatsCards } from "./stats-cards";
import { WelcomeHeader } from "./welcome-header";

const COMPLEXITY_LABELS = {
  EASY: "Easy",
  MEDIUM: "Medium",
  HARD: "Hard",
} as const;

const labelize = (value: string) =>
  value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

export default function DashboardContent({
  userName,
}: {
  userName: string | null;
}) {
  const stats = useQuery(
    orpc.interview.stats.queryOptions({
      input: {},
      meta: { suppressErrorToast: true },
    }),
  );
  const analytics = useQuery(
    orpc.analytics.getData.queryOptions({
      input: { period: "30d" },
      meta: { suppressErrorToast: true },
    }),
  );
  const recent = useQuery(
    orpc.interview.list.queryOptions({
      input: { limit: 5 },
      meta: { suppressErrorToast: true },
    }),
  );
  const skills = useQuery(
    orpc.interview.skillProgress.queryOptions({
      input: {},
      meta: { suppressErrorToast: true },
    }),
  );
  const practice = useQuery(
    orpc.practice.getProblems.queryOptions({
      input: { limit: 3 },
      meta: { suppressErrorToast: true },
    }),
  );

  const recommendedPracticeItems = practice.data?.problems.map((problem) => ({
    id: problem.id,
    title: problem.title,
    category: labelize(problem.domain),
    difficulty:
      COMPLEXITY_LABELS[problem.complexity as keyof typeof COMPLEXITY_LABELS] ??
      COMPLEXITY_LABELS.MEDIUM,
    estimatedTime: `${problem.estimatedDurationMinutes} min`,
    href: `/dashboard/practice/design/${problem.id}`,
  }));

  const nextFocus =
    analytics.data?.insights.suggestions[0] ??
    analytics.data?.insights.weaknesses[0] ??
    null;

  return (
    <div className="mx-auto w-full max-w-[1280px] space-y-7 px-5 py-6 sm:px-8 sm:py-8">
      <WelcomeHeader
        userName={userName}
        totalSessions={stats.data?.totalSessions}
        completedCount={stats.data?.completedCount}
        totalDurationSec={stats.data?.totalDurationSec}
        isStatsLoading={stats.isPending}
        isStatsUnavailable={stats.isLoadingError}
      />

      {stats.isLoadingError ? (
        <DashboardQueryError
          title="Could not load practice metrics"
          onRetry={() => stats.refetch()}
          retrying={stats.isFetching}
        />
      ) : (
        <StatsCards
          stats={stats.data}
          overview={analytics.data?.overview}
          isLoading={stats.isPending}
        />
      )}

      <QuickStart />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.65fr)_minmax(300px,1fr)]">
        <div className="min-w-0 space-y-6">
          <RecentInterviews
            interviews={recent.data?.interviews}
            isLoading={recent.isPending}
            onRetry={recent.isLoadingError ? () => recent.refetch() : undefined}
          />
          <PracticeCadence
            days={analytics.data?.activityHeatmap}
            isLoading={analytics.isPending}
            onRetry={
              analytics.isLoadingError ? () => analytics.refetch() : undefined
            }
          />
        </div>

        <div className="min-w-0 space-y-6">
          <SkillProgress
            skills={skills.data?.skills}
            nextFocus={nextFocus}
            isLoading={skills.isPending}
            onRetry={skills.isLoadingError ? () => skills.refetch() : undefined}
          />
          <RecommendedPractice
            items={recommendedPracticeItems}
            isLoading={practice.isPending}
            onRetry={
              practice.isLoadingError ? () => practice.refetch() : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
