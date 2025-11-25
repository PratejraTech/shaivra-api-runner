import "reflect-metadata";
import { AppDataSource } from "../config/index";
import { runSeeds } from "../seeds/agents.seed";
import logger from "../utils/logger.util";

/**
 * Seed Script Runner
 * CLI script to seed the database with initial data
 */
async function main(): Promise<void> {
  try {
    logger.info("Starting database seeding...");

    // Initialize database connection
    await AppDataSource.initialize();
    logger.info("Database connection established");

    // Run seeds
    await runSeeds();

    logger.info("Database seeding completed successfully");
    process.exit(0);
  } catch (error) {
    logger.error("Error during database seeding:", error);
    process.exit(1);
  } finally {
    // Close database connection
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
      logger.info("Database connection closed");
    }
  }
}

// Run the seed script
main();

