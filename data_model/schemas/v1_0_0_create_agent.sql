-- Migration: v1_0_0_create_agent.sql
-- Version: 1.0.0
-- Description: Create Agent table to store agent metadata and configuration
-- Created: 2025-01-23

-- Create enum type for agent mode
CREATE TYPE agent_mode AS ENUM ('independent', 'integrated');

-- Create Agent table
CREATE TABLE IF NOT EXISTS Agent (
    agent_id VARCHAR(255) PRIMARY KEY,
    agent_name VARCHAR(255) NOT NULL,
    n8n_webhook_url VARCHAR(500) NOT NULL,
    webhook_secret VARCHAR(255) NOT NULL,
    mode agent_mode NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create unique index on agent_id (already primary key, but explicit for clarity)
CREATE UNIQUE INDEX IF NOT EXISTS idx_agent_agent_id ON Agent(agent_id);

-- Create index on mode for filtering queries
CREATE INDEX IF NOT EXISTS idx_agent_mode ON Agent(mode);

-- Add comment to table
COMMENT ON TABLE Agent IS 'Stores metadata and configuration for each agent available in the system';
COMMENT ON COLUMN Agent.agent_id IS 'Unique identifier for the agent (lowercase, underscore-separated)';
COMMENT ON COLUMN Agent.agent_name IS 'Human-readable name of the agent';
COMMENT ON COLUMN Agent.n8n_webhook_url IS 'Full URL where n8n workflow is triggered';
COMMENT ON COLUMN Agent.webhook_secret IS 'Shared secret to validate requests from backend to n8n';
COMMENT ON COLUMN Agent.mode IS 'Agent mode: independent or integrated (orchestrator)';

