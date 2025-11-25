-- Migration: v1_0_2_create_webhook_log.sql
-- Version: 1.0.2
-- Description: Create WebhookLog table for audit logging of all webhook requests
-- Created: 2025-01-23
-- Depends on: v1_0_1_create_agent_execution.sql

-- Create WebhookLog table
CREATE TABLE IF NOT EXISTS WebhookLog (
    id SERIAL PRIMARY KEY,
    execution_id UUID,
    agent_id VARCHAR(255),
    ip_address VARCHAR(45) NOT NULL,
    user_agent VARCHAR(500),
    headers JSONB NOT NULL,
    payload JSONB NOT NULL,
    received_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_webhook_log_execution FOREIGN KEY (execution_id) REFERENCES AgentExecution(execution_id) ON DELETE SET NULL
);

-- Create indexes for common queries
CREATE INDEX IF NOT EXISTS idx_webhook_log_execution_id ON WebhookLog(execution_id);
CREATE INDEX IF NOT EXISTS idx_webhook_log_agent_id ON WebhookLog(agent_id);
CREATE INDEX IF NOT EXISTS idx_webhook_log_received_at ON WebhookLog(received_at);

-- Add comments
COMMENT ON TABLE WebhookLog IS 'Audit log for all webhook requests (incoming to /api/agent-run and callback endpoint)';
COMMENT ON COLUMN WebhookLog.id IS 'Auto-incrementing primary key';
COMMENT ON COLUMN WebhookLog.execution_id IS 'Reference to AgentExecution (optional)';
COMMENT ON COLUMN WebhookLog.agent_id IS 'Agent ID associated with the webhook';
COMMENT ON COLUMN WebhookLog.ip_address IS 'IP address of the request source';
COMMENT ON COLUMN WebhookLog.user_agent IS 'User-Agent header from the request';
COMMENT ON COLUMN WebhookLog.headers IS 'All request headers as JSON (JSONB)';
COMMENT ON COLUMN WebhookLog.payload IS 'Request payload/body as JSON (JSONB)';
COMMENT ON COLUMN WebhookLog.received_at IS 'Timestamp when webhook was received';

-- Note: Retention policy - records older than 90 days should be archived or deleted
-- This should be implemented via scheduled job or manual cleanup process

