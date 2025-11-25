import { Request, Response, NextFunction } from "express";
import agentRunService from "../services/agentRun.service";
import logger from "../utils/logger.util";
import { AppError } from "../middlewares/error.middleware";

/**
 * Agent Run Controller
 * Handles POST /api/agent-run endpoint
 * Returns 202 Accepted immediately (async processing)
 */
export async function triggerAgentRun(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await agentRunService.handleRunRequest(req.body);

    // Return 202 Accepted immediately (async processing)
    res.status(202).json({
      execution_id: result.executionId,
      status: "queued",
    });
  } catch (error) {
    next(error);
  }
}

