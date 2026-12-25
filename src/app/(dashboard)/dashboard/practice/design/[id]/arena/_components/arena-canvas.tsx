"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { useQuery } from "@tanstack/react-query";
import {
  addEdge,
  Background,
  BackgroundVariant,
  type Connection,
  Controls,
  type Edge,
  type EdgeTypes,
  MiniMap,
  type Node,
  type NodeTypes,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  ArrowLeft,
  BookOpen,
  Loader2,
  PanelLeft,
  Save,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useSidebar } from "@/components/ui/sidebar";
import { ModeToggle } from "@/components/ui/theme-toggle";
import {
  type ArchitectureEvaluation,
  architectureEvaluationSchema,
} from "@/lib/architecture-evaluation";
import {
  ARCHITECTURE_LIMITS,
  type ArchitectureEdgeData,
  type ArchitectureNodeData,
  architectureCanvasSchema,
  normalizeArchitectureEdgeData,
} from "@/lib/architecture-types";
import { buildArchitectureNodeData } from "@/lib/design-nodes";
import { orpc, orpcClient } from "@/lib/orpc-client";
import { cn } from "@/lib/utils";
import { DataFlowEdge } from "./edges/data-flow-edge";
import { EvaluationResultsSheet } from "./evaluation-results-sheet";
import { LoadTestVisualizationProvider } from "./load-test/load-test-context";
import { LoadTestPanel } from "./load-test/load-test-panel";
import { LoadTestSummary } from "./load-test/load-test-summary";
import { useLoadTest } from "./load-test/use-load-test";
import { NodeInspector } from "./node-inspector";
import { NodeSidebar } from "./node-sidebar";
import { SystemNode } from "./nodes/system-node";

export interface ArenaProblemSummary {
  title: string;
  description: string;
  complexity: string;
  functionalReqs: string[];
  nonFunctionalReqs: string[];
  estimatedDurationMinutes: number;
}

const nodeTypes: NodeTypes = {
  systemNode: SystemNode,
};

const edgeTypes: EdgeTypes = {
  dataFlowEdge: DataFlowEdge,
};

const defaultEdgeOptions = {
  type: "dataFlowEdge",
  animated: false,
};

const connectionLineStyle = {
  strokeWidth: 1.75,
  stroke: "var(--primary)",
};

const COMPLEXITY_DOT: Record<string, { dot: string; label: string }> = {
  EASY: { dot: "bg-emerald-500", label: "Easy" },
  MEDIUM: { dot: "bg-amber-500", label: "Medium" },
  HARD: { dot: "bg-rose-500", label: "Hard" },
};

function RoundedSidebarGlyph() {
  return (
    <svg viewBox="0 0 18 18" fill="none" aria-hidden="true" className="size-4">
      <rect
        x="2"
        y="3"
        width="14"
        height="12"
        rx="3.2"
        stroke="currentColor"
        strokeWidth="1.45"
      />
      <path
        d="M6.75 3.75v10.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ArenaInner({
  problemId,
  problem,
}: {
  problemId: string;
  problem: ArenaProblemSummary;
}) {
  const { toggleSidebar, isMobile, open, openMobile } = useSidebar();
  const { resolvedTheme } = useTheme();
  const [nodes, setNodes, onNodesChange] = useNodesState<
    Node<ArchitectureNodeData>
  >([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<
    Edge<ArchitectureEdgeData>
  >([]);
  const { screenToFlowPosition, getNodes, getEdges, fitView, setCenter } =
    useReactFlow<Node<ArchitectureNodeData>, Edge<ArchitectureEdgeData>>();

  const loadTest = useLoadTest(nodes, edges);

  const [paletteOpen, setPaletteOpen] = useState(true);

  useEffect(() => {
    if (window.matchMedia("(max-width: 767px)").matches) {
      setPaletteOpen(false);
    }
  }, []);
  const [briefOpen, setBriefOpen] = useState(false);
  const [clearDialogOpen, setClearDialogOpen] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [evaluationResult, setEvaluationResult] =
    useState<ArchitectureEvaluation | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<{
    problemId: string;
    at: Date;
  } | null>(null);
  const lastSavedAt = lastSaved?.problemId === problemId ? lastSaved.at : null;

  const mountedRef = useRef(true);
  const hydratedProblemIdRef = useRef<string | null>(null);
  const lastSavedSnapshotRef = useRef("");
  const autoSaveRequestRef = useRef(0);
  const autoSaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, []);

  const { data: attempt, isLoading } = useQuery({
    ...orpc.practice.getAttempt.queryOptions({
      input: { problemId },
    }),
    refetchOnWindowFocus: false,
  });

  const {
    object: streamedObject,
    submit: submitEvaluationStream,
    isLoading: isStreamingEvaluation,
    stop: stopEvaluationStream,
    clear: clearEvaluationStream,
  } = useObject({
    api: "/api/practice/evaluate-stream",
    schema: architectureEvaluationSchema,
    onFinish({ object }) {
      if (object) {
        setEvaluationResult(object as ArchitectureEvaluation);
        toast.success("Architecture review complete.");
      }
    },
    onError(error) {
      toast.error(error.message || "Failed to evaluate architecture.");
    },
  });

  useEffect(() => {
    if (attempt === undefined || hydratedProblemIdRef.current === problemId) {
      return;
    }

    const parsed = architectureCanvasSchema.safeParse(
      attempt?.architectureJson,
    );
    const canvas = parsed.success ? parsed.data : { nodes: [], edges: [] };

    setNodes(canvas.nodes as Node<ArchitectureNodeData>[]);
    setEdges(canvas.edges as Edge<ArchitectureEdgeData>[]);
    lastSavedSnapshotRef.current = JSON.stringify(canvas);
    hydratedProblemIdRef.current = problemId;

    const parsedFeedback = architectureEvaluationSchema.safeParse(
      attempt?.aiFeedback,
    );
    if (parsedFeedback.success) {
      setEvaluationResult(parsedFeedback.data);
    }

    const timer = setTimeout(() => fitView({ padding: 0.35, maxZoom: 1 }), 60);
    return () => {
      clearTimeout(timer);
    };
  }, [attempt, fitView, problemId, setEdges, setNodes]);

  const handleSelectNodeFromSummary = useCallback(
    (nodeId: string) => {
      const targetNode = getNodes().find((n) => n.id === nodeId);
      if (targetNode) {
        setNodes((nds) =>
          nds.map((n) => ({
            ...n,
            selected: n.id === nodeId,
          })),
        );
        const x =
          targetNode.position.x + (targetNode.measured?.width ?? 190) / 2;
        const y =
          targetNode.position.y + (targetNode.measured?.height ?? 72) / 2;
        setCenter(x, y, { zoom: 1.1, duration: 450 });
      }
    },
    [getNodes, setCenter, setNodes],
  );

  const selectedNode = useMemo(
    () => nodes.find((node) => node.selected) ?? null,
    [nodes],
  );
  const selectedEdge = useMemo(
    () => edges.find((edge) => edge.selected) ?? null,
    [edges],
  );

  const clearSelection = useCallback(() => {
    setNodes((nds) =>
      nds.map((n) => (n.selected ? { ...n, selected: false } : n)),
    );
    setEdges((eds) =>
      eds.map((e) => (e.selected ? { ...e, selected: false } : e)),
    );
  }, [setNodes, setEdges]);

  const deleteNode = useCallback(
    (nodeId: string) => {
      setNodes((currentNodes) =>
        currentNodes.filter((node) => node.id !== nodeId),
      );
      setEdges((currentEdges) =>
        currentEdges.filter(
          (edge) => edge.source !== nodeId && edge.target !== nodeId,
        ),
      );
    },
    [setNodes, setEdges],
  );

  const deleteEdge = useCallback(
    (edgeId: string) => {
      setEdges((currentEdges) =>
        currentEdges.filter((edge) => edge.id !== edgeId),
      );
    },
    [setEdges],
  );

  // Autosave when diagram changes (debounced 1400ms)
  // biome-ignore lint/correctness/useExhaustiveDependencies: re-schedule debounced autosave whenever nodes or edges change
  useEffect(() => {
    if (hydratedProblemIdRef.current !== problemId) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
    }

    autoSaveTimerRef.current = setTimeout(async () => {
      autoSaveTimerRef.current = null;
      const currentNodes = getNodes();
      const currentEdges = getEdges();
      const parsed = architectureCanvasSchema.safeParse({
        nodes: currentNodes,
        edges: currentEdges,
      });
      if (!parsed.success) return;

      const currentSnapshot = JSON.stringify(parsed.data);
      if (currentSnapshot === lastSavedSnapshotRef.current) return;

      const requestId = autoSaveRequestRef.current + 1;
      autoSaveRequestRef.current = requestId;

      try {
        if (mountedRef.current) setIsAutoSaving(true);
        await orpcClient.practice.submitAttempt({
          problemId,
          architectureJson: parsed.data,
        });

        if (mountedRef.current && autoSaveRequestRef.current === requestId) {
          lastSavedSnapshotRef.current = currentSnapshot;
          setLastSaved({ problemId, at: new Date() });
        }
      } catch {
        if (mountedRef.current && autoSaveRequestRef.current === requestId) {
          toast.error("Autosave failed. Changes remain local.");
        }
      } finally {
        if (mountedRef.current && autoSaveRequestRef.current === requestId) {
          setIsAutoSaving(false);
        }
      }
    }, 1400);

    return () => {
      if (autoSaveTimerRef.current) {
        clearTimeout(autoSaveTimerRef.current);
        autoSaveTimerRef.current = null;
      }
    };
  }, [getEdges, getNodes, nodes, edges, problemId]);

  const onConnect = (params: Connection | Edge) => {
    if (getEdges().length >= ARCHITECTURE_LIMITS.maxEdges) {
      toast.error(
        `Maximum of ${ARCHITECTURE_LIMITS.maxEdges} connections reached.`,
      );
      return;
    }
    setEdges(
      (currentEdges) =>
        addEdge(
          {
            ...params,
            type: "dataFlowEdge",
            data: normalizeArchitectureEdgeData({ flowType: "SYNC" }),
          },
          currentEdges,
        ) as Edge<ArchitectureEdgeData>[],
    );
  };

  const onDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  };

  const onDrop = (event: React.DragEvent) => {
    event.preventDefault();

    const type = event.dataTransfer.getData("application/reactflow/type");
    if (!type) return;

    if (getNodes().length >= ARCHITECTURE_LIMITS.maxNodes) {
      toast.error(
        `Maximum of ${ARCHITECTURE_LIMITS.maxNodes} components reached.`,
      );
      return;
    }

    const position = screenToFlowPosition({
      x: event.clientX,
      y: event.clientY,
    });

    const newNode: Node<ArchitectureNodeData> = {
      id: `node_${Date.now()}`,
      type: "systemNode",
      position,
      data: buildArchitectureNodeData(type),
      selected: true,
    };

    setNodes((currentNodes) => [
      ...currentNodes.map((n) => (n.selected ? { ...n, selected: false } : n)),
      newNode,
    ]);
  };

  const saveCanvas = async () => {
    if (hydratedProblemIdRef.current !== problemId) return;

    if (autoSaveTimerRef.current) {
      clearTimeout(autoSaveTimerRef.current);
      autoSaveTimerRef.current = null;
    }
    const requestId = autoSaveRequestRef.current + 1;
    autoSaveRequestRef.current = requestId;

    try {
      setIsSaving(true);
      setIsAutoSaving(false);
      const parsed = architectureCanvasSchema.safeParse({
        nodes: getNodes(),
        edges: getEdges(),
      });
      if (!parsed.success) {
        toast.error("Fix invalid component metadata before saving.");
        return;
      }
      await orpcClient.practice.submitAttempt({
        problemId,
        architectureJson: parsed.data,
      });

      if (mountedRef.current && autoSaveRequestRef.current === requestId) {
        lastSavedSnapshotRef.current = JSON.stringify(parsed.data);
        setLastSaved({ problemId, at: new Date() });
        toast.success("Diagram saved.");
      }
    } catch {
      if (mountedRef.current) toast.error("Failed to save diagram.");
    } finally {
      if (mountedRef.current) setIsSaving(false);
    }
  };

  const updateNode = useCallback(
    (nodeId: string, updates: Partial<ArchitectureNodeData>) => {
      setNodes((currentNodes) =>
        currentNodes.map((node) =>
          node.id === nodeId
            ? {
                ...node,
                data: {
                  ...node.data,
                  ...updates,
                },
              }
            : node,
        ),
      );
    },
    [setNodes],
  );

  const updateEdge = useCallback(
    (edgeId: string, updates: Partial<ArchitectureEdgeData>) => {
      setEdges((currentEdges) =>
        currentEdges.map((edge) =>
          edge.id === edgeId
            ? {
                ...edge,
                data: {
                  flowType: "SYNC",
                  ...edge.data,
                  ...updates,
                },
              }
            : edge,
        ),
      );
    },
    [setEdges],
  );

  const handleEvaluate = () => {
    if (nodes.length === 0) {
      toast.error("Add at least one component before submitting for review.");
      return;
    }

    try {
      const payload = architectureCanvasSchema.parse({
        nodes: getNodes(),
        edges: getEdges(),
      });

      if (isStreamingEvaluation) {
        stopEvaluationStream();
      }
      clearEvaluationStream();
      setEvaluationResult(null);

      setShowResults(true);
      submitEvaluationStream({
        problemId,
        nodes: payload.nodes,
        edges: payload.edges,
      });
    } catch {
      toast.error("Fix invalid component metadata before submitting.");
    }
  };

  const complexity =
    COMPLEXITY_DOT[problem.complexity] ?? COMPLEXITY_DOT.MEDIUM;

  const saveLabel = isLoading
    ? "Loading"
    : isAutoSaving
      ? "Saving"
      : lastSavedAt
        ? `Saved ${lastSavedAt.toLocaleTimeString([], {
            hour: "numeric",
            minute: "2-digit",
          })}`
        : "Autosave on";

  const hasSelection = Boolean(selectedNode || selectedEdge);
  const dotColor = resolvedTheme === "dark" ? "#2d2d2d" : "#d3d3ce";
  const miniMapMask =
    resolvedTheme === "dark" ? "rgb(0 0 0 / 0.45)" : "rgb(20 20 20 / 0.06)";
  const miniMapNodeColor = resolvedTheme === "dark" ? "#3a3a3a" : "#d4d4d0";
  const miniMapNodeStrokeColor =
    resolvedTheme === "dark" ? "#525252" : "#b8b8b2";

  return (
    <div className="flex min-h-0 flex-1 w-full flex-col overflow-hidden bg-background">
      {/* Unified Studio Header — replaces duplicate DashboardHeader + Arena bar */}
      <header className="z-40 flex h-12 w-full shrink-0 items-center justify-between gap-3 border-b border-border/70 bg-background px-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-label="Toggle workspace sidebar"
            aria-expanded={isMobile ? openMobile : open}
            className="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
          >
            <RoundedSidebarGlyph />
          </button>

          <Link
            href={`/dashboard/practice/design/${problemId}`}
            aria-label="Back to prompt brief"
            title="Back to prompt brief"
            className="inline-flex size-7 shrink-0 items-center justify-center rounded-[7px] text-muted-foreground transition-colors hover:bg-black/[0.045] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:bg-white/[0.07]"
          >
            <ArrowLeft className="size-4" />
          </Link>

          <span
            aria-hidden="true"
            className="hidden h-4 w-px bg-border/70 sm:block"
          />

          <div className="flex min-w-0 items-center gap-2 ps-0.5">
            <h1 className="truncate text-[13.5px] font-semibold tracking-[-0.01em] text-foreground">
              {problem.title}
            </h1>
            <span className="hidden shrink-0 items-center gap-1.5 rounded-full bg-muted px-2 py-0.5 text-[11.5px] font-medium text-muted-foreground xl:inline-flex">
              <span
                className={cn("size-1.5 rounded-full", complexity.dot)}
                aria-hidden="true"
              />
              {complexity.label}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span className="hidden items-center gap-1.5 px-2 text-[12px] text-muted-foreground tabular-nums lg:inline-flex">
            <span
              className={cn(
                "size-1.5 rounded-full",
                isLoading || isAutoSaving
                  ? "animate-pulse bg-amber-500 motion-reduce:animate-none"
                  : "bg-emerald-500",
              )}
            />
            {saveLabel}
          </span>

          <button
            type="button"
            onClick={() => setPaletteOpen((prev) => !prev)}
            aria-pressed={paletteOpen}
            title={paletteOpen ? "Hide components" : "Show components"}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              paletteOpen
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <PanelLeft className="size-3.5" />
            <span className="hidden md:inline">Parts</span>
          </button>

          <button
            type="button"
            onClick={() => setBriefOpen((prev) => !prev)}
            aria-pressed={briefOpen}
            title="Toggle prompt requirements"
            className={cn(
              "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
              briefOpen
                ? "bg-muted text-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground",
            )}
          >
            <BookOpen className="size-3.5" />
            <span className="hidden md:inline">Prompt</span>
          </button>

          <span
            aria-hidden="true"
            className="mx-0.5 hidden h-4 w-px bg-border/70 sm:block"
          />

          <button
            type="button"
            aria-label="Clear board"
            title="Clear board"
            disabled={nodes.length === 0 && edges.length === 0}
            onClick={() => setClearDialogOpen(true)}
            className="inline-flex size-8 cursor-pointer items-center justify-center rounded-[8px] text-muted-foreground transition-colors hover:bg-muted/70 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-40 dark:hover:text-rose-400"
          >
            <Trash2 className="size-3.5" />
          </button>

          <button
            type="button"
            onClick={() => void saveCanvas()}
            disabled={isSaving}
            aria-label="Save diagram"
            className="btn-tactile-outline button-press-motion inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-2.5 text-[12.5px] font-medium disabled:cursor-not-allowed"
          >
            {isSaving ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <Save className="size-3.5 text-muted-foreground" />
            )}
            <span className="hidden sm:inline">Save</span>
          </button>

          {evaluationResult ? (
            <button
              type="button"
              onClick={() => setShowResults(true)}
              className="btn-tactile-outline button-press-motion hidden h-8 cursor-pointer items-center rounded-[8px] px-2.5 text-[12.5px] font-medium sm:inline-flex"
            >
              Review
            </button>
          ) : null}

          <button
            type="button"
            onClick={handleEvaluate}
            disabled={isStreamingEvaluation}
            className="btn-tactile-primary button-press-motion inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-medium disabled:cursor-not-allowed"
          >
            {isStreamingEvaluation ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : null}
            {isStreamingEvaluation ? "Reviewing..." : "Evaluate"}
          </button>

          <ModeToggle className="size-8 rounded-[8px] hover:bg-black/[0.045] dark:hover:bg-white/[0.07]" />
        </div>
      </header>

      {/* Main Studio Body */}
      <div className="relative flex min-h-0 flex-1 w-full overflow-hidden">
        {paletteOpen ? <NodeSidebar /> : null}

        <div className="relative min-w-0 flex-1 bg-[#f6f6f3] dark:bg-[#0d0d0d]">
          <LoadTestVisualizationProvider
            result={loadTest.result}
            running={loadTest.running}
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDrop={onDrop}
              onDragOver={onDragOver}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              defaultEdgeOptions={defaultEdgeOptions}
              connectionLineStyle={connectionLineStyle}
              fitView
              fitViewOptions={{ padding: 0.35, maxZoom: 1 }}
              proOptions={{ hideAttribution: true }}
              deleteKeyCode={["Backspace", "Delete"]}
              selectionOnDrag
              selectNodesOnDrag={false}
            >
              <Background
                variant={BackgroundVariant.Dots}
                gap={20}
                size={1.2}
                color={dotColor}
              />
              <Controls position="bottom-left" showInteractive={false} />

              {nodes.length >= 3 ? (
                <MiniMap
                  position="bottom-right"
                  nodeStrokeWidth={2}
                  nodeColor={miniMapNodeColor}
                  nodeStrokeColor={miniMapNodeStrokeColor}
                  zoomable
                  pannable
                  maskColor={miniMapMask}
                  className="hidden lg:block"
                />
              ) : null}

              {/* Empty canvas onboarding prompt */}
              {!isLoading && nodes.length === 0 ? (
                <Panel
                  position="top-center"
                  className="pointer-events-none mt-24"
                >
                  <div className="rounded-[12px] border border-border/80 bg-card/90 px-4 py-2.5 text-center shadow-[var(--surface-ring)]">
                    <p className="text-[13px] font-medium text-foreground">
                      Drag a component from the palette to start
                    </p>
                    <p className="mt-0.5 text-[12px] text-muted-foreground">
                      Connect node handles to map traffic, then run a load test
                      or evaluate.
                    </p>
                  </div>
                </Panel>
              ) : null}

              {/* Bottom-center floating Load Test Dock */}
              <Panel position="bottom-center" className="mb-3.5 z-20">
                <LoadTestPanel
                  selectedRps={loadTest.selectedRps}
                  selectedRpsIndex={loadTest.selectedRpsIndex}
                  selectedWorkload={loadTest.selectedWorkload}
                  running={loadTest.running}
                  hasResult={loadTest.result !== null}
                  isStale={loadTest.isStale}
                  hasNodes={nodes.length > 0}
                  summaryVisible={loadTest.summaryVisible}
                  onSelectRpsIndex={loadTest.selectRpsIndex}
                  onSelectWorkload={loadTest.setSelectedWorkload}
                  onRun={loadTest.run}
                  onStop={loadTest.stop}
                  onReset={loadTest.reset}
                  onToggleSummary={loadTest.toggleSummary}
                />
              </Panel>
            </ReactFlow>
          </LoadTestVisualizationProvider>

          {/* Contextual floating Inspector (appears ONLY when a node/edge is selected) */}
          {hasSelection && !briefOpen ? (
            <div className="pointer-events-auto absolute top-3 end-3 bottom-3 z-30 flex max-h-[calc(100%-1.5rem)] w-[276px] flex-col">
              <NodeInspector
                selectedNode={selectedNode}
                selectedEdge={selectedEdge}
                onUpdateNode={updateNode}
                onUpdateEdge={updateEdge}
                onDeleteNode={deleteNode}
                onDeleteEdge={deleteEdge}
                onClose={clearSelection}
              />
            </div>
          ) : null}

          {/* Floating Prompt Brief Drawer */}
          {briefOpen ? (
            <aside className="pointer-events-auto absolute top-3 end-3 bottom-3 z-30 flex max-h-[calc(100%-1.5rem)] w-[min(340px,calc(100%-1.5rem))] flex-col overflow-hidden rounded-[14px] border border-border/80 bg-card shadow-[var(--surface-ring)]">
              <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border/70 px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      complexity.dot,
                    )}
                  />
                  <h2 className="truncate text-[13px] font-semibold text-foreground">
                    Prompt brief
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close prompt brief"
                  onClick={() => setBriefOpen(false)}
                  className="inline-flex size-6.5 cursor-pointer items-center justify-center rounded-[6px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              <div className="cmdk-scroll min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain p-4 text-[13px]">
                <div className="min-w-0 space-y-1.5">
                  <h3 className="break-words [overflow-wrap:anywhere] text-[14px] font-semibold text-foreground">
                    {problem.title}
                  </h3>
                  <p className="break-words [overflow-wrap:anywhere] leading-relaxed text-muted-foreground">
                    {problem.description}
                  </p>
                </div>

                {problem.functionalReqs.length > 0 ? (
                  <div className="space-y-2 border-t border-border/60 pt-4">
                    <h4 className="text-[12px] font-semibold text-foreground">
                      Functional requirements
                    </h4>
                    <ul className="space-y-1.5">
                      {problem.functionalReqs.map((req, index) => (
                        <li
                          key={`fr-${req}`}
                          className="flex items-start gap-2 text-[12.5px] leading-relaxed text-foreground/90"
                        >
                          <span className="mt-0.5 w-4 shrink-0 text-[11px] font-medium text-muted-foreground tabular-nums">
                            {index + 1}.
                          </span>
                          <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                            {req}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}

                {problem.nonFunctionalReqs.length > 0 ? (
                  <div className="space-y-2 border-t border-border/60 pt-4">
                    <h4 className="text-[12px] font-semibold text-foreground">
                      Constraints
                    </h4>
                    <ul className="space-y-1.5">
                      {problem.nonFunctionalReqs.map((req) => (
                        <li
                          key={`nfr-${req}`}
                          className="flex items-start gap-2 text-[12.5px] leading-relaxed text-foreground/90"
                        >
                          <span className="mt-1.5 size-1 shrink-0 rounded-full bg-muted-foreground/60" />
                          <span className="min-w-0 break-words [overflow-wrap:anywhere]">
                            {req}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </aside>
          ) : null}
        </div>
      </div>

      <EvaluationResultsSheet
        open={showResults}
        onOpenChange={setShowResults}
        evaluation={
          (streamedObject as ArchitectureEvaluation) ?? evaluationResult
        }
        isLoading={isStreamingEvaluation && !streamedObject}
        isStreaming={isStreamingEvaluation}
      />

      <LoadTestSummary
        open={loadTest.summaryVisible}
        onOpenChange={loadTest.dismissSummary}
        result={loadTest.result}
        onSelectNode={handleSelectNodeFromSummary}
      />

      <AlertDialog open={clearDialogOpen} onOpenChange={setClearDialogOpen}>
        <AlertDialogContent className="rounded-[16px]">
          <AlertDialogHeader>
            <AlertDialogTitle>Clear architecture board?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes all components and connections from the canvas and
              autosaves the empty board.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                loadTest.reset();
                setNodes([]);
                setEdges([]);
                setClearDialogOpen(false);
              }}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Clear board
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default function ArenaCanvas({
  problemId,
  problem,
}: {
  problemId: string;
  problem: ArenaProblemSummary;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex min-h-0 flex-1 w-full items-center justify-center bg-[#f6f6f3] dark:bg-[#0d0d0d]">
        <Loader2 className="size-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <ReactFlowProvider>
      <ArenaInner problemId={problemId} problem={problem} />
    </ReactFlowProvider>
  );
}
