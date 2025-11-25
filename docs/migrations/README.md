# Migration Tracking

This directory tracks all database migrations applied to the Agent Runner system.

## Migration History

| Version | Migration File | Applied Date | Status | Description |
|---------|---------------|--------------|--------|-------------|
| v1_0_0 | v1_0_0_create_agent.sql | 2025-11-23 | ✅ Applied | Create Agent table |
| v1_0_1 | v1_0_1_create_agent_execution.sql | 2025-11-23 | ✅ Applied | Create AgentExecution table |
| v1_0_2 | v1_0_2_create_webhook_log.sql | 2025-11-23 | ✅ Applied | Create WebhookLog table |
| v1_0_3 | v1_0_3_create_user_budget.sql | 2025-11-23 | ✅ Applied | Create UserBudget table |

## Migration Files

All migration SQL files are stored in `data_model/schemas/` with versioned naming:
- Format: `v{Major}_{Minor}_{Patch}_{description}.sql`
- Example: `v1_0_0_create_agent.sql`

## Tracking Documents

Each migration has a corresponding tracking document in this directory:
- Format: `v{Major}_{Minor}_{Patch}_{description}.md`
- Contains: description, changes, dependencies, rollback instructions, verification queries

## Applying Migrations

### Development (Docker Compose)
```bash
# Start PostgreSQL container
docker-compose up -d postgres

# Apply migration
docker exec -i agent-runner-postgres psql -U postgres -d agentrunner < data_model/schemas/v1_0_X_description.sql
```

### Production (Supabase)
1. Access Supabase SQL Editor
2. Copy migration SQL content
3. Execute in SQL Editor
4. Verify migration success
5. Update tracking document

## Migration Best Practices

1. **Never modify existing migrations** - Create new migration files for changes
2. **Test in development first** - Always test migrations before production
3. **Document changes** - Update tracking documents and data_model.md
4. **Verify after application** - Run verification queries to confirm success
5. **Backup before production** - Create database backup before applying migrations

## Rollback Procedures

Each migration tracking document includes rollback SQL. Use with caution:
- Test rollback in development first
- Create backup before rollback in production
- Verify data integrity after rollback

## Related Documentation

- `data_model/data_model.md` - Complete data model documentation
- `data_model/schemas/` - SQL migration files
- `docs/migration-strategy.md` - Migration strategy and best practices

