import "reflect-metadata";
import { AppDataSource } from "../config/index";
import logger from "../utils/logger.util";

/**
 * Test Database Connection
 * Simple script to verify database connectivity
 */
async function testConnection(): Promise<void> {
  try {
    logger.info("Testing database connection...");
    
    await AppDataSource.initialize();
    logger.info("✅ Database connection established successfully");
    
    // Test a simple query
    const result = await AppDataSource.query("SELECT version()");
    logger.info(`PostgreSQL version: ${result[0].version}`);
    
    // Check if tables exist
    const tables = await AppDataSource.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name
    `);
    
    logger.info(`Found ${tables.length} tables:`);
    tables.forEach((table: any) => {
      logger.info(`  - ${table.table_name}`);
    });
    
    await AppDataSource.destroy();
    logger.info("✅ Database connection test completed successfully");
    process.exit(0);
  } catch (error) {
    logger.error("❌ Database connection test failed:", error);
    process.exit(1);
  }
}

testConnection();

