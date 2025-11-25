-- Migration: v1_0_1_create_agent_execution.sql
-- Version: 1.0.1
-- Description: Create AgentExecution table to track agent execution lifecycle and results
-- Created: 2025-01-23
-- Depends on: v1_0_0_create_agent.sql

-- Create enum type for execution status
CREATE TYPE execution_status AS ENUM ('queued', 'running', 'completed', 'failed');

-- Create AgentExecution table
CREATE TABLE IF NOT EXISTS AgentExecution (
    execution_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    input_params JSONB NOT NULL,
    status execution_status NOT NULL DEFAULT 'queued',
    callback_url VARCHAR(500),
    token_cost INTEGER,
    visualization_data JSONB,
    output_data JSONB,
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    user_budget_remaining INTEGER NOT NULL,
    CONSTRAINT fk_agent_execution_agent FOREIGN KEY (agent_id) REFERENCES Agent(agent_id) ON DELETE RESTRICT
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_agent_execution_user_id ON AgentExecution(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_execution_status ON AgentExecution(status);
CREATE INDEX IF NOT EXISTS idx_agent_execution_agent_id ON AgentExecution(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_execution_created_at ON AgentExecution(created_at);

-- Add comments
COMMENT ON TABLE AgentExecution IS 'Tracks the lifecycle and results of agent execution requests';
COMMENT ON COLUMN AgentExecution.execution_id IS 'Unique identifier for the execution';
COMMENT ON COLUMN AgentExecution.agent_id IS 'Reference to the agent that executed';
COMMENT ON COLUMN AgentExecution.user_id IS 'User who initiated the execution';
COMMENT ON COLUMN AgentExecution.input_params IS 'Input parameters passed to the agent (JSONB)';
COMMENT ON COLUMN AgentExecution.status IS 'Current execution status: queued, running, completed, or failed';
COMMENT ON COLUMN AgentExecution.token_cost IS 'Token cost of the execution (set on completion)';
COMMENT ON COLUMN AgentExecution.visualization_data IS 'Visualization data: { nodes: [], edges: [] } (JSONB)';
COMMENT ON COLUMN AgentExecution.output_data IS 'Output data from the agent execution (JSONB)';
COMMENT ON COLUMN AgentExecution.user_budget_remaining IS 'Snapshot of user remaining budget at execution creation';

