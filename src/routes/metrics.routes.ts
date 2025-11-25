import { Router, Request, Response } from "express";
import { register } from "../utils/metrics.util";

const router = Router();

/**
 * GET /metrics
 * Prometheus metrics endpoint
 * Returns metrics in Prometheus format for scraping
 */
router.get("/", async (req: Request, res: Response) => {
  try {
    res.set("Content-Type", register.contentType);
    const metrics = await register.metrics();
    res.end(metrics);
  } catch (error) {
    res.status(500).end(error);
  }
});

export default router;

