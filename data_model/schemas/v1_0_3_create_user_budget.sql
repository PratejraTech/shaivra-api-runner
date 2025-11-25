-- Migration: v1_0_3_create_user_budget.sql
-- Version: 1.0.3
-- Description: Create UserBudget table to track user token budgets and usage
-- Created: 2025-01-23

-- Create UserBudget table
CREATE TABLE IF NOT EXISTS UserBudget (
    user_id VARCHAR(255) PRIMARY KEY,
    budget_tokens INTEGER NOT NULL DEFAULT 0,
    used_tokens INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create index on updated_at for potential cleanup queries
CREATE INDEX IF NOT EXISTS idx_user_budget_updated_at ON UserBudget(updated_at);

-- Add comments
COMMENT ON TABLE UserBudget IS 'Tracks user token budgets and usage';
COMMENT ON COLUMN UserBudget.user_id IS 'Unique identifier for the user';
COMMENT ON COLUMN UserBudget.budget_tokens IS 'Total token budget allocated to user';
COMMENT ON COLUMN UserBudget.used_tokens IS 'Total tokens consumed by user';
COMMENT ON COLUMN UserBudget.updated_at IS 'Timestamp when budget was last updated';

-- Note: Remaining budget = budget_tokens - used_tokens
-- Budget is decremented when AgentExecution status changes to 'completed'

