# Agent Runner API

Secure Node.js + Express API for interfacing between Frontend and n8n agent workflows.

## Overview

Agent Runner is a secure API service that manages agent execution workflows, tracks user budgets, and handles callbacks from n8n workflows. It provides a clean interface between frontend applications and n8n automation workflows.

## Features

- **Agent Management**: Register and manage multiple agents (independent and integrated/orchestrator modes)
- **Execution Tracking**: Track agent execution lifecycle (queued → running → completed/failed)
- **Budget Management**: Token-based budget tracking and deduction
- **Webhook Logging**: Comprehensive audit logging of all webhook requests
- **Prometheus Metrics**: Built-in metrics for monitoring and observability
- **Type-Safe**: Full TypeScript support with Zod validation
- **Database Migrations**: Versioned SQL migrations with TypeORM

## Prerequisites

- Node.js 18+ 
- PostgreSQL 15+
- Docker & Docker Compose (for local development)
- npm or yarn

## Quick Start

### 1. Clone and Install

```bash
git clone <repository-url>
cd agent-runner
npm install
```

### 2. Environment Setup

Create `.env.local` for development:

```bash
NODE_ENV=development
PORT=3000
WEBHOOK_SECRET=dev-webhook-secret-123

# Database Configuration (docker-compose PostgreSQL)
DB_HOST=localhost
DB_PORT=5434
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=agentrunner
```

For production, create `.env.prod` with Supabase connection details.

### 3. Start Database

```bash
docker-compose up -d postgres
```

Wait for the database to be ready (about 5-10 seconds).

### 4. Run Migrations

Migrations are applied automatically via SQL files. Apply them manually:

```bash
docker exec -i agent-runner-postgres psql -U postgres -d agentrunner < data_model/schemas/v1_0_0_create_agent.sql
docker exec -i agent-runner-postgres psql -U postgres -d agentrunner < data_model/schemas/v1_0_1_create_agent_execution.sql
docker exec -i agent-runner-postgres psql -U postgres -d agentrunner < data_model/schemas/v1_0_2_create_webhook_log.sql
docker exec -i agent-runner-postgres psql -U postgres -d agentrunner < data_model/schemas/v1_0_3_create_user_budget.sql
```

### 5. Seed Initial Data

```bash
npm run seed
```

This creates initial agents: `crawl_agent`, `triage_agent`, `report_agent`, `swarm_agent`.

### 6. Start Application

```bash
npm run dev
```

The API will be available at `http://localhost:3000`.

## API Endpoints

### Health Check
```
GET /health
```
Returns: `{ "status": "ok" }`

### Metrics (Prometheus)
```
GET /metrics
```
Returns Prometheus metrics in text format.

### Trigger Agent Run
```
POST /api/agent-run
Content-Type: application/json

{
  "agent_id": "crawl_agent",
  "user_context": {
    "user_id": "user_123",
    "email": "user@example.com",
    "budget_remaining": 1000
  },
  "input_params": {
    "target_url": "https://example.com"
  },
  "callback_url": "https://example.com/callback"
}
```

Returns: `202 Accepted` with `{ "execution_id": "...", "status": "queued" }`

### Agent Callback
```
POST /api/agent-callback
Content-Type: application/json
x-api-key: <webhook_secret>

{
  "execution_id": "...",
  "agent_id": "crawl_agent",
  "status": "completed",
  "token_cost": 150,
  "output_data": { ... },
  "visualization_data": {
    "nodes": [...],
    "edges": [...]
  }
}
```

Returns: `200 OK` with `{ "status": "received" }`

## Testing

### Run All Tests
```bash
npm test
```

### Run Tests in Watch Mode
```bash
npm run test:watch
```

### Test Structure
- `tests/models/` - Model/Entity tests
- `tests/services/` - Service layer tests
- `tests/middleware/` - Middleware tests
- `tests/integration/` - API integration tests
- `tests/validation.test.ts` - Schema validation tests
- `tests/visualization.test.ts` - Visualization service tests
- `tests/statusTransitions.test.ts` - Status transition tests

## Database Seeding

### Seed Agents
```bash
npm run seed
```

The seed script is idempotent - safe to run multiple times. It will:
- Create default agents if they don't exist
- Skip existing agents

### Seed Script Location
- `src/seeds/agents.seed.ts` - Agent seed data
- `src/scripts/seed.ts` - Seed runner script

## Project Structure

```
agent-runner/
├── src/
│   ├── config/          # Configuration (env, database)
│   ├── controllers/      # Request handlers
│   ├── middlewares/      # Express middlewares
│   ├── models/          # TypeORM entities
│   ├── routes/          # Express routes
│   ├── schemas/         # Zod validation schemas
│   ├── scripts/         # CLI scripts (seed, etc.)
│   ├── seeds/           # Seed data
│   ├── services/        # Business logic
│   ├── utils/           # Utilities (logger, httpClient, etc.)
│   ├── app.ts           # Express app setup
│   └── server.ts        # Server startup
├── data_model/
│   ├── schemas/         # SQL migration files
│   └── data_model.md    # Data model documentation
├── docs/                # Additional documentation
├── tests/               # Test files
└── docker-compose.yml   # Local PostgreSQL setup
```

## Environment Variables

### Development (.env.local)
- `NODE_ENV=development`
- `PORT=3000`
- `WEBHOOK_SECRET` - Secret for webhook authentication
- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` - PostgreSQL connection

### Production (.env.prod)
- `NODE_ENV=production`
- `DB_URL` - Supabase PostgreSQL connection string
- `SUPABASE_URL` - Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` - Supabase service role key

## Troubleshooting

### Database Connection Issues
1. Verify PostgreSQL container is running: `docker ps | grep postgres`
2. Check port: Default is 5434 (if 5432 is in use)
3. Verify `.env.local` has correct credentials
4. Test connection: `npm run dev` and check logs

### Migration Issues
1. Ensure migrations are applied in order (v1_0_0 → v1_0_1 → v1_0_2 → v1_0_3)
2. Check migration files exist in `data_model/schemas/`
3. Verify table names match (PostgreSQL lowercases unquoted identifiers)

### Seed Issues
1. Ensure database is running and migrations are applied
2. Check agent seed data in `src/seeds/agents.seed.ts`
3. Verify agent table exists: `SELECT * FROM agent;`

### Test Failures
1. Ensure database is running
2. Check test database configuration in `tests/setup.ts`
3. Run tests with `NODE_ENV=test npm test`

## Development

### Build
```bash
npm run build
```

### Start Production Server
```bash
npm start
```

### TypeORM Migrations
```bash
# Generate migration
npm run migration:generate -- -n MigrationName

# Run migrations
npm run migration:run

# Revert last migration
npm run migration:revert
```

## Monitoring

### Prometheus Metrics
Metrics are available at `/metrics`:
- `agent_execution_latency_seconds` - Execution latency histogram
- `agent_execution_status_total` - Execution status counter

### Logging
Uses Winston for structured logging:
- Development: Console output with colors
- Production: JSON format

## Documentation

- `AGENTS.md` - Agent definitions and catalog
- `data_model/data_model.md` - Complete data model documentation
- `docs/` - Additional documentation (migrations, schemas, etc.)
- `.cursor/rules/` - Development standards and rules

## License

ISC

## Contributing

1. Follow naming conventions (kebab-case for files, PascalCase for classes)
2. Update `data_model/data_model.md` for schema changes
3. Create migration files for database changes
4. Add tests for new features
5. Update documentation
