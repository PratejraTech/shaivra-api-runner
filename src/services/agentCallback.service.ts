import { AppDataSource } from "../config/index";
import { AgentExecution, ExecutionStatus } from "../models/AgentExecution.model";
import { AgentCallbackRequest } from "../schemas/agentCallback.schema";
import userBudgetService from "./userBudget.service";
import logger from "../utils/logger.util";
import { AppError } from "../middlewares/error.middleware";
import { agentExecutionStatusTotal, agentExecutionLatency } from "../utils/metrics.util";

/**
 * Agent Callback Service
 * Handles callbacks from n8n: idempotent processing, update execution, update budget
 */
class AgentCallbackService {
  private executionRepository = AppDataSource.getRepository(AgentExecution);

  /**
   * Process callback from n8n
   * Validates execution_id, handles idempotency, updates execution and budget
   */
  async processCallback(payload: AgentCallbackRequest): Promise<void> {
    const startTime = Date.now();
    try {
      // Validate execution_id exists
      const execution = await this.executionRepository.findOne({
        where: { execution_id: payload.execution_id },
      });

      if (!execution) {
        throw new AppError(`Execution with ID ${payload.execution_id} not found`, 404);
      }

      // Handle idempotency: skip if already completed
      if (execution.status === ExecutionStatus.COMPLETED) {
        logger.warn(
          `Callback received for already completed execution: ${payload.execution_id}`
        );
        // Record metrics even for idempotent calls
        const duration = (Date.now() - startTime) / 1000;
        agentExecutionLatency.observe(
          { agent_id: payload.agent_id, status: "completed" },
          duration
        );
        agentExecutionStatusTotal.inc({
          agent_id: payload.agent_id,
          status: "completed",
        });
        return; // Idempotent: return success without processing
      }

      // Validate status transition
      this.validateStatusTransition(execution.status, payload.status);

      // Update execution record
      execution.status = payload.status as ExecutionStatus;
      execution.token_cost = payload.token_cost || null;
      execution.output_data = payload.output_data || null;
      execution.visualization_data = payload.visualization_data || null;
      execution.error_message = payload.error_message || null;

      if (payload.status === ExecutionStatus.COMPLETED || payload.status === ExecutionStatus.FAILED) {
        execution.completed_at = new Date();
      }

      await this.executionRepository.save(execution);
      logger.info(`Updated execution ${payload.execution_id} with status: ${payload.status}`);

      // Update UserBudget if execution completed successfully
      if (
        payload.status === ExecutionStatus.COMPLETED &&
        payload.token_cost &&
        payload.token_cost > 0
      ) {
        try {
          await userBudgetService.deductTokens(execution.user_id, payload.token_cost);
          logger.info(
            `Deducted ${payload.token_cost} tokens from user ${execution.user_id}`
          );
        } catch (error) {
          // Log error but don't fail the callback
          logger.error(
            `Failed to deduct tokens for user ${execution.user_id}:`,
            error
          );
        }
      }

      // Record metrics
      const duration = (Date.now() - startTime) / 1000;
      agentExecutionLatency.observe(
        { agent_id: payload.agent_id, status: payload.status },
        duration
      );
      agentExecutionStatusTotal.inc({
        agent_id: payload.agent_id,
        status: payload.status,
      });
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error("Error processing callback:", error);
      throw new AppError("Failed to process callback", 500);
    }
  }

  /**
   * Validate status transition
   * Enforces valid state machine transitions: queued → running → completed/failed
   */
  private validateStatusTransition(
    currentStatus: ExecutionStatus,
    newStatus: ExecutionStatus
  ): void {
    const validTransitions: Record<ExecutionStatus, ExecutionStatus[]> = {
      [ExecutionStatus.QUEUED]: [ExecutionStatus.RUNNING, ExecutionStatus.FAILED],
      [ExecutionStatus.RUNNING]: [ExecutionStatus.COMPLETED, ExecutionStatus.FAILED],
      [ExecutionStatus.COMPLETED]: [], // No transitions from completed
      [ExecutionStatus.FAILED]: [], // No transitions from failed
    };

    const allowedStatuses = validTransitions[currentStatus];
    if (!allowedStatuses.includes(newStatus)) {
      throw new AppError(
        `Invalid status transition: ${currentStatus} → ${newStatus}`,
        400
      );
    }
  }
}

export default new AgentCallbackService();
