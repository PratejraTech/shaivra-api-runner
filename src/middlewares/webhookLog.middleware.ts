import { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../config/index";
import { WebhookLog } from "../models/WebhookLog.model";
import logger from "../utils/logger.util";

/**
 * Webhook logging middleware
 * Captures webhook requests and logs them to WebhookLog table
 * Logs IP address, user-agent, headers, and payload
 */
export async function webhookLogMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  // Capture original response methods
  const originalSend = res.send.bind(res);
  const originalJson = res.json.bind(res);

  // Extract request information
  const ipAddress =
    (req.headers["x-forwarded-for"] as string)?.split(",")[0] ||
    req.socket.remoteAddress ||
    req.ip ||
    "unknown";

  const userAgent = req.headers["user-agent"] || "unknown";

  // Capture headers (excluding sensitive data)
  const headers: Record<string, any> = {};
  Object.keys(req.headers).forEach((key) => {
    // Redact sensitive headers
    if (key.toLowerCase() === "authorization" || key.toLowerCase() === "x-api-key") {
      headers[key] = "[REDACTED]";
    } else {
      headers[key] = req.headers[key];
    }
  });

  // Capture payload
  const payload = req.body || {};

  // Extract execution_id and agent_id from payload if available
  const executionId = payload.execution_id;
  const agentId = payload.agent_id;

  // Continue with request processing
  next();

  // Log after response is sent (async, non-blocking)
  setImmediate(async () => {
    try {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);

      const webhookLog = webhookLogRepository.create({
        execution_id: executionId,
        agent_id: agentId,
        ip_address: ipAddress,
        user_agent: userAgent,
        headers: headers,
        payload: payload,
      });

      await webhookLogRepository.save(webhookLog);
      logger.debug(`Webhook logged: ${req.method} ${req.path} from ${ipAddress}`);
    } catch (error) {
      // Don't fail the request if logging fails
      logger.error("Failed to log webhook:", error);
    }
  });
}

