import VisualizationService from "../../src/services/visualization.service";
import { VisualizationData } from "../../src/schemas/visualization.schema";

describe("VisualizationService", () => {
  describe("mergeVisualizationData", () => {
    it("should merge multiple visualization sets", () => {
      const data1: VisualizationData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person" },
          { id: "n2", label: "Node 2", type: "Organization" },
        ],
        edges: [
          { source_id: "n1", target_id: "n2", relationship_type: "MemberOf" },
        ],
      };

      const data2: VisualizationData = {
        nodes: [
          { id: "n3", label: "Node 3", type: "Location" },
        ],
        edges: [
          { source_id: "n2", target_id: "n3", relationship_type: "LocatedIn" },
        ],
      };

      const merged = VisualizationService.mergeVisualizationData(data1, data2);
      expect(merged.nodes).toHaveLength(3);
      expect(merged.edges).toHaveLength(2);
    });

    it("should de-duplicate nodes by ID", () => {
      const data1: VisualizationData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person" },
        ],
        edges: [],
      };

      const data2: VisualizationData = {
        nodes: [
          { id: "n1", label: "Node 1 Updated", type: "Person" }, // Duplicate ID
        ],
        edges: [],
      };

      const merged = VisualizationService.mergeVisualizationData(data1, data2);
      expect(merged.nodes).toHaveLength(1);
      expect(merged.nodes[0].label).toBe("Node 1 Updated"); // Last one wins
    });

    it("should de-duplicate edges", () => {
      const data1: VisualizationData = {
        nodes: [],
        edges: [
          { source_id: "n1", target_id: "n2", relationship_type: "MemberOf" },
        ],
      };

      const data2: VisualizationData = {
        nodes: [],
        edges: [
          { source_id: "n1", target_id: "n2", relationship_type: "MemberOf" }, // Duplicate edge
        ],
      };

      const merged = VisualizationService.mergeVisualizationData(data1, data2);
      expect(merged.edges).toHaveLength(1);
    });

    it("should merge metadata when duplicates found", () => {
      const data1: VisualizationData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person", metadata: { age: 30 } },
        ],
        edges: [],
      };

      const data2: VisualizationData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person", metadata: { city: "NYC" } },
        ],
        edges: [],
      };

      const merged = VisualizationService.mergeVisualizationData(data1, data2);
      expect(merged.nodes).toHaveLength(1);
      // Metadata should be merged
      expect(merged.nodes[0].metadata).toHaveProperty("age");
      expect(merged.nodes[0].metadata).toHaveProperty("city");
    });

    it("should handle empty arrays", () => {
      const data1: VisualizationData = { nodes: [], edges: [] };
      const data2: VisualizationData = { nodes: [], edges: [] };

      const merged = VisualizationService.mergeVisualizationData(data1, data2);
      expect(merged.nodes).toHaveLength(0);
      expect(merged.edges).toHaveLength(0);
    });

    it("should handle single data set", () => {
      const data: VisualizationData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person" },
        ],
        edges: [],
      };

      const merged = VisualizationService.mergeVisualizationData(data);
      expect(merged.nodes).toHaveLength(1);
      expect(merged.edges).toHaveLength(0);
    });
  });
});

