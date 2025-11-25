# Agent Runner Data Model Documentation

## Overview
This document serves as the authoritative data dictionary for the Agent Runner backend system. It documents all database tables, their fields, constraints, relationships, and usage patterns.

**Version**: 1.0.0  
**Last Updated**: 2025-01-XX  
**Database**: PostgreSQL (docker-compose for development, Supabase for production)

---

## Table of Contents
- [Agent](#agent)
- [AgentExecution](#agentexecution)
- [WebhookLog](#webhooklog)
- [UserBudget](#userbudget)
- [Version History](#version-history)
- [Retention Policies](#retention-policies)

---

## Agent

**Purpose**: Stores metadata and configuration for each agent available in the system. Agents can be either independent or integrated (orchestrator mode).

**Table Name**: `Agent` (singular)

### Fields

| Field Name | Type | Constraints | Description |
|------------|------|-------------|-------------|
| `agent_id` | VARCHAR | PRIMARY KEY, UNIQUE, NOT NULL | Unique identifier for the agent (lowercase, underscore-separated) |
| `agent_name` | VARCHAR | NOT NULL | Human-readable name of the agent |
| `n8n_webhook_url` | VARCHAR | NOT NULL | Full URL where n8n workflow is triggered |
| `webhook_secret` | VARCHAR | NOT NULL | Shared secret to validate requests from backend → n8n |
| `mode` | ENUM | NOT NULL, CHECK ('independent', 'integrated') | Agent mode: independent or integrated (orchestrator) |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT now() | Timestamp when agent record was created |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT now() | Timestamp when agent record was last updated |

### Indexes
- `agent_id` (UNIQUE, PRIMARY KEY)

### Foreign Keys
None

### Example Row
```json
{
  "agent_id": "crawl_agent",
  "agent_name": "Web Crawler",
  "n8n_webhook_url": "https://n8n.company.internal/webhook/crawl_agent",
  "webhook_secret": "abc123",
  "mode": "independent",
  "created_at": "2025-01-15T10:00:00Z",
  "updated_at": "2025-01-15T10:00:00Z"
}
```

### Relationships
- One-to-Many: `Agent` → `AgentExecution` (via `agent_id`)
- One-to-Many: `Agent` → `WebhookLog` (via `agent_id`)

---

## AgentExecution

**Purpose**: Tracks the lifecycle and results of agent execution requests. Stores input parameters, output data, visualization data, and execution status.

**Table Name**: `AgentExecution` (singular)

### Fields

| Field Name | Type | Constraints | Description |
|------------|------|-------------|-------------|
| `execution_id` | UUID | PRIMARY KEY, NOT NULL | Unique identifier for the execution |
| `agent_id` | VARCHAR | FOREIGN KEY → Agent(agent_id), NOT NULL | Reference to the agent that executed |
| `user_id` | VARCHAR | NOT NULL | User who initiated the execution |
| `input_params` | JSONB | NOT NULL | Input parameters passed to the agent |
| `status` | ENUM | NOT NULL, DEFAULT 'queued', CHECK ('queued', 'running', 'completed', 'failed') | Current execution status |
| `callback_url` | VARCHAR | NULL | Optional callback URL for execution results |
| `token_cost` | INTEGER | NULL | Token cost of the execution (set on completion) |
| `visualization_data` | JSONB | NULL | Visualization data: { nodes: [], edges: [] } |
| `output_data` | JSONB | NULL | Output data from the agent execution |
| `error_message` | TEXT | NULL | Error message if execution failed |
| `created_at` | TIMESTAMP | NOT NULL, DEFAULT now() | Timestamp when execution was created |
| `started_at` | TIMESTAMP | NULL | Timestamp when execution started |
| `completed_at` | TIMESTAMP | NULL | Timestamp when execution completed |
| `user_budget_remaining` | INTEGER | NOT NULL | Snapshot of user's remaining budget at execution creation |

### Indexes
- `execution_id` (PRIMARY KEY)
- `user_id` (INDEX)
- `status` (INDEX)
- `agent_id` (INDEX)

### Foreign Keys
- `agent_id` → `Agent(agent_id)` ON DELETE RESTRICT

### Status Lifecycle
- `queued` → `running` → `completed` OR `failed`
- Transitions are enforced in the application layer

### Example Row
```json
{
  "execution_id": "550e8400-e29b-41d4-a716-446655440000",
  "agent_id": "crawl_agent",
  "user_id": "user_123",
  "input_params": {
    "target_url": "https://example.com",
    "depth": 2
  },
  "status": "completed",
  "callback_url": "https://frontend.example.com/callback",
  "token_cost": 150,
  "visualization_data": {
    "nodes": [
      { "id": "n1", "label": "Example.com", "type": "Domain" }
    ],
    "edges": []
  },
  "output_data": {
    "summary": "Crawled 10 pages",
    "link_count": 25
  },
  "error_message": null,
  "created_at": "2025-01-15T10:00:00Z",
  "started_at": "2025-01-15T10:00:05Z",
  "completed_at": "2025-01-15T10:00:30Z",
  "user_budget_remaining": 850
}
```

### Relationships
- Many-to-One: `AgentExecution` → `Agent` (via `agent_id`)
- One-to-Many: `AgentExecution` → `WebhookLog` (via `execution_id`)

---

## WebhookLog

**Purpose**: Audit log for all webhook requests (incoming to /api/agent-run and callback endpoint). Used for security auditing, debugging, and tracing.

**Table Name**: `WebhookLog` (singular)

### Fields

| Field Name | Type | Constraints | Description |
|------------|------|-------------|-------------|
| `id` | SERIAL | PRIMARY KEY, NOT NULL | Auto-incrementing primary key |
| `execution_id` | UUID | NULL | Reference to AgentExecution (optional) |
| `agent_id` | VARCHAR | NULL | Agent ID associated with the webhook |
| `ip_address` | VARCHAR | NOT NULL | IP address of the request source |
| `user_agent` | VARCHAR | NULL | User-Agent header from the request |
| `headers` | JSONB | NOT NULL | All request headers as JSON |
| `payload` | JSONB | NOT NULL | Request payload/body as JSON |
| `received_at` | TIMESTAMP | NOT NULL, DEFAULT now() | Timestamp when webhook was received |

### Indexes
- `id` (PRIMARY KEY)
- `execution_id` (INDEX)
- `agent_id` (INDEX)
- `received_at` (INDEX) - for retention policy queries

### Foreign Keys
- `execution_id` → `AgentExecution(execution_id)` ON DELETE SET NULL (optional)

### Example Row
```json
{
  "id": 1,
  "execution_id": "550e8400-e29b-41d4-a716-446655440000",
  "agent_id": "crawl_agent",
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0...",
  "headers": {
    "x-api-key": "abc123",
    "content-type": "application/json"
  },
  "payload": {
    "execution_id": "550e8400-e29b-41d4-a716-446655440000",
    "status": "completed",
    "token_cost": 150
  },
  "received_at": "2025-01-15T10:00:30Z"
}
```

### Relationships
- Many-to-One: `WebhookLog` → `AgentExecution` (via `execution_id`, optional)
- Many-to-One: `WebhookLog` → `Agent` (via `agent_id`, indirect)

---

## UserBudget

**Purpose**: Tracks user token budgets and usage. Used to validate budget before execution and track token consumption.

**Table Name**: `UserBudget` (singular)

### Fields

| Field Name | Type | Constraints | Description |
|------------|------|-------------|-------------|
| `user_id` | VARCHAR | PRIMARY KEY, NOT NULL | Unique identifier for the user |
| `budget_tokens` | INTEGER | NOT NULL, DEFAULT 0 | Total token budget allocated to user |
| `used_tokens` | INTEGER | NOT NULL, DEFAULT 0 | Total tokens consumed by user |
| `updated_at` | TIMESTAMP | NOT NULL, DEFAULT now() | Timestamp when budget was last updated |

### Indexes
- `user_id` (PRIMARY KEY)

### Foreign Keys
None

### Example Row
```json
{
  "user_id": "user_123",
  "budget_tokens": 1000,
  "used_tokens": 150,
  "updated_at": "2025-01-15T10:00:30Z"
}
```

### Relationships
None (standalone table)

### Budget Calculation
- Remaining budget = `budget_tokens` - `used_tokens`
- Budget is decremented when AgentExecution status changes to `completed`

---

## Version History

### v1.0.0 (2025-01-XX)
- Initial schema creation
- Created tables: Agent, AgentExecution, WebhookLog, UserBudget
- Established foreign key relationships
- Added indexes for performance

---

## Retention Policies

### WebhookLog
- **Retention Period**: 90 days
- **Policy**: Records older than 90 days should be archived or deleted
- **Implementation**: Scheduled job or manual cleanup process
- **Rationale**: Audit logs are kept for security and debugging purposes, but long-term storage is not required

### Metrics (Prometheus)
- **Retention Period**: 60 days
- **Policy**: Metrics older than 60 days are automatically purged by Prometheus
- **Implementation**: Configured in Prometheus server settings
- **Rationale**: Metrics are used for monitoring and alerting, 60 days provides sufficient historical data

---

## Naming Conventions

- All table names use **singular** form (Agent, AgentExecution, WebhookLog, UserBudget)
- Field names use **snake_case** (agent_id, created_at, user_budget_remaining)
- Enum values use **lowercase** ('queued', 'running', 'completed', 'failed')
- Foreign key columns match the referenced table's primary key name

---

## Migration Files

All schema changes are versioned in `data_model/schemas/`:
- `v1_0_0_create_agent.sql`
- `v1_0_1_create_agent_execution.sql`
- `v1_0_2_create_webhook_log.sql`
- `v1_0_3_create_user_budget.sql`

**Important**: Never modify existing migration files. All schema changes must be made via new migration files.

