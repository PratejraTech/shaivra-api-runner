# Service Flow Diagrams

## Agent Run Flow

```
Frontend
  │
  ├─ POST /api/agent-run
  │   └─ Payload: { execution_id, agent_id, user_context, input_params }
  │
  ▼
AgentRunner API
  │
  ├─ Validate payload (Zod schema)
  ├─ Log webhook (WebhookLog middleware)
  │
  ▼
AgentRunService
  │
  ├─ Fetch Agent metadata
  ├─ Validate user budget
  ├─ Create AgentExecution (status: "queued")
  │
  ▼
HTTP POST to n8n Webhook
  │
  ├─ URL: agent.n8n_webhook_url
  ├─ Headers: { "x-api-key": agent.webhook_secret }
  ├─ Payload: { execution_id, agent_id, user_context, input_params }
  │
  ▼
n8n Workflow
  │
  └─ Process agent logic...
```

**Response**: `202 Accepted` with `{ execution_id, status: "queued" }`

---

## Agent Callback Flow

```
n8n Workflow
  │
  ├─ POST /api/agent-callback
  │   └─ Payload: { execution_id, agent_id, status, token_cost, output_data, visualization_data }
  │
  ▼
AgentRunner API
  │
  ├─ Validate x-api-key header
  ├─ Validate payload (Zod schema)
  ├─ Log webhook (WebhookLog middleware)
  │
  ▼
AgentCallbackService
  │
  ├─ Find AgentExecution by execution_id
  ├─ Check idempotency (skip if already completed)
  ├─ Validate status transition
  ├─ Update AgentExecution
  │   ├─ status
  │   ├─ token_cost
  │   ├─ output_data
  │   ├─ visualization_data
  │   └─ completed_at (if completed/failed)
  │
  ├─ If completed:
  │   └─ Deduct tokens from UserBudget
  │
  └─ Record Prometheus metrics
```

**Response**: `200 OK` with `{ status: "received" }`

---

## Status Lifecycle

```
queued
  │
  ├─→ running ──→ completed
  │              │
  └─→ failed    └─→ failed
```

**Valid Transitions**:
- `queued` → `running` or `failed`
- `running` → `completed` or `failed`
- `completed` → (no transitions)
- `failed` → (no transitions)

---

## Budget Flow

```
User Request
  │
  ├─ Check UserBudget.remaining
  │
  ├─ If sufficient:
  │   └─ Create AgentExecution
  │       └─ Store user_budget_remaining snapshot
  │
  └─ If insufficient:
      └─ Return 400 Bad Request
```

**On Completion**:
```
AgentExecution completed
  │
  ├─ Deduct token_cost from UserBudget
  │   ├─ budget_tokens -= token_cost
  │   └─ used_tokens += token_cost
  │
  └─ Update updated_at timestamp
```

---

## Orchestrator Flow (Swarm Agent)

```
Frontend
  │
  └─ POST /api/agent-run (swarm_agent)
      │
      ▼
AgentRunService
  │
  ├─ Detect orchestrator mode (agent.mode === "integrated")
  │
  └─ Trigger multiple agents sequentially:
      │
      ├─→ crawl_agent
      │   └─→ triage_agent
      │       └─→ report_agent
      │
      └─ Merge visualization_data from all agents
          └─ visualizationService.mergeVisualizationData()
```

