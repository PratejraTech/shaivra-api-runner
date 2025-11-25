import "reflect-metadata";
import { DataSource } from "typeorm";
import { ENV } from "./env";

/**
 * Build database connection string based on environment
 */
function getConnectionString(): string {
  if (ENV.NODE_ENV === "production" && ENV.DB_URL) {
    return ENV.DB_URL;
  }

  // Development: Build connection string from individual components
  const host = ENV.DB_HOST || "localhost";
  const port = ENV.DB_PORT || "5432";
  const user = ENV.DB_USER || "postgres";
  const password = ENV.DB_PASSWORD || "postgres";
  const database = ENV.DB_NAME || "agentrunner";

  return `postgresql://${user}:${password}@${host}:${port}/${database}`;
}

/**
 * TypeORM DataSource configuration
 * Supports both docker-compose (development) and Supabase (production)
 */
export const AppDataSource = new DataSource({
  type: "postgres",
  url: getConnectionString(),
  synchronize: false, // Always use migrations
  logging: ENV.NODE_ENV === "development",
  entities: [__dirname + "/../models/**/*.model.ts"],
  migrations: [__dirname + "/../migrations/**/*.ts"],
  subscribers: [__dirname + "/../subscribers/**/*.ts"],
  extra: {
    ssl: ENV.NODE_ENV === "production" ? { rejectUnauthorized: false } : false,
  },
});

/**
 * Initialize database connection
 */
export async function initializeDatabase(): Promise<void> {
  try {
    await AppDataSource.initialize();
    console.log("Database connection established successfully");
  } catch (error) {
    console.error("Error during database initialization:", error);
    throw error;
  }
}
