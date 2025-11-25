import { Request, Response, NextFunction } from "express";
import { ENV } from "../config/env";
import logger from "../utils/logger.util";
import { AppDataSource } from "../config/index";
import { Agent } from "../models/Agent.model";

/**
 * Authentication middleware
 * Validates x-api-key header against WEBHOOK_SECRET or per-agent webhook_secret
 * For agent-callback endpoints: validates against per-agent webhook_secret
 * For other endpoints: validates against global WEBHOOK_SECRET
 */
export async function authMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const apiKey = req.headers["x-api-key"] as string;

    if (!apiKey) {
      res.status(401).json({
        error: "Unauthorized",
        message: "Missing x-api-key header",
      });
      return;
    }

    // For agent-callback endpoints, validate against per-agent webhook_secret
    if (req.path.includes('/agent-callback') && req.body?.agent_id) {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent = await agentRepository.findOne({
        where: { agent_id: req.body.agent_id },
      });

      if (!agent) {
        res.status(404).json({
          error: "Not Found",
          message: `Agent with ID ${req.body.agent_id} not found`,
        });
        return;
      }

      // Validate against per-agent webhook_secret
      if (apiKey !== agent.webhook_secret) {
        logger.warn(`Invalid per-agent API key for ${req.body.agent_id} from IP: ${req.ip}`);
        res.status(401).json({
          error: "Unauthorized",
          message: "Invalid x-api-key for this agent",
        });
        return;
      }

      // Store agent in request for later use
      (req as any).agent = agent;
    } else {
      // For other endpoints, validate against global WEBHOOK_SECRET
      if (apiKey !== ENV.WEBHOOK_SECRET) {
        logger.warn(`Invalid global API key attempt from IP: ${req.ip}`);
        res.status(401).json({
          error: "Unauthorized",
          message: "Invalid x-api-key",
        });
        return;
      }
    }

    next();
  } catch (error) {
    logger.error("Auth middleware error:", error);
    res.status(500).json({
      error: "Internal Server Error",
      message: "Authentication failed",
    });
  }
}
