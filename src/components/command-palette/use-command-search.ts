"use client";

import { useQuery } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { Network } from "lucide-react";
import { useMemo } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import {
  formatInterviewDuration,
  getInterviewHref,
  interviewStatusDetails,
  interviewTypeDetails,
} from "@/lib/interview-presentation";
import { orpc } from "@/lib/orpc-client";
import type { InterviewItem } from "@/server/routers/interview/schemas";
import {
  ACTION_COMMANDS,
  ADMIN_COMMANDS,
  filterAndGroupCommands,
  PAGE_COMMANDS,
} from "./commands";
import type { CommandBadgeTone, CommandItem, CommandScope } from "./types";

const NO_EXTRA_ITEMS: CommandItem[] = [];

const COMPLEXITY_BADGE: Record<
  string,
  { label: string; tone: CommandBadgeTone }
> = {
  EASY: { label: "Easy", tone: "emerald" },
  MEDIUM: { label: "Medium", tone: "amber" },
  HARD: { label: "Hard", tone: "neutral" },
};

function labelize(value: string): string {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function mapInterviewToCommand(interview: InterviewItem): CommandItem {
  const { icon, label: typeLabel } = interviewTypeDetails[interview.type];
  const durationLabel = formatInterviewDuration(interview.durationSec);
  const relativeDate = formatDistanceToNow(new Date(interview.startedAt), {
    addSuffix: true,
  });

  const isCompleted =
    interview.status === "COMPLETED" && interview.score !== null;
  const badge =
    interview.status === "COMPLETED"
      ? undefined
      : {
          label: interviewStatusDetails[interview.status].label,
          tone:
            interview.status === "IN_PROGRESS"
              ? ("amber" as const)
              : ("neutral" as const),
        };

  return {
    id: `interview-${interview.id}`,
    group: "interviews",
    title: interview.jobTitle,
    subtitle: `${typeLabel} · ${durationLabel} · ${relativeDate}`,
    href: getInterviewHref(interview),
    keywords: [typeLabel.toLowerCase(), interview.status.toLowerCase()],
    icon,
    meta: isCompleted ? `${interview.score} / 100` : undefined,
    badge,
  };
}

interface UseCommandSearchOptions {
  open: boolean;
  query: string;
  scope: CommandScope;
  isAdmin?: boolean;
  extraItems?: CommandItem[];
}

export function useCommandSearch({
  open,
  query,
  scope,
  isAdmin = false,
  extraItems = NO_EXTRA_ITEMS,
}: UseCommandSearchOptions) {
  const debouncedQuery = useDebounce(query.trim(), 250);
  const remoteSearch = debouncedQuery || undefined;

  const {
    data: interviewsData,
    isFetching: isInterviewsLoading,
    isError: isInterviewsError,
  } = useQuery({
    ...orpc.interview.list.queryOptions({
      input: { limit: 20, search: remoteSearch },
      meta: { suppressErrorToast: true },
      staleTime: 1000 * 60,
    }),
    enabled: open,
  });

  const {
    data: problemsData,
    isFetching: isProblemsLoading,
    isError: isProblemsError,
  } = useQuery({
    ...orpc.practice.getProblems.queryOptions({
      input: { limit: 20, search: remoteSearch },
      meta: { suppressErrorToast: true },
      staleTime: 1000 * 60,
    }),
    enabled: open,
    retry: false,
  });

  const allItems = useMemo<CommandItem[]>(() => {
    const interviewItems = (interviewsData?.interviews ?? []).map(
      mapInterviewToCommand,
    );

    const designItems: CommandItem[] = (problemsData?.problems ?? []).map(
      (problem) => {
        const domain = labelize(problem.domain);
        const complexity =
          COMPLEXITY_BADGE[problem.complexity] ?? COMPLEXITY_BADGE.MEDIUM;
        return {
          id: `design-${problem.id}`,
          group: "design",
          title: problem.title,
          subtitle: `${domain} · ${problem.estimatedDurationMinutes} min`,
          href: `/dashboard/practice/design/${problem.id}`,
          keywords: [
            domain.toLowerCase(),
            problem.complexity.toLowerCase(),
            ...(problem.tags ?? []).map((tag) => tag.toLowerCase()),
          ],
          icon: Network,
          badge: complexity,
        };
      },
    );

    return [
      ...extraItems,
      ...ACTION_COMMANDS,
      ...interviewItems,
      ...designItems,
      ...PAGE_COMMANDS,
      ...(isAdmin ? ADMIN_COMMANDS : []),
    ];
  }, [extraItems, interviewsData, problemsData, isAdmin]);

  const groups = useMemo(() => {
    const grouped = filterAndGroupCommands(allItems, query, scope);
    if (scope === "all" && !query.trim()) {
      return grouped.map((group) =>
        group.id === "interviews" || group.id === "design"
          ? { ...group, items: group.items.slice(0, 4) }
          : group,
      );
    }
    return grouped;
  }, [allItems, query, scope]);

  const flatItems = useMemo(
    () => groups.flatMap((group) => group.items),
    [groups],
  );

  return {
    groups,
    flatItems,
    isLoadingRemote: isInterviewsLoading || isProblemsLoading,
    hasRemoteError: isInterviewsError || isProblemsError,
  };
}
