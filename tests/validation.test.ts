/**
 * Validation Tests
 * Tests for Zod schema validation
 */

import { AgentRunRequestSchema } from "../src/schemas/agentRun.schema";
import { AgentCallbackRequestSchema } from "../src/schemas/agentCallback.schema";
import { VisualizationDataSchema } from "../src/schemas/visualization.schema";

describe("Validation Schemas", () => {
  describe("AgentRunRequestSchema", () => {
    it("should validate valid payload", () => {
      const validPayload = {
        execution_id: "550e8400-e29b-41d4-a716-446655440000",
        agent_id: "crawl_agent",
        user_context: {
          user_id: "user_123",
          email: "test@example.com",
          budget_remaining: 1000,
        },
        input_params: {
          target_url: "https://example.com",
        },
      };

      const result = AgentRunRequestSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it("should reject invalid payload - missing required fields", () => {
      const invalidPayload = {
        agent_id: "crawl_agent",
        // Missing required fields
      };

      const result = AgentRunRequestSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
    });

    it("should reject invalid UUID format", () => {
      const invalidPayload = {
        execution_id: "invalid-uuid",
        agent_id: "crawl_agent",
        user_context: {
          user_id: "user_123",
          budget_remaining: 1000,
        },
        input_params: {},
      };

      const result = AgentRunRequestSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
    });

    it("should reject invalid email format", () => {
      const invalidPayload = {
        agent_id: "crawl_agent",
        user_context: {
          user_id: "user_123",
          email: "invalid-email",
          budget_remaining: 1000,
        },
        input_params: {},
      };

      const result = AgentRunRequestSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
    });

    it("should accept optional execution_id", () => {
      const validPayload = {
        agent_id: "crawl_agent",
        user_context: {
          user_id: "user_123",
          budget_remaining: 1000,
        },
        input_params: {},
      };

      const result = AgentRunRequestSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });
  });

  describe("AgentCallbackRequestSchema", () => {
    it("should validate valid callback payload", () => {
      const validPayload = {
        execution_id: "550e8400-e29b-41d4-a716-446655440000",
        agent_id: "crawl_agent",
        status: "completed",
        token_cost: 150,
      };

      const result = AgentCallbackRequestSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it("should reject invalid status", () => {
      const invalidPayload = {
        execution_id: "550e8400-e29b-41d4-a716-446655440000",
        agent_id: "crawl_agent",
        status: "invalid_status",
      };

      const result = AgentCallbackRequestSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
    });

    it("should reject missing execution_id", () => {
      const invalidPayload = {
        agent_id: "crawl_agent",
        status: "completed",
      };

      const result = AgentCallbackRequestSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
    });

    it("should reject negative token_cost", () => {
      const invalidPayload = {
        execution_id: "550e8400-e29b-41d4-a716-446655440000",
        agent_id: "crawl_agent",
        status: "completed",
        token_cost: -10,
      };

      const result = AgentCallbackRequestSchema.safeParse(invalidPayload);
      expect(result.success).toBe(false);
    });

    it("should accept optional token_cost", () => {
      const validPayload = {
        execution_id: "550e8400-e29b-41d4-a716-446655440000",
        agent_id: "crawl_agent",
        status: "completed",
      };

      const result = AgentCallbackRequestSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });
  });

  describe("VisualizationDataSchema", () => {
    it("should validate valid visualization data", () => {
      const validData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person" },
        ],
        edges: [
          { source_id: "n1", target_id: "n2", relationship_type: "MemberOf" },
        ],
      };

      const result = VisualizationDataSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should reject missing required node fields", () => {
      const invalidData = {
        nodes: [
          { id: "n1", label: "Node 1" }, // Missing type
        ],
        edges: [],
      };

      const result = VisualizationDataSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should reject missing required edge fields", () => {
      const invalidData = {
        nodes: [],
        edges: [
          { source_id: "n1", target_id: "n2" }, // Missing relationship_type
        ],
      };

      const result = VisualizationDataSchema.safeParse(invalidData);
      expect(result.success).toBe(false);
    });

    it("should accept optional metadata", () => {
      const validData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person", metadata: { age: 30 } },
        ],
        edges: [
          { source_id: "n1", target_id: "n2", relationship_type: "MemberOf", metadata: { since: "2020" } },
        ],
      };

      const result = VisualizationDataSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });

    it("should accept empty arrays", () => {
      const validData = {
        nodes: [],
        edges: [],
      };

      const result = VisualizationDataSchema.safeParse(validData);
      expect(result.success).toBe(true);
    });
  });
});

