import { z } from "zod";

/**
 * Visualization Node Schema
 * Represents a node in the visualization graph
 */
export const VisualizationNodeSchema = z.object({
  id: z.string().min(1, "Node ID is required"),
  label: z.string().min(1, "Node label is required"),
  type: z.string().min(1, "Node type is required"),
  metadata: z.record(z.any()).optional(),
});

/**
 * Visualization Edge Schema
 * Represents an edge/relationship in the visualization graph
 */
export const VisualizationEdgeSchema = z.object({
  source_id: z.string().min(1, "Source ID is required"),
  target_id: z.string().min(1, "Target ID is required"),
  relationship_type: z.string().min(1, "Relationship type is required"),
  metadata: z.record(z.any()).optional(),
});

/**
 * Visualization Data Schema
 * Complete visualization data structure with nodes and edges
 */
export const VisualizationDataSchema = z.object({
  nodes: z.array(VisualizationNodeSchema).default([]),
  edges: z.array(VisualizationEdgeSchema).default([]),
});

export type VisualizationNode = z.infer<typeof VisualizationNodeSchema>;
export type VisualizationEdge = z.infer<typeof VisualizationEdgeSchema>;
export type VisualizationData = z.infer<typeof VisualizationDataSchema>;

