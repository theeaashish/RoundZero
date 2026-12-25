import { Code2, Network, Users } from "lucide-react";
import type { InterviewItem } from "@/server/routers/interview/schemas";

export const interviewTypeDetails = {
  TECHNICAL: { label: "Technical", icon: Code2 },
  BEHAVIORAL: { label: "Behavioral", icon: Users },
  SYSTEM_DESIGN: { label: "System design", icon: Network },
} as const;

export const interviewStatusDetails = {
  COMPLETED: { label: "Completed", dot: "bg-emerald-500" },
  IN_PROGRESS: { label: "In progress", dot: "bg-amber-500" },
  SETUP: { label: "Setup", dot: "bg-muted-foreground" },
  FAILED: { label: "Failed", dot: "bg-rose-500" },
} as const;

export function formatInterviewDuration(durationSec: number) {
  const minutes = Math.round(durationSec / 60);
  return minutes < 1 ? "<1 min" : `${minutes} min`;
}

export function getInterviewHref({
  id,
  status,
}: Pick<InterviewItem, "id" | "status">) {
  const sessionHref = `/dashboard/interview/${id}`;
  return status === "COMPLETED" ? `${sessionHref}/report` : sessionHref;
}
