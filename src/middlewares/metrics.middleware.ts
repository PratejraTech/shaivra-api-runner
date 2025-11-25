import { Request, Response, NextFunction } from "express";
import { agentExecutionLatency, agentExecutionStatusTotal } from "../utils/metrics.util";

/**
 * Metrics middleware
 * Tracks execution latency and status for agent executions
 */
export function metricsMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const startTime = Date.now();
  const agentId = req.body?.agent_id || "unknown";

  // Override res.end to capture response time
  const originalEnd = res.end.bind(res);
  res.end = function (chunk?: any, encoding?: any) {
    const duration = (Date.now() - startTime) / 1000; // Convert to seconds

    // Record latency
    agentExecutionLatency.observe(
      {
        agent_id: agentId,
        status: res.statusCode < 400 ? "success" : "error",
      },
      duration
    );

    // Record status count
    const statusLabel = res.statusCode < 400 ? "success" : "error";
    agentExecutionStatusTotal.inc({
      agent_id: agentId,
      status: statusLabel,
    });

    // Call original end
    originalEnd(chunk, encoding);
  };

  next();
}

