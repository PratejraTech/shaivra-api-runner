import express, { Application } from "express";
import { json } from "body-parser";
import agentRunRoutes from "./routes/agent-run.routes";
import agentCallbackRoutes from "./routes/agent-callback.routes";
import metricsRoutes from "./routes/metrics.routes";
import errorMiddleware from "./middlewares/error.middleware";
import logger from "./utils/logger.util";

/**
 * Express Application Setup
 * Configures middleware, routes, and error handling
 */
const app: Application = express();

// Body parser middleware
app.use(json());

// Request logging middleware
app.use((req, res, next) => {
  logger.debug(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/api/agent-run", agentRunRoutes);
app.use("/api/agent-callback", agentCallbackRoutes);
app.use("/metrics", metricsRoutes);

// Health check endpoint
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// Error handler (must be last)
app.use(errorMiddleware);

export default app;
