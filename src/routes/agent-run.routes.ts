import { Router } from "express";
import { triggerAgentRun } from "../controllers/agent-run.controller";
import { validateBody } from "../middlewares/validation.middleware";
import { AgentRunRequestSchema } from "../schemas/agentRun.schema";
import { webhookLogMiddleware } from "../middlewares/webhookLog.middleware";

const router = Router();

/**
 * POST /api/agent-run
 * Trigger an agent execution
 * Returns 202 Accepted immediately
 */
router.post(
  "/",
  webhookLogMiddleware,
  validateBody(AgentRunRequestSchema),
  triggerAgentRun
);

export default router;

