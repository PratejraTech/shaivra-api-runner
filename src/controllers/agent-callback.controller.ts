import { Request, Response, NextFunction } from "express";
import agentCallbackService from "../services/agentCallback.service";
import logger from "../utils/logger.util";

/**
 * Agent Callback Controller
 * Handles POST /api/agent-callback endpoint
 * Returns 200 OK
 * Handles idempotent callbacks
 */
export async function handleCallback(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await agentCallbackService.processCallback(req.body);

    res.status(200).json({
      status: "received",
    });
  } catch (error) {
    next(error);
  }
}

