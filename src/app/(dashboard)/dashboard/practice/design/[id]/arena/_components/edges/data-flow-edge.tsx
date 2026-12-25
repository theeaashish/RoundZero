import {
  BaseEdge,
  type Edge,
  EdgeLabelRenderer,
  type EdgeProps,
  getBezierPath,
  useReactFlow,
} from "@xyflow/react";
import { X } from "lucide-react";
import { memo, useCallback, useState } from "react";
import {
  ARCHITECTURE_LIMITS,
  type ArchitectureEdgeData,
} from "@/lib/architecture-types";
import { cn } from "@/lib/utils";
import { useLoadTestVisualization } from "../load-test/load-test-context";

type DataFlowEdgeType = Edge<ArchitectureEdgeData, "dataFlowEdge">;

const SIMULATION_STROKE_COLORS: Record<string, string> = {
  failed: "var(--destructive)",
  buffering: "var(--color-amber-500)",
  congested: "var(--color-orange-500)",
  flowing: "var(--primary)",
  idle: "color-mix(in oklch, var(--muted-foreground) 25%, transparent)",
};

function getEdgeStrokeColor(
  simulation?: { kind: string },
  selected?: boolean,
  hovered?: boolean,
): string {
  if (simulation) {
    return (
      SIMULATION_STROKE_COLORS[simulation.kind] ?? SIMULATION_STROKE_COLORS.idle
    );
  }
  if (selected) return "var(--primary)";
  if (hovered) return "color-mix(in oklch, var(--primary) 70%, transparent)";
  return "color-mix(in oklch, var(--muted-foreground) 55%, transparent)";
}

function getPacketColor(simulation?: {
  failed?: boolean;
  buffering?: boolean;
}): string {
  if (simulation?.failed) return "var(--destructive)";
  if (simulation?.buffering) return "var(--color-amber-500)";
  return "var(--primary)";
}

function DataFlowEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
  selected,
  data,
}: EdgeProps<DataFlowEdgeType>) {
  const { setEdges } = useReactFlow();
  const { result, running } = useLoadTestVisualization();
  const simulation = result?.edgeStates[id];
  const packetCount = running ? (result?.packetsByEdge[id] ?? 0) : 0;
  const [hovered, setHovered] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draftLabel, setDraftLabel] = useState("");
  const currentLabel = data?.label ?? "";

  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const onDelete = useCallback(() => {
    setEdges((edges) => edges.filter((e) => e.id !== id));
  }, [id, setEdges]);

  const startEditing = useCallback(() => {
    setDraftLabel(currentLabel);
    setIsEditing(true);
  }, [currentLabel]);

  const commitLabel = useCallback(() => {
    setIsEditing(false);
    setEdges((edges) =>
      edges.map((e) =>
        e.id === id
          ? {
              ...e,
              data: { ...e.data, label: draftLabel.trim() || undefined },
            }
          : e,
      ),
    );
  }, [draftLabel, id, setEdges]);

  const strokeColor = getEdgeStrokeColor(simulation, selected, hovered);
  const packetColor = getPacketColor(simulation);

  return (
    <>
      {/* Invisible fat hit-area for hover */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: SVG path hover hit area */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={20}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      />

      {/* Visible edge */}
      <BaseEdge
        path={edgePath}
        markerEnd={markerEnd}
        style={{
          ...style,
          strokeWidth: simulation
            ? 1.8 + simulation.intensity * 2.2
            : selected
              ? 2.25
              : 1.5,
          stroke: strokeColor,
          strokeDasharray: simulation?.failed
            ? "3 7"
            : data?.flowType === "ASYNC"
              ? "5 4"
              : undefined,
          opacity: simulation && simulation.kind === "idle" ? 0.35 : 1,
          transition: "stroke 0.2s, stroke-width 0.2s, opacity 0.2s",
        }}
        className={cn(
          simulation?.kind === "failed"
            ? "load-test-edge-failed"
            : data?.flowType === "ASYNC" || simulation?.kind === "flowing"
              ? "animated-dash"
              : undefined,
        )}
      />

      {Array.from({ length: packetCount }, (_, index) => (
        <circle
          // biome-ignore lint/suspicious/noArrayIndexKey: Fixed index packet circles
          key={`${id}-packet-${index}`}
          r={simulation?.failed ? 3.5 : 3}
          fill={packetColor}
          className="load-test-packet pointer-events-none"
        >
          <animateMotion
            path={edgePath}
            dur={`${Math.max(0.65, 2.2 - (simulation?.intensity ?? 0) * 1.2)}s`}
            begin={`${-(index / Math.max(1, packetCount)) * 2}s`}
            repeatCount="indefinite"
          />
        </circle>
      ))}

      <EdgeLabelRenderer>
        {/* biome-ignore lint/a11y/noStaticElementInteractions: Edge label wrapper hover */}
        <div
          className="nodrag nopan pointer-events-auto absolute"
          style={{
            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
          }}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {/* Label or add-label button */}
          {isEditing ? (
            <input
              // biome-ignore lint/a11y/noAutofocus: Autofocus required for inline editing
              autoFocus
              maxLength={ARCHITECTURE_LIMITS.edgeLabel}
              value={draftLabel}
              onChange={(e) => setDraftLabel(e.target.value)}
              onBlur={commitLabel}
              onKeyDown={(e) => {
                if (e.key === "Enter") commitLabel();
                if (e.key === "Escape") {
                  setIsEditing(false);
                  setDraftLabel(currentLabel);
                }
              }}
              className="h-6 w-24 rounded-md border border-primary/40 bg-background px-1.5 text-[10px] font-medium text-foreground shadow-sm outline-none focus:ring-1 focus:ring-primary/40 text-center"
            />
          ) : (
            <button
              type="button"
              onClick={startEditing}
              title={currentLabel || undefined}
              className={cn(
                "flex max-w-[140px] cursor-pointer items-center gap-1 rounded-[6px] border px-2 py-0.5 text-[10.5px] font-medium transition-colors",
                currentLabel
                  ? "border-border/80 bg-card text-foreground shadow-sm hover:border-primary/40"
                  : "border-transparent bg-transparent text-muted-foreground/60 hover:border-border/60 hover:bg-card hover:text-foreground",
                (hovered || selected) &&
                  !currentLabel &&
                  "border-border/60 bg-card text-muted-foreground",
              )}
            >
              <span className="min-w-0 truncate">
                {currentLabel || (hovered || selected ? "Add label" : "")}
              </span>
            </button>
          )}

          {/* Delete button */}
          {(hovered || selected) && !isEditing && (
            <button
              type="button"
              onClick={onDelete}
              aria-label="Delete connection"
              className="absolute -end-2 -top-2 flex size-4 cursor-pointer items-center justify-center rounded-full border border-border/80 bg-card shadow-sm transition-colors hover:border-rose-500/50 hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400"
            >
              <X className="size-2.5" />
            </button>
          )}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}

export const DataFlowEdge = memo(
  DataFlowEdgeComponent,
  (prevProps, nextProps) => {
    return (
      prevProps.id === nextProps.id &&
      prevProps.selected === nextProps.selected &&
      prevProps.sourceX === nextProps.sourceX &&
      prevProps.sourceY === nextProps.sourceY &&
      prevProps.targetX === nextProps.targetX &&
      prevProps.targetY === nextProps.targetY &&
      prevProps.sourcePosition === nextProps.sourcePosition &&
      prevProps.targetPosition === nextProps.targetPosition &&
      prevProps.data?.label === nextProps.data?.label &&
      prevProps.data?.protocol === nextProps.data?.protocol &&
      prevProps.data?.flowType === nextProps.data?.flowType &&
      prevProps.data?.notes === nextProps.data?.notes
    );
  },
);
