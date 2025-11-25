import dotenv from "dotenv";
import path from "path";

/**
 * Load environment variables based on NODE_ENV
 * - Development: loads .env.local
 * - Production: loads .env.prod
 */
const nodeEnv = process.env.NODE_ENV || "development";
const envFile = nodeEnv === "production" ? ".env.prod" : ".env.local";

dotenv.config({ path: path.resolve(process.cwd(), envFile) });

/**
 * Environment configuration interface
 */
interface EnvConfig {
  NODE_ENV: string;
  PORT: string;
  WEBHOOK_SECRET: string;
  N8N_WEBHOOK_SECRET?: string; // Global secret for Base44 → n8n authentication
  // Development (docker-compose)
  DB_HOST?: string;
  DB_PORT?: string;
  DB_USER?: string;
  DB_PASSWORD?: string;
  DB_NAME?: string;
  // Production (Supabase)
  DB_URL?: string;
  SUPABASE_URL?: string;
  SUPABASE_SERVICE_ROLE_KEY?: string;
}

/**
 * Validate required environment variables based on environment
 */
function validateEnv(): EnvConfig {
  const config: EnvConfig = {
    NODE_ENV: process.env.NODE_ENV || "development",
    PORT: process.env.PORT || "3000",
    WEBHOOK_SECRET: process.env.WEBHOOK_SECRET || "",
    N8N_WEBHOOK_SECRET: process.env.N8N_WEBHOOK_SECRET, // Optional global secret
  };

  if (config.NODE_ENV === "production") {
    // Production: Require Supabase configuration
    if (!process.env.DB_URL) {
      throw new Error("DB_URL is required for production environment");
    }
    config.DB_URL = process.env.DB_URL;
    config.SUPABASE_URL = process.env.SUPABASE_URL;
    config.SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
  } else {
    // Development: Require docker-compose PostgreSQL configuration
    if (!process.env.DB_HOST || !process.env.DB_USER || !process.env.DB_PASSWORD || !process.env.DB_NAME) {
      throw new Error("DB_HOST, DB_USER, DB_PASSWORD, and DB_NAME are required for development environment");
    }
    config.DB_HOST = process.env.DB_HOST;
    config.DB_PORT = process.env.DB_PORT || "5432";
    config.DB_USER = process.env.DB_USER;
    config.DB_PASSWORD = process.env.DB_PASSWORD;
    config.DB_NAME = process.env.DB_NAME;
  }

  if (!config.WEBHOOK_SECRET) {
    throw new Error("WEBHOOK_SECRET is required");
  }

  return config;
}

export const ENV = validateEnv();
