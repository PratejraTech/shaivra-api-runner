import { AppDataSource } from "../config/index";
import { ENV } from "../config/env";
import { Agent } from "../models/Agent.model";
import { AgentExecution, ExecutionStatus } from "../models/AgentExecution.model";
import { AgentRunRequest } from "../schemas/agentRun.schema";
import httpClient from "../utils/httpClient.util";
import generateUUID from "../utils/uuid.util";
import logger from "../utils/logger.util";
import userBudgetService from "./userBudget.service";
import { AppError } from "../middlewares/error.middleware";
import { agentExecutionStatusTotal } from "../utils/metrics.util";

/**
 * Agent Run Service
 * Handles agent execution requests: create execution, validate budget, call n8n
 */
class AgentRunService {
  private agentRepository = AppDataSource.getRepository(Agent);
  private executionRepository = AppDataSource.getRepository(AgentExecution);

  /**
   * Handle agent run request
   * Creates execution record, validates budget, and calls n8n webhook
   */
  async handleRunRequest(payload: AgentRunRequest): Promise<{ executionId: string }> {
    try {
      // Always generate UUID for database (Base44 execution_id may not be UUID format)
      // Base44's execution_id can be stored in input_params or tracked separately if needed
      const executionId = generateUUID();

      // Fetch agent metadata
      const agent = await this.agentRepository.findOne({
        where: { agent_id: payload.agent_id },
      });

      if (!agent) {
        throw new AppError(`Agent with ID ${payload.agent_id} not found`, 404);
      }

      // Validate user budget (check if user has sufficient budget)
      // Note: We don't deduct here, only validate. Deduction happens on completion.
      const budget = await userBudgetService.getBudget(payload.user_context.user_id);
      if (budget.remaining < 0) {
        throw new AppError("Insufficient budget", 400);
      }

      // Create AgentExecution record with status "queued"
      const execution = this.executionRepository.create({
        execution_id: executionId,
        agent_id: payload.agent_id,
        user_id: payload.user_context.user_id,
        input_params: payload.input_params,
        status: ExecutionStatus.QUEUED,
        callback_url: payload.callback_url,
        user_budget_remaining: budget.remaining,
      });

      await this.executionRepository.save(execution);
      logger.info(`Created execution ${executionId} for agent ${payload.agent_id}`);

      // Prepare n8n webhook payload
      const n8nPayload = {
        execution_id: executionId,
        agent_id: payload.agent_id,
        find_id: payload.find_id,
        user_context: payload.user_context,
        input_params: payload.input_params,
        callback_url: payload.callback_url,
        // Include webhook_secret as x-agent-secret in payload for n8n workflow authentication
        'x-agent-secret': agent.webhook_secret,
      };

      // POST to n8n webhook with conditional headers
      // Use N8N_WEBHOOK_SECRET if configured (global), otherwise use agent webhook_secret
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };

      if (ENV.N8N_WEBHOOK_SECRET) {
        headers["x-api-key"] = ENV.N8N_WEBHOOK_SECRET;
      } else {
        headers["x-api-key"] = agent.webhook_secret;
      }

      try {
        await httpClient.post(agent.n8n_webhook_url, n8nPayload, { headers });

        logger.info(`Sent execution ${executionId} to n8n webhook: ${agent.n8n_webhook_url}`);

        // Update status to "running" after successful n8n call
        execution.status = ExecutionStatus.RUNNING;
        execution.started_at = new Date();
        await this.executionRepository.save(execution);

        // Record metrics
        agentExecutionStatusTotal.inc({
          agent_id: payload.agent_id,
          status: "queued",
        });
      } catch (error) {
        logger.error(`Failed to call n8n webhook for execution ${executionId}:`, error);
        // Update status to "failed" if n8n call fails
        execution.status = ExecutionStatus.FAILED;
        execution.error_message = `Failed to call n8n webhook: ${error instanceof Error ? error.message : "Unknown error"}`;
        execution.completed_at = new Date();
        await this.executionRepository.save(execution);
        throw new AppError("Failed to trigger agent workflow", 500);
      }

      return { executionId };
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error("Error handling agent run request:", error);
      throw new AppError("Failed to process agent run request", 500);
    }
  }

  /**
   * Detect if agent is orchestrator mode
   */
  async isOrchestratorMode(agentId: string): Promise<boolean> {
    const agent = await this.agentRepository.findOne({
      where: { agent_id: agentId },
    });
    return agent?.mode === "integrated";
  }
}

export default new AgentRunService();
