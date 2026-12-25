"use client";

import type { Edge, Node } from "@xyflow/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  ArchitectureEdgeData,
  ArchitectureNodeData,
} from "@/lib/architecture-types";
import { simulateLoadTest } from "@/lib/load-test/evaluator";
import {
  LOAD_TEST_RPS_LEVELS,
  type LoadTestRps,
  type SimulationResult,
  type WorkloadProfile,
} from "@/lib/load-test/types";

const SUMMARY_REVEAL_MS = 1_800;

/**
 * Fast allocation-free topology serializer.
 * Avoids JSON.stringify and intermediate array allocations during 60 FPS canvas dragging.
 */
function topologySignature(
  nodes: Node<ArchitectureNodeData>[],
  edges: Edge<ArchitectureEdgeData>[],
): string {
  let str = "";
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    str += `${n.id}:${n.data.type}:${n.data.instances ?? 1}:${n.data.category ?? ""}|`;
  }
  str += "#";
  for (let i = 0; i < edges.length; i++) {
    const e = edges[i];
    str += `${e.id}:${e.source}:${e.target}:${e.data?.flowType ?? ""}|`;
  }
  return str;
}

export function useLoadTest(
  nodes: Node<ArchitectureNodeData>[],
  edges: Edge<ArchitectureEdgeData>[],
) {
  const [selectedRps, setSelectedRps] = useState<LoadTestRps>(100_000);
  const [selectedWorkload, setSelectedWorkload] =
    useState<WorkloadProfile>("MIXED");
  const [testRun, setTestRun] = useState<{
    result: SimulationResult;
    signature: string;
    workload: WorkloadProfile;
  } | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const runIdRef = useRef(0);
  const signature = useMemo(
    () => topologySignature(nodes, edges),
    [nodes, edges],
  );
  const latestSignatureRef = useRef(signature);
  const activeRun =
    testRun !== null && testRun.signature === signature ? testRun : null;
  const result = activeRun?.result ?? null;
  const running = isRunning && activeRun !== null;
  const summaryVisible = isSummaryOpen && activeRun !== null;

  const clearTimer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
  }, []);

  const stop = useCallback(() => {
    runIdRef.current += 1;
    clearTimer();
    setIsRunning(false);
  }, [clearTimer]);

  const reset = useCallback(() => {
    runIdRef.current += 1;
    clearTimer();
    setIsRunning(false);
    setIsSummaryOpen(false);
    setTestRun(null);
  }, [clearTimer]);

  const run = useCallback(() => {
    clearTimer();
    const runId = runIdRef.current + 1;
    runIdRef.current = runId;
    const nextResult = simulateLoadTest(nodes, edges, selectedRps, {
      workload: selectedWorkload,
    });
    setTestRun({
      result: nextResult,
      signature,
      workload: selectedWorkload,
    });
    setIsSummaryOpen(false);
    setIsRunning(true);
    timerRef.current = setTimeout(() => {
      if (runIdRef.current !== runId) return;
      setIsRunning(false);
      timerRef.current = null;
      if (latestSignatureRef.current === signature) {
        setIsSummaryOpen(true);
      }
    }, SUMMARY_REVEAL_MS);
  }, [clearTimer, edges, nodes, selectedRps, selectedWorkload, signature]);

  useEffect(() => {
    latestSignatureRef.current = signature;
  }, [signature]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const selectRpsIndex = useCallback((index: number) => {
    const rps = LOAD_TEST_RPS_LEVELS[index];
    if (rps) setSelectedRps(rps);
  }, []);

  const dismissSummary = useCallback(() => {
    setIsSummaryOpen(false);
  }, []);

  const toggleSummary = useCallback(() => {
    setIsSummaryOpen((prev) => !prev);
  }, []);

  const isStale =
    activeRun !== null &&
    (activeRun.result.rps !== selectedRps ||
      activeRun.workload !== selectedWorkload);

  return {
    selectedRps,
    selectedRpsIndex: LOAD_TEST_RPS_LEVELS.indexOf(selectedRps),
    selectRpsIndex,
    selectedWorkload,
    setSelectedWorkload,
    result,
    isStale,
    running,
    summaryVisible,
    dismissSummary,
    toggleSummary,
    run,
    stop,
    reset,
  };
}
