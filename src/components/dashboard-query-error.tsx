import { cn } from "@/lib/utils";

export function DashboardQueryError({
  title,
  onRetry,
  retrying = false,
  className,
}: {
  title: string;
  onRetry: () => void;
  retrying?: boolean;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-border/80 bg-card px-5 py-8 text-center",
        className,
      )}
    >
      <output className="block">
        <p className="text-sm font-medium text-foreground">{title}</p>
        <p className="mt-1 text-[12.5px] text-muted-foreground">
          {retrying ? "Trying again…" : "Check your connection and try again."}
        </p>
      </output>
      <button
        type="button"
        onClick={onRetry}
        disabled={retrying}
        className="btn-tactile-outline button-press-motion mt-3 inline-flex h-8 items-center rounded-[8px] px-3 text-[12.5px] font-medium enabled:cursor-pointer disabled:opacity-60"
      >
        Try again
      </button>
    </div>
  );
}
