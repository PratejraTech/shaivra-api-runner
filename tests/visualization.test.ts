/**
 * Visualization Service Tests
 * Tests for visualization data merging
 */

import visualizationService from "../src/services/visualization.service";
import { VisualizationData } from "../src/schemas/visualization.schema";

describe("VisualizationService", () => {
  describe("mergeVisualizationData", () => {
    it("should merge multiple visualization sets", () => {
      const set1: VisualizationData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person" },
        ],
        edges: [],
      };

      const set2: VisualizationData = {
        nodes: [
          { id: "n2", label: "Node 2", type: "Organization" },
        ],
        edges: [
          { source_id: "n1", target_id: "n2", relationship_type: "MemberOf" },
        ],
      };

      const merged = visualizationService.mergeVisualizationData(set1, set2);

      expect(merged.nodes).toHaveLength(2);
      expect(merged.edges).toHaveLength(1);
    });

    it("should de-duplicate nodes by ID", () => {
      const set1: VisualizationData = {
        nodes: [{ id: "n1", label: "Node 1", type: "Person" }],
        edges: [],
      };

      const set2: VisualizationData = {
        nodes: [{ id: "n1", label: "Node 1 Updated", type: "Person" }],
        edges: [],
      };

      const merged = visualizationService.mergeVisualizationData(set1, set2);

      expect(merged.nodes).toHaveLength(1);
      expect(merged.nodes[0].label).toBe("Node 1"); // First occurrence wins
    });

    it("should de-duplicate edges", () => {
      const edge = {
        source_id: "n1",
        target_id: "n2",
        relationship_type: "MemberOf",
      };

      const set1: VisualizationData = {
        nodes: [],
        edges: [edge],
      };

      const set2: VisualizationData = {
        nodes: [],
        edges: [edge],
      };

      const merged = visualizationService.mergeVisualizationData(set1, set2);

      expect(merged.edges).toHaveLength(1);
    });
  });
});

