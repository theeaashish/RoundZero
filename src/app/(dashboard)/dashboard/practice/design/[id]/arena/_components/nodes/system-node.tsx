import { Handle, type Node, type NodeProps, Position } from "@xyflow/react";
import { createElement, memo } from "react";
import type { ArchitectureNodeData } from "@/lib/architecture-types";
import { DESIGN_NODES } from "@/lib/design-nodes";
import { cn } from "@/lib/utils";
import { useLoadTestVisualization } from "../load-test/load-test-context";

export type SystemNodeData = ArchitectureNodeData;

type CustomNode = Node<SystemNodeData, "systemNode">;

const NODE_BY_TYPE = new Map(DESIGN_NODES.map((n) => [n.type, n]));

function getNodeIcon(nodeType: string) {
  return NODE_BY_TYPE.get(nodeType)?.icon;
}

function formatTier(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

const STATUS_DOT: Record<string, { dot: string; label: string; ring: string }> =
  {
    healthy: {
      dot: "bg-emerald-500",
      label: "Healthy",
      ring: "border-emerald-500/70",
    },
    buffering: {
      dot: "bg-amber-500",
      label: "Buffering",
      ring: "border-amber-500/70",
    },
    stressed: {
      dot: "bg-orange-500",
      label: "Stressed",
      ring: "border-orange-500/80",
    },
    overloaded: {
      dot: "bg-rose-500",
      label: "Overloaded",
      ring: "border-rose-500",
    },
  };

const HANDLE_BASE =
  "!size-2.5 !border-2 !border-card !bg-muted-foreground/50 !transition-[background-color,transform] hover:!scale-125 hover:!bg-primary";

function SystemNodeComponent({ id, data, selected }: NodeProps<CustomNode>) {
  const Icon = getNodeIcon(data.type);
  const { result, running } = useLoadTestVisualization();
  const simulation = result?.nodeStates[id];
  const simStyle =
    simulation?.reachable && simulation.state !== "idle"
      ? STATUS_DOT[simulation.state]
      : null;

  return (
    <div
      className={cn(
        "relative flex min-w-[196px] max-w-[236px] items-center gap-3 rounded-[12px] border bg-card px-3.5 py-3 shadow-[var(--surface-ring)] transition-colors",
        selected
          ? "border-primary ring-2 ring-primary/15"
          : "border-border/90 hover:border-foreground/30",
        simStyle?.ring,
        simulation && !simulation.reachable && "opacity-45 grayscale",
        running &&
          simulation?.state === "overloaded" &&
          "animate-pulse motion-reduce:animate-none",
      )}
    >
      <Handle type="target" position={Position.Top} className={HANDLE_BASE} />
      <Handle
        type="source"
        position={Position.Bottom}
        className={HANDLE_BASE}
      />
      <Handle
        type="source"
        position={Position.Right}
        className={HANDLE_BASE}
        id="right"
      />
      <Handle
        type="target"
        position={Position.Left}
        className={HANDLE_BASE}
        id="left"
      />

      {simStyle ? (
        <span className="absolute -top-2.5 end-2.5 z-10 inline-flex items-center gap-1 rounded-full bg-card px-1.5 py-0.5 text-[10.5px] font-medium text-foreground shadow-[var(--surface-ring)]">
          <span className={cn("size-1.5 rounded-full", simStyle.dot)} />
          {simStyle.label}
        </span>
      ) : null}

      <div
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-[8px] transition-colors",
          selected
            ? "bg-primary/10 text-primary"
            : "bg-muted text-foreground/85",
        )}
      >
        {Icon ? createElement(Icon, { className: "size-4" }) : null}
      </div>

      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="truncate text-[13px] font-semibold leading-tight text-foreground">
          {data.label}
        </div>
        {data.technology || data.details ? (
          <div className="truncate text-[11.5px] leading-tight text-muted-foreground">
            {data.technology || data.details}
          </div>
        ) : null}
        <div className="truncate text-[11px] leading-tight text-muted-foreground/80 tabular-nums">
          {data.instances}x · {formatTier(data.deploymentTier)}
        </div>
      </div>
    </div>
  );
}

export const SystemNode = memo(SystemNodeComponent, (prevProps, nextProps) => {
  return (
    prevProps.selected === nextProps.selected &&
    prevProps.dragging === nextProps.dragging &&
    prevProps.data.label === nextProps.data.label &&
    prevProps.data.type === nextProps.data.type &&
    prevProps.data.technology === nextProps.data.technology &&
    prevProps.data.details === nextProps.data.details &&
    prevProps.data.instances === nextProps.data.instances &&
    prevProps.data.deploymentTier === nextProps.data.deploymentTier &&
    prevProps.data.criticality === nextProps.data.criticality &&
    prevProps.data.capacity === nextProps.data.capacity &&
    prevProps.data.notes === nextProps.data.notes
  );
});
