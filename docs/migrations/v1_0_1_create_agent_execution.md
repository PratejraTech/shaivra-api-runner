# Migration v1_0_1: Create AgentExecution Table

**Version**: 1.0.1  
**Applied**: 2025-11-23  
**Status**: ✅ Applied  
**File**: `data_model/schemas/v1_0_1_create_agent_execution.sql`  
**Depends on**: v1_0_0_create_agent.sql

## Description
Creates the AgentExecution table to track agent execution lifecycle and results. This table stores execution requests, status, output data, and visualization data.

## Changes
- Created `execution_status` enum type with values: 'queued', 'running', 'completed', 'failed'
- Created `AgentExecution` table with fields:
  - `execution_id` (UUID, PRIMARY KEY, DEFAULT gen_random_uuid())
  - `agent_id` (VARCHAR, NOT NULL, FK → Agent)
  - `user_id` (VARCHAR, NOT NULL)
  - `input_params` (JSONB, NOT NULL)
  - `status` (execution_status enum, NOT NULL, DEFAULT 'queued')
  - `callback_url` (VARCHAR, nullable)
  - `token_cost` (INTEGER, nullable)
  - `visualization_data` (JSONB, nullable)
  - `output_data` (JSONB, nullable)
  - `error_message` (TEXT, nullable)
  - `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
  - `started_at` (TIMESTAMP, nullable)
  - `completed_at` (TIMESTAMP, nullable)
  - `user_budget_remaining` (INTEGER, NOT NULL)
- Created foreign key constraint: `agent_id` → `Agent(agent_id)` ON DELETE RESTRICT
- Created indexes:
  - `idx_agent_execution_user_id` on `user_id`
  - `idx_agent_execution_status` on `status`
  - `idx_agent_execution_agent_id` on `agent_id`
  - `idx_agent_execution_created_at` on `created_at`
- Added table and column comments

## Dependencies
- Requires `Agent` table (v1_0_0)

## Rollback
```sql
DROP TABLE IF EXISTS AgentExecution CASCADE;
DROP TYPE IF EXISTS execution_status;
```

## Verification
```sql
SELECT table_name FROM information_schema.tables WHERE table_name = 'AgentExecution';
SELECT constraint_name, constraint_type 
FROM information_schema.table_constraints 
WHERE table_name = 'AgentExecution';
```

## Notes
- Uses UUID for execution_id for global uniqueness
- JSONB fields allow flexible data storage
- Foreign key ensures referential integrity
- Indexes optimize common query patterns (user_id, status, agent_id lookups)
- Status enum enforces valid state machine transitions

