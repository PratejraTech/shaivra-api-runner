# Webhook Payload Schemas

## Overview
This document describes the JSON schemas for webhook payloads used in the Agent Runner system.

## Incoming Webhook Payload (Frontend → AgentRunner → n8n)

**Endpoint**: `POST /api/agent-run`

### Schema

```json
{
  "execution_id": "550e8400-e29b-41d4-a716-446655440000",
  "agent_id": "crawl_agent",
  "agent_name": "Web Crawler",
  "timestamp": "2025-01-15T10:00:00Z",
  "user_context": {
    "user_id": "user_123",
    "email": "user@example.com",
    "budget_remaining": 1000
  },
  "input_params": {
    "target_url": "https://example.com",
    "depth": 2
  },
  "callback_url": "https://frontend.example.com/callback",
  "auth_token": "optional-auth-token"
}
```

### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `execution_id` | UUID | Yes | Unique identifier for the execution |
| `agent_id` | String | Yes | Agent identifier (e.g., "crawl_agent") |
| `agent_name` | String | No | Human-readable agent name |
| `timestamp` | ISO 8601 | No | Request timestamp |
| `user_context` | Object | Yes | User information |
| `user_context.user_id` | String | Yes | User identifier |
| `user_context.email` | String | Yes | User email address |
| `user_context.budget_remaining` | Integer | Yes | User's remaining token budget |
| `input_params` | Object | Yes | Agent-specific input parameters |
| `callback_url` | URL | No | Optional callback URL for results |
| `auth_token` | String | No | Optional authentication token |

### Validation
- Validated using Zod schema: `AgentRunRequestSchema`
- Returns 400 Bad Request if validation fails

---

## Callback Payload (n8n → AgentRunner)

**Endpoint**: `POST /api/agent-callback`

### Schema

```json
{
  "execution_id": "550e8400-e29b-41d4-a716-446655440000",
  "agent_id": "crawl_agent",
  "status": "completed",
  "token_cost": 150,
  "output_data": {
    "summary": "Crawled 10 pages",
    "link_count": 25
  },
  "visualization_data": {
    "nodes": [
      {
        "id": "n1",
        "label": "Example.com",
        "type": "Domain",
        "metadata": {}
      }
    ],
    "edges": [
      {
        "source_id": "n1",
        "target_id": "n2",
        "relationship_type": "LinksTo",
        "metadata": {}
      }
    ]
  },
  "error_message": null
}
```

### Field Descriptions

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `execution_id` | UUID | Yes | Execution identifier |
| `agent_id` | String | Yes | Agent identifier |
| `status` | Enum | Yes | Execution status: "queued", "running", "completed", "failed" |
| `token_cost` | Integer | No | Token cost of the execution |
| `output_data` | Object | No | Output data from agent execution |
| `visualization_data` | Object | No | Visualization data (nodes and edges) |
| `error_message` | String | No | Error message if execution failed |

### Validation
- Validated using Zod schema: `AgentCallbackRequestSchema`
- Requires `x-api-key` header matching `WEBHOOK_SECRET`
- Returns 400 Bad Request if validation fails
- Returns 401 Unauthorized if authentication fails

---

## Version History

### v1.0.0 (2025-01-23)
- Initial schema definitions
- Support for agent run requests and callbacks
- Visualization data schema

---

## Example Requests

### cURL - Agent Run Request

```bash
curl -X POST http://localhost:3000/api/agent-run \
  -H "Content-Type: application/json" \
  -d '{
    "execution_id": "550e8400-e29b-41d4-a716-446655440000",
    "agent_id": "crawl_agent",
    "user_context": {
      "user_id": "user_123",
      "email": "user@example.com",
      "budget_remaining": 1000
    },
    "input_params": {
      "target_url": "https://example.com"
    }
  }'
```

### cURL - Callback Request

```bash
curl -X POST http://localhost:3000/api/agent-callback \
  -H "Content-Type: application/json" \
  -H "x-api-key: your-webhook-secret" \
  -d '{
    "execution_id": "550e8400-e29b-41d4-a716-446655440000",
    "agent_id": "crawl_agent",
    "status": "completed",
    "token_cost": 150
  }'
```

