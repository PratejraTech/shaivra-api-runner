import app from "./app";
import { ENV } from "./config/env";
import { initializeDatabase } from "./config/index";
import logger from "./utils/logger.util";

/**
 * Server startup
 * Initializes database connection and starts Express server
 */
async function startServer(): Promise<void> {
  try {
    // Initialize database connection
    await initializeDatabase();

    // Start server
    const port = parseInt(ENV.PORT, 10);
    app.listen(port, () => {
      logger.info(`AgentRunner backend running on port ${port}`);
      logger.info(`Environment: ${ENV.NODE_ENV}`);
      logger.info(`Health check: http://localhost:${port}/health`);
    });
  } catch (error) {
    logger.error("Failed to start server:", error);
    process.exit(1);
  }
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  logger.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on("uncaughtException", (error) => {
  logger.error("Uncaught Exception:", error);
  process.exit(1);
});

// Start server
startServer();
