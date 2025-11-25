import {
  VisualizationData,
  VisualizationNode,
  VisualizationEdge,
} from "../schemas/visualization.schema";
import logger from "../utils/logger.util";

/**
 * Visualization Service
 * Handles visualization data operations, including merging for orchestrator workflows
 */
class VisualizationService {
  /**
   * Merge multiple visualization data sets
   * Unions nodes and edges, de-duplicates by ID
   * Used for orchestrator workflows that combine multiple agent outputs
   */
  mergeVisualizationData(
    ...visualizationSets: (VisualizationData | null | undefined)[]
  ): VisualizationData {
    const mergedNodes: Map<string, VisualizationNode> = new Map();
    const mergedEdges: Map<string, VisualizationEdge> = new Map();

    // Process each visualization set
    for (const vizData of visualizationSets) {
      if (!vizData) continue;

      // Merge nodes (de-duplicate by ID)
      if (vizData.nodes) {
        for (const node of vizData.nodes) {
          if (!mergedNodes.has(node.id)) {
            mergedNodes.set(node.id, node);
          } else {
            // Merge metadata if node already exists
            const existingNode = mergedNodes.get(node.id)!;
            existingNode.metadata = {
              ...existingNode.metadata,
              ...node.metadata,
            };
          }
        }
      }

      // Merge edges (de-duplicate by source_id + target_id + relationship_type)
      if (vizData.edges) {
        for (const edge of vizData.edges) {
          const edgeKey = `${edge.source_id}-${edge.target_id}-${edge.relationship_type}`;
          if (!mergedEdges.has(edgeKey)) {
            mergedEdges.set(edgeKey, edge);
          } else {
            // Merge metadata if edge already exists
            const existingEdge = mergedEdges.get(edgeKey)!;
            existingEdge.metadata = {
              ...existingEdge.metadata,
              ...edge.metadata,
            };
          }
        }
      }
    }

    const result: VisualizationData = {
      nodes: Array.from(mergedNodes.values()),
      edges: Array.from(mergedEdges.values()),
    };

    logger.debug(
      `Merged ${visualizationSets.length} visualization sets: ${result.nodes.length} nodes, ${result.edges.length} edges`
    );

    return result;
  }

  /**
   * Validate visualization data structure
   */
  validateVisualizationData(data: any): boolean {
    if (!data || typeof data !== "object") return false;
    if (!Array.isArray(data.nodes) || !Array.isArray(data.edges)) return false;

    // Validate nodes
    for (const node of data.nodes) {
      if (!node.id || !node.label || !node.type) return false;
    }

    // Validate edges
    for (const edge of data.edges) {
      if (!edge.source_id || !edge.target_id || !edge.relationship_type) return false;
    }

    return true;
  }
}

export default new VisualizationService();

