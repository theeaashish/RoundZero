import { cn } from "@/lib/utils";

interface HistoryStatsProps {
  totalSessions: number;
  completedSessions: number;
  inProgressSessions: number;
  averageScore: number | null;
}

interface StatCellProps {
  label: string;
  value: string;
  unit?: string;
  detail: string;
  className?: string;
}

function StatCell({ label, value, unit, detail, className }: StatCellProps) {
  return (
    <div className={cn("flex flex-col justify-between px-5 py-4", className)}>
      <span className="text-[12.5px] font-medium text-muted-foreground">
        {label}
      </span>

      <div className="mt-2.5 flex items-baseline gap-1.5">
        <span className="text-[28px] font-medium leading-none tracking-[-0.03em] tabular-nums text-foreground">
          {value}
        </span>
        {unit && (
          <span className="text-[13px] tabular-nums text-muted-foreground">
            {unit}
          </span>
        )}
      </div>

      <span className="mt-1.5 text-[12px] text-muted-foreground">{detail}</span>
    </div>
  );
}

export function HistoryStats({
  totalSessions,
  completedSessions,
  inProgressSessions,
  averageScore,
}: HistoryStatsProps) {
  const formattedAvg = averageScore !== null ? averageScore.toFixed(1) : "—";

  return (
    <section
      aria-label="History summary"
      className="grid grid-cols-2 overflow-hidden rounded-[16px] border border-border/80 bg-card lg:grid-cols-4"
    >
      <StatCell
        label="Total sessions"
        value={String(totalSessions)}
        detail="all time"
        className="border-e border-b border-border/70 lg:border-b-0"
      />
      <StatCell
        label="Completed"
        value={String(completedSessions)}
        detail="finished loops"
        className="border-b border-border/70 lg:border-e lg:border-b-0"
      />
      <StatCell
        label="In progress"
        value={String(inProgressSessions)}
        detail="ready to resume"
        className="border-e border-border/70"
      />
      <StatCell
        label="Average score"
        value={formattedAvg}
        unit={averageScore !== null ? "/ 100" : undefined}
        detail={averageScore !== null ? "completed loops" : "no scores yet"}
      />
    </section>
  );
}
