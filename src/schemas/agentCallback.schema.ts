import { z } from "zod";
import { VisualizationDataSchema } from "./visualization.schema";

/**
 * Execution Status Schema
 * Matches ExecutionStatus enum
 */
const ExecutionStatusSchema = z.enum(["queued", "running", "completed", "failed"]);

/**
 * Agent Callback Request Schema
 * Schema for callback payload (n8n → AgentRunner)
 */
export const AgentCallbackRequestSchema = z.object({
  execution_id: z.string().uuid("Invalid execution ID format"),
  agent_id: z.string().min(1, "Agent ID is required"),
  status: ExecutionStatusSchema,
  token_cost: z.number().int().nonnegative("Token cost must be non-negative").optional(),
  output_data: z.record(z.any()).optional(),
  visualization_data: VisualizationDataSchema.optional(),
  error_message: z.string().optional(),
});

export type AgentCallbackRequest = z.infer<typeof AgentCallbackRequestSchema>;

