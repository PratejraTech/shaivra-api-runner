import { z } from "zod";

/**
 * User Context Schema
 * User information included in agent run requests
 */
const UserContextSchema = z.object({
  user_id: z.string().min(1, "User ID is required"),
  email: z.string().email("Invalid email format"),
  budget_remaining: z.number().int().nonnegative("Budget must be non-negative"),
});

/**
 * Agent Run Request Schema
 * Schema for incoming webhook payload (Frontend → AgentRunner → n8n)
 */
export const AgentRunRequestSchema = z.object({
  execution_id: z.string().min(1, "Execution ID is required").optional(),
  agent_id: z.string().min(1, "Agent ID is required"),
  agent_name: z.string().min(1, "Agent name is required").optional(),
  find_id: z.string().min(1, "Find ID is required").optional(),
  timestamp: z.string().datetime("Invalid timestamp format").optional(),
  user_context: UserContextSchema,
  input_params: z.record(z.any(), "Input params must be an object"),
  callback_url: z.string().url("Invalid callback URL format").optional(),
  auth_token: z.string().optional(),
});

export type AgentRunRequest = z.infer<typeof AgentRunRequestSchema>;
export type UserContext = z.infer<typeof UserContextSchema>;

