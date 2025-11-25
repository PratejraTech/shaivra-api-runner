# Migration Strategy

## Overview
This document describes the database migration strategy for the Agent Runner system, including both docker-compose (development) and Supabase (production) environments.

## Migration Files

All migrations are stored in `data_model/schemas/` with versioned naming:
- Format: `v{Major}_{Minor}_{Patch}_{description}.sql`
- Example: `v1_0_0_create_agent.sql`

## Versioning Convention

- **Major**: Breaking changes (schema changes that require application updates)
- **Minor**: New features (new tables, columns, indexes)
- **Patch**: Bug fixes (constraint adjustments, index optimizations)

## Migration Process

### Development (docker-compose)

1. **Start PostgreSQL**:
   ```bash
   docker-compose up -d postgres
   ```

2. **Run migrations manually**:
   ```bash
   psql -h localhost -U postgres -d agentrunner -f data_model/schemas/v1_0_0_create_agent.sql
   ```

3. **Or use TypeORM CLI**:
   ```bash
   npm run migration:run
   ```

### Production (Supabase)

1. **Access Supabase Dashboard**:
   - Navigate to SQL Editor
   - Or use Supabase CLI

2. **Run migrations**:
   ```bash
   # Using Supabase CLI
   supabase db push

   # Or manually via SQL Editor
   # Copy/paste migration SQL
   ```

3. **Verify migrations**:
   - Check `schema_migrations` table (if using TypeORM)
   - Verify tables exist in Supabase dashboard

## Migration Best Practices

### 1. Never Modify Existing Migrations
- ✅ Create new migration files for changes
- ❌ Never edit published migration files

### 2. Test Migrations
- Always test migrations in development first
- Verify rollback procedures

### 3. Document Changes
- Update `data_model/data_model.md` with changes
- Add entries to version history

### 4. Backup Before Production
- Create database backup before running migrations
- Test migrations on staging environment first

## TypeORM Configuration

Migrations are configured in `src/config/index.ts`:

```typescript
export const AppDataSource = new DataSource({
  // ...
  migrations: [__dirname + "/../migrations/**/*.ts"],
  // ...
});
```

## Creating New Migrations

### Using TypeORM CLI

```bash
npm run migration:generate -- -n AddNewColumn
```

### Manual Creation

1. Create file: `data_model/schemas/v1_0_4_add_new_column.sql`
2. Add version header comment
3. Write SQL migration
4. Update `data_model/data_model.md`

## Rollback Strategy

### Development
```bash
# Manual rollback
psql -h localhost -U postgres -d agentrunner -f rollback.sql

# Or use TypeORM
npm run migration:revert
```

### Production
- Create rollback SQL script
- Test in staging first
- Execute during maintenance window
- Monitor for issues

## Environment-Specific Notes

### Docker Compose
- Migrations run against local PostgreSQL
- Can reset database easily: `docker-compose down -v`
- Good for development and testing

### Supabase
- Migrations run against managed PostgreSQL
- Requires Supabase project access
- Use connection pooling for production
- SSL required for connections

## Migration Checklist

- [ ] Create migration file with version header
- [ ] Write SQL migration
- [ ] Test in development environment
- [ ] Update `data_model/data_model.md`
- [ ] Document rollback procedure
- [ ] Test rollback in development
- [ ] Create backup (production)
- [ ] Run migration in staging
- [ ] Verify migration success
- [ ] Run migration in production
- [ ] Monitor for issues

## Troubleshooting

### Migration Fails
1. Check error message
2. Verify database connection
3. Check for conflicting migrations
4. Review migration SQL syntax

### Rollback Needed
1. Stop application
2. Create rollback SQL
3. Test rollback in development
4. Execute rollback
5. Verify database state

## Related Documentation

- `data_model/data_model.md` - Data model documentation
- `data_model/schemas/` - Migration files
- TypeORM Migration Documentation

