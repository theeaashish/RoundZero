"use client";

import { format, formatDuration, intervalToDuration } from "date-fns";

interface InterviewSummaryProps {
  summary: string;
  jobTitle: string;
  type: string;
  experienceLevel: string;
  techStack: string[];
  durationSec: number;
  startedAt: Date;
}

const typeLabels: Record<string, string> = {
  TECHNICAL: "Technical",
  BEHAVIORAL: "Behavioral",
  SYSTEM_DESIGN: "System design",
};

const levelLabels: Record<string, string> = {
  JUNIOR: "Junior",
  MID: "Mid-level",
  SENIOR: "Senior",
};

export function InterviewSummary({
  summary,
  jobTitle,
  type,
  experienceLevel,
  techStack,
  durationSec,
  startedAt,
}: InterviewSummaryProps) {
  const duration = intervalToDuration({
    start: 0,
    end: durationSec * 1000,
  });

  const formattedDuration = formatDuration(duration, {
    format: ["hours", "minutes", "seconds"],
    zero: false,
  });

  const normalizedLevel = experienceLevel.toUpperCase();
  const metaItems = [
    { label: "Role", value: jobTitle, capitalize: true },
    { label: "Format", value: typeLabels[type] || type },
    { label: "Level", value: levelLabels[normalizedLevel] || experienceLevel },
    { label: "Duration", value: formattedDuration || "< 1 min", tabular: true },
    {
      label: "Date",
      value: format(new Date(startedAt), "MMM d, yyyy"),
      tabular: true,
    },
  ];

  return (
    <section className="overflow-hidden rounded-[16px] border border-border/80 bg-card">
      <div className="space-y-2.5 p-5 sm:p-6">
        <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-foreground">
          Summary
        </h2>
        <p className="min-w-0 max-w-[78ch] break-words text-[14.5px] leading-[1.65] text-foreground/90 [overflow-wrap:anywhere]">
          {summary}
        </p>

        {techStack.length > 0 ? (
          <div className="flex flex-wrap gap-1.5 pt-2">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="max-w-full truncate rounded-md bg-muted px-2 py-0.5 text-[12px] font-medium text-muted-foreground"
              >
                {tech}
              </span>
            ))}
          </div>
        ) : null}
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-border/70 bg-border/70 sm:grid-cols-3 lg:grid-cols-5">
        {metaItems.map((item) => (
          <div
            key={item.label}
            className="min-w-0 space-y-0.5 bg-card px-5 py-3.5"
          >
            <dt className="text-[12px] text-muted-foreground">{item.label}</dt>
            <dd
              title={item.value}
              className={`truncate text-[13.5px] font-medium text-foreground ${
                item.capitalize ? "capitalize" : ""
              } ${item.tabular ? "tabular-nums" : ""}`}
            >
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
