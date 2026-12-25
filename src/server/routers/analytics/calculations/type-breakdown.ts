import type { InterviewWithReport } from "../schemas";

export function calculateTypeBreakdown(interviews: InterviewWithReport[]) {
  const counts = {
    TECHNICAL: 0,
    BEHAVIORAL: 0,
    SYSTEM_DESIGN: 0,
  };

  for (const interview of interviews) {
    if (interview.type in counts) {
      counts[interview.type as keyof typeof counts]++;
    }
  }

  return [
    { name: "Technical", value: counts.TECHNICAL, color: "#155dfc" },
    { name: "System design", value: counts.SYSTEM_DESIGN, color: "#10b981" },
    { name: "Behavioral", value: counts.BEHAVIORAL, color: "#f59e0b" },
  ].filter((item) => item.value > 0);
}
