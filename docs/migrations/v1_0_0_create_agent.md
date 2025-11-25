# Migration v1_0_0: Create Agent Table

**Version**: 1.0.0  
**Applied**: 2025-11-23  
**Status**: ✅ Applied  
**File**: `data_model/schemas/v1_0_0_create_agent.sql`

## Description
Creates the Agent table to store agent metadata and configuration. This is the foundational table for the agent system.

## Changes
- Created `agent_mode` enum type with values: 'independent', 'integrated'
- Created `Agent` table with fields:
  - `agent_id` (VARCHAR, PRIMARY KEY)
  - `agent_name` (VARCHAR, NOT NULL)
  - `n8n_webhook_url` (VARCHAR, NOT NULL)
  - `webhook_secret` (VARCHAR, NOT NULL)
  - `mode` (agent_mode enum, NOT NULL)
  - `created_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
  - `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- Created indexes:
  - Unique index on `agent_id`
  - Index on `mode` for filtering queries
- Added table and column comments

## Dependencies
None (initial migration)

## Rollback
```sql
DROP TABLE IF EXISTS Agent CASCADE;
DROP TYPE IF EXISTS agent_mode;
```

## Verification
```sql
SELECT table_name FROM information_schema.tables WHERE table_name = 'Agent';
SELECT * FROM Agent LIMIT 1;
```

## Notes
- Table uses singular naming convention per data_model.mdc rules
- Enum type ensures data integrity for agent modes
- Indexes optimize common query patterns

