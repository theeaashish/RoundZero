"use client";

import type { Edge, Node } from "@xyflow/react";
import { Cpu, GitBranch, Trash2, X } from "lucide-react";
import { type ReactNode, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  ARCHITECTURE_LIMITS,
  type ArchitectureEdgeData,
  type ArchitectureNodeData,
  DEPLOYMENT_TIER_OPTIONS,
  EDGE_FLOW_OPTIONS,
  NODE_CRITICALITY_OPTIONS,
} from "@/lib/architecture-types";

interface NodeInspectorProps {
  selectedNode: Node<ArchitectureNodeData> | null;
  selectedEdge: Edge<ArchitectureEdgeData> | null;
  onUpdateNode: (
    nodeId: string,
    updates: Partial<ArchitectureNodeData>,
  ) => void;
  onUpdateEdge: (
    edgeId: string,
    updates: Partial<ArchitectureEdgeData>,
  ) => void;
  onDeleteNode?: (nodeId: string) => void;
  onDeleteEdge?: (edgeId: string) => void;
  onClose?: () => void;
}

function formatOption(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function NodeInspector({
  selectedNode,
  selectedEdge,
  onUpdateNode,
  onUpdateEdge,
  onDeleteNode,
  onDeleteEdge,
  onClose,
}: NodeInspectorProps) {
  if (!selectedNode && !selectedEdge) {
    return null;
  }

  return (
    <aside className="flex max-h-full w-full flex-col overflow-hidden rounded-[14px] border border-border/80 bg-card shadow-[var(--surface-ring)]">
      <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/70 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          {selectedNode ? (
            <Cpu className="size-3.5 shrink-0 text-primary" />
          ) : (
            <GitBranch className="size-3.5 shrink-0 text-primary" />
          )}
          <h2 className="truncate text-[13px] font-semibold text-foreground">
            {selectedNode ? selectedNode.data.label : "Connection"}
          </h2>
        </div>

        {onClose ? (
          <button
            type="button"
            aria-label="Close inspector"
            onClick={onClose}
            className="inline-flex size-6.5 shrink-0 cursor-pointer items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <X className="size-3.5" />
          </button>
        ) : null}
      </div>

      <div className="cmdk-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-3.5">
        {selectedNode ? (
          <NodeInspectorForm
            key={selectedNode.id}
            selectedNode={selectedNode}
            onUpdateNode={onUpdateNode}
            onDeleteNode={onDeleteNode}
          />
        ) : selectedEdge ? (
          <div className="space-y-3.5">
            <InspectorField label="Flow label">
              <Input
                className="h-8.5 rounded-[8px] text-[13px]"
                maxLength={ARCHITECTURE_LIMITS.edgeLabel}
                value={selectedEdge.data?.label ?? ""}
                onChange={(event) =>
                  onUpdateEdge(selectedEdge.id, { label: event.target.value })
                }
                placeholder="e.g. user read request"
              />
            </InspectorField>

            <InspectorField label="Protocol">
              <Input
                className="h-8.5 rounded-[8px] text-[13px]"
                maxLength={ARCHITECTURE_LIMITS.edgeProtocol}
                value={selectedEdge.data?.protocol ?? ""}
                onChange={(event) =>
                  onUpdateEdge(selectedEdge.id, {
                    protocol: event.target.value,
                  })
                }
                placeholder="e.g. HTTPS, gRPC, Kafka"
              />
            </InspectorField>

            <InspectorField label="Flow type">
              <Select
                value={selectedEdge.data?.flowType ?? "SYNC"}
                onValueChange={(value) =>
                  onUpdateEdge(selectedEdge.id, {
                    flowType: value as ArchitectureEdgeData["flowType"],
                  })
                }
              >
                <SelectTrigger className="h-8.5 w-full rounded-[8px] text-[12.5px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EDGE_FLOW_OPTIONS.map((option) => (
                    <SelectItem key={option} value={option}>
                      {formatOption(option)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </InspectorField>

            <InspectorField label="Notes">
              <Textarea
                rows={3}
                maxLength={ARCHITECTURE_LIMITS.edgeNotes}
                className="rounded-[8px] text-[12.5px]"
                value={selectedEdge.data?.notes ?? ""}
                onChange={(event) =>
                  onUpdateEdge(selectedEdge.id, { notes: event.target.value })
                }
                placeholder="Retries, batching, or queue semantics..."
              />
            </InspectorField>

            {onDeleteEdge ? (
              <div className="border-t border-border/70 pt-3">
                <button
                  type="button"
                  onClick={() => onDeleteEdge(selectedEdge.id)}
                  className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-muted/60 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:text-rose-400"
                >
                  <Trash2 className="size-3.5" />
                  Delete connection
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </aside>
  );
}

function NodeInspectorForm({
  selectedNode,
  onUpdateNode,
  onDeleteNode,
}: {
  selectedNode: Node<ArchitectureNodeData>;
  onUpdateNode: NodeInspectorProps["onUpdateNode"];
  onDeleteNode?: NodeInspectorProps["onDeleteNode"];
}) {
  const [instancesDraft, setInstancesDraft] = useState<string | null>(null);
  const displayInstances =
    instancesDraft ?? String(selectedNode.data.instances);

  return (
    <div className="space-y-3.5">
      {selectedNode.data.description || selectedNode.data.details ? (
        <p className="text-[12px] leading-relaxed text-muted-foreground">
          {selectedNode.data.description || selectedNode.data.details}
        </p>
      ) : null}

      <InspectorField label="Label">
        <Input
          className="h-8.5 rounded-[8px] text-[13px]"
          maxLength={ARCHITECTURE_LIMITS.nodeLabel}
          value={selectedNode.data.label}
          onChange={(event) =>
            onUpdateNode(selectedNode.id, { label: event.target.value })
          }
          onBlur={(event) => {
            const trimmed = event.target.value.trim();
            onUpdateNode(selectedNode.id, {
              label: trimmed || "Component",
            });
          }}
        />
      </InspectorField>

      <InspectorField label="Technology">
        <Input
          className="h-8.5 rounded-[8px] text-[13px]"
          maxLength={ARCHITECTURE_LIMITS.nodeTechnology}
          value={selectedNode.data.technology ?? ""}
          onChange={(event) =>
            onUpdateNode(selectedNode.id, {
              technology: event.target.value,
            })
          }
          placeholder="e.g. Postgres, Redis, Kafka"
        />
      </InspectorField>

      <div className="grid grid-cols-2 gap-2.5">
        <InspectorField label="Instances">
          <Input
            type="number"
            min={ARCHITECTURE_LIMITS.minInstances}
            max={ARCHITECTURE_LIMITS.maxInstances}
            step={1}
            className="h-8.5 rounded-[8px] text-[13px] tabular-nums"
            value={displayInstances}
            onChange={(event) => {
              const raw = event.target.value;
              setInstancesDraft(raw);
              if (raw === "") return;
              const parsed = Number(raw);
              if (Number.isFinite(parsed)) {
                const clamped = Math.min(
                  ARCHITECTURE_LIMITS.maxInstances,
                  Math.max(
                    ARCHITECTURE_LIMITS.minInstances,
                    Math.round(parsed),
                  ),
                );
                onUpdateNode(selectedNode.id, { instances: clamped });
              }
            }}
            onBlur={() => {
              const parsed = Number(displayInstances);
              const clamped = Number.isFinite(parsed)
                ? Math.min(
                    ARCHITECTURE_LIMITS.maxInstances,
                    Math.max(
                      ARCHITECTURE_LIMITS.minInstances,
                      Math.round(parsed),
                    ),
                  )
                : ARCHITECTURE_LIMITS.minInstances;
              setInstancesDraft(null);
              onUpdateNode(selectedNode.id, { instances: clamped });
            }}
          />
        </InspectorField>

        <InspectorField label="Tier">
          <Select
            value={selectedNode.data.deploymentTier}
            onValueChange={(value) =>
              onUpdateNode(selectedNode.id, {
                deploymentTier: value as ArchitectureNodeData["deploymentTier"],
              })
            }
          >
            <SelectTrigger className="h-8.5 w-full rounded-[8px] text-[12.5px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DEPLOYMENT_TIER_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  {formatOption(option)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </InspectorField>
      </div>

      <InspectorField label="Criticality">
        <Select
          value={selectedNode.data.criticality}
          onValueChange={(value) =>
            onUpdateNode(selectedNode.id, {
              criticality: value as ArchitectureNodeData["criticality"],
            })
          }
        >
          <SelectTrigger className="h-8.5 w-full rounded-[8px] text-[12.5px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {NODE_CRITICALITY_OPTIONS.map((option) => (
              <SelectItem key={option} value={option}>
                {formatOption(option)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </InspectorField>

      <InspectorField label="Capacity">
        <Input
          className="h-8.5 rounded-[8px] text-[13px]"
          maxLength={ARCHITECTURE_LIMITS.nodeCapacity}
          value={selectedNode.data.capacity ?? ""}
          onChange={(event) =>
            onUpdateNode(selectedNode.id, {
              capacity: event.target.value,
            })
          }
          placeholder="e.g. 25k RPS, 200 GB/day"
        />
      </InspectorField>

      <InspectorField label="Design notes">
        <Textarea
          rows={3}
          maxLength={ARCHITECTURE_LIMITS.nodeNotes}
          className="rounded-[8px] text-[12.5px]"
          value={selectedNode.data.notes ?? ""}
          onChange={(event) =>
            onUpdateNode(selectedNode.id, { notes: event.target.value })
          }
          placeholder="Scaling, sharding, or failover notes..."
        />
      </InspectorField>

      {onDeleteNode ? (
        <div className="border-t border-border/70 pt-3">
          <button
            type="button"
            onClick={() => onDeleteNode(selectedNode.id)}
            className="inline-flex h-8 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[8px] bg-muted/60 text-[12.5px] font-medium text-muted-foreground transition-colors hover:bg-rose-500/10 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:text-rose-400"
          >
            <Trash2 className="size-3.5" />
            Delete component
          </button>
        </div>
      ) : null}
    </div>
  );
}

function InspectorField({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <span className="block text-[12px] font-medium text-muted-foreground">
        {label}
      </span>
      {children}
    </div>
  );
}
