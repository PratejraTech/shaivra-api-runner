import { Router } from "express";
import { handleCallback } from "../controllers/agent-callback.controller";
import { validateBody } from "../middlewares/validation.middleware";
import { AgentCallbackRequestSchema } from "../schemas/agentCallback.schema";
import { authMiddleware } from "../middlewares/auth.middleware";
import { webhookLogMiddleware } from "../middlewares/webhookLog.middleware";

const router = Router();

/**
 * POST /api/agent-callback
 * Handle callback from n8n
 * Requires authentication (x-api-key header)
 * Returns 200 OK
 */
router.post(
  "/",
  webhookLogMiddleware,
  authMiddleware,
  validateBody(AgentCallbackRequestSchema),
  handleCallback
);

export default router;

