import { z } from "zod";

export const ARCHITECTURE_LIMITS = {
  maxNodes: 200,
  maxEdges: 500,
  nodeId: 100,
  nodeType: 80,
  nodeLabel: 120,
  nodeDetails: 300,
  nodeDescription: 1000,
  nodeCategory: 80,
  nodeTechnology: 120,
  nodeCapacity: 120,
  nodeNotes: 2000,
  edgeId: 160,
  edgeLabel: 80,
  edgeProtocol: 80,
  edgeNotes: 2000,
  minInstances: 1,
  maxInstances: 999,
} as const;

const optionalTrimmedString = (max: number) =>
  z.string().trim().max(max).optional();

export const DEPLOYMENT_TIER_OPTIONS = [
  "EDGE",
  "REGIONAL",
  "MULTI_REGION",
  "INTERNAL",
] as const;

export const NODE_CRITICALITY_OPTIONS = ["LOW", "MEDIUM", "HIGH"] as const;

export const EDGE_FLOW_OPTIONS = [
  "SYNC",
  "ASYNC",
  "REPLICATION",
  "BATCH",
] as const;

export const deploymentTierSchema = z.enum(DEPLOYMENT_TIER_OPTIONS);
export const nodeCriticalitySchema = z.enum(NODE_CRITICALITY_OPTIONS);
export const edgeFlowSchema = z.enum(EDGE_FLOW_OPTIONS);

export const architectureNodeDataSchema = z.object({
  label: z.string().trim().min(1).max(ARCHITECTURE_LIMITS.nodeLabel),
  type: z.string().trim().min(1).max(ARCHITECTURE_LIMITS.nodeType),
  details: optionalTrimmedString(ARCHITECTURE_LIMITS.nodeDetails),
  description: optionalTrimmedString(ARCHITECTURE_LIMITS.nodeDescription),
  category: optionalTrimmedString(ARCHITECTURE_LIMITS.nodeCategory),
  technology: optionalTrimmedString(ARCHITECTURE_LIMITS.nodeTechnology),
  deploymentTier: deploymentTierSchema.default("REGIONAL"),
  instances: z
    .number()
    .int()
    .min(ARCHITECTURE_LIMITS.minInstances)
    .max(ARCHITECTURE_LIMITS.maxInstances)
    .default(1),
  capacity: optionalTrimmedString(ARCHITECTURE_LIMITS.nodeCapacity),
  notes: optionalTrimmedString(ARCHITECTURE_LIMITS.nodeNotes),
  criticality: nodeCriticalitySchema.default("MEDIUM"),
});

export const architectureEdgeDataSchema = z.object({
  label: optionalTrimmedString(ARCHITECTURE_LIMITS.edgeLabel),
  protocol: optionalTrimmedString(ARCHITECTURE_LIMITS.edgeProtocol),
  flowType: edgeFlowSchema.default("SYNC"),
  notes: optionalTrimmedString(ARCHITECTURE_LIMITS.edgeNotes),
});

export const architectureCanvasNodeSchema = z
  .object({
    id: z.string().min(1).max(ARCHITECTURE_LIMITS.nodeId),
    type: z.string().min(1).max(ARCHITECTURE_LIMITS.nodeType),
    position: z.object({
      x: z.number().finite(),
      y: z.number().finite(),
    }),
    data: architectureNodeDataSchema,
  })
  .passthrough();

export const architectureCanvasEdgeSchema = z
  .object({
    id: z.string().min(1).max(ARCHITECTURE_LIMITS.edgeId),
    source: z.string().min(1).max(ARCHITECTURE_LIMITS.nodeId),
    target: z.string().min(1).max(ARCHITECTURE_LIMITS.nodeId),
    type: z.string().max(ARCHITECTURE_LIMITS.nodeType).optional(),
    data: architectureEdgeDataSchema.optional(),
  })
  .passthrough();

export const architectureCanvasSchema = z.object({
  nodes: z
    .array(architectureCanvasNodeSchema)
    .max(ARCHITECTURE_LIMITS.maxNodes),
  edges: z
    .array(architectureCanvasEdgeSchema)
    .max(ARCHITECTURE_LIMITS.maxEdges),
});

export type ArchitectureNodeData = z.infer<typeof architectureNodeDataSchema>;
export type ArchitectureEdgeData = z.infer<typeof architectureEdgeDataSchema>;
export type ArchitectureCanvas = z.infer<typeof architectureCanvasSchema>;

export function normalizeArchitectureNodeData(
  data: Partial<ArchitectureNodeData>,
): ArchitectureNodeData {
  return architectureNodeDataSchema.parse(data);
}

export function normalizeArchitectureEdgeData(
  data?: Partial<ArchitectureEdgeData>,
): ArchitectureEdgeData {
  return architectureEdgeDataSchema.parse(data ?? {});
}
