# Status Lifecycle Documentation

## Overview
Agent executions follow a state machine with specific status transitions. This document describes the lifecycle and transition rules.

## Status Values

| Status | Description |
|--------|-------------|
| `queued` | Execution has been created and is waiting to start |
| `running` | Execution is currently being processed by n8n workflow |
| `completed` | Execution completed successfully |
| `failed` | Execution failed with an error |

## State Machine

```
                    ┌─────────┐
                    │  queued │
                    └────┬────┘
                         │
            ┌────────────┼────────────┐
            │                         │
            ▼                         ▼
      ┌──────────┐            ┌──────────┐
      │ running  │            │  failed  │
      └────┬─────┘            └──────────┘
           │
    ┌──────┼──────┐
    │              │
    ▼              ▼
┌──────────┐  ┌──────────┐
│completed │  │  failed  │
└──────────┘  └──────────┘
```

## Valid Transitions

### From `queued`
- ✅ → `running` (when n8n webhook is called successfully)
- ✅ → `failed` (if n8n webhook call fails)

### From `running`
- ✅ → `completed` (when n8n callback reports success)
- ✅ → `failed` (when n8n callback reports failure)

### From `completed`
- ❌ No transitions allowed (terminal state)

### From `failed`
- ❌ No transitions allowed (terminal state)

## Implementation

Status transitions are enforced in `AgentCallbackService.validateStatusTransition()`:

```typescript
const validTransitions: Record<ExecutionStatus, ExecutionStatus[]> = {
  [ExecutionStatus.QUEUED]: [ExecutionStatus.RUNNING, ExecutionStatus.FAILED],
  [ExecutionStatus.RUNNING]: [ExecutionStatus.COMPLETED, ExecutionStatus.FAILED],
  [ExecutionStatus.COMPLETED]: [],
  [ExecutionStatus.FAILED]: [],
};
```

## Timestamps

| Status | Timestamps Set |
|--------|----------------|
| `queued` | `created_at` |
| `running` | `started_at` |
| `completed` | `completed_at` |
| `failed` | `completed_at` |

## Idempotency

Callbacks are idempotent:
- If an execution is already `completed`, subsequent callbacks are ignored
- This prevents duplicate processing and budget deductions

## Error Handling

### Invalid Transitions
- Returns `400 Bad Request` with error message
- Example: Attempting to transition from `completed` → `running`

### Missing Execution
- Returns `404 Not Found` if `execution_id` doesn't exist

## Examples

### Successful Flow
```
queued → running → completed
```

### Failed Flow (Early)
```
queued → failed
```

### Failed Flow (During Execution)
```
queued → running → failed
```

### Invalid Transition (Rejected)
```
completed → running  ❌ (400 Bad Request)
```

