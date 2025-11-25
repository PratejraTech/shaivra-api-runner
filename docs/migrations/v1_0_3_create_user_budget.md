# Migration v1_0_3: Create UserBudget Table

**Version**: 1.0.3  
**Applied**: 2025-11-23  
**Status**: ✅ Applied  
**File**: `data_model/schemas/v1_0_3_create_user_budget.sql`

## Description
Creates the UserBudget table to track user token budgets and usage. This table enables budget validation before execution and tracks token consumption.

## Changes
- Created `UserBudget` table with fields:
  - `user_id` (VARCHAR(255), PRIMARY KEY)
  - `budget_tokens` (INTEGER, NOT NULL, DEFAULT 0)
  - `used_tokens` (INTEGER, NOT NULL, DEFAULT 0)
  - `updated_at` (TIMESTAMP, DEFAULT CURRENT_TIMESTAMP)
- Created index:
  - `idx_user_budget_updated_at` on `updated_at` (for potential cleanup queries)
- Added table and column comments

## Dependencies
None (standalone table)

## Budget Calculation
- Remaining budget = `budget_tokens` - `used_tokens`
- Budget is decremented when AgentExecution status changes to 'completed'
- Budget validation occurs before creating new executions

## Rollback
```sql
DROP TABLE IF EXISTS UserBudget CASCADE;
```

## Verification
```sql
SELECT table_name FROM information_schema.tables WHERE table_name = 'UserBudget';
SELECT * FROM UserBudget LIMIT 1;
```

## Notes
- Table uses singular naming convention per data_model.mdc rules
- Primary key on `user_id` ensures one budget record per user
- Default values of 0 for tokens allow safe initialization
- Index on `updated_at` enables efficient queries for budget updates
- Budget tracking is separate from execution tracking for flexibility

