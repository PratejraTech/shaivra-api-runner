
# `AGENTS.md`

# Development Guidelines for AgentRunner

## Build/Test Commands
- **Build**: `npm run build` (TypeScript compilation)
- **Test all**: `npm test` (Jest)
- **Test single file**: `npm test -- tests/path/to/file.test.ts`
- **Test watch**: `npm run test:watch`
- **Dev server**: `npm run dev` (ts-node-dev with auto-restart)
- **Lint**: `npx eslint src/**/*.ts` (ESLint with TypeScript rules)

## Code Style Guidelines
- **Language**: TypeScript with strict mode enabled (`"strict": true` in tsconfig.json)
- **Imports**: Use relative imports (`../utils/logger.util`), group by external/internal
- **Naming**: kebab-case files (`agent-run.controller.ts`), PascalCase classes (`AgentExecution`), camelCase functions/variables
- **Error Handling**: Use `AppError` class, try/catch blocks, `next(error)` in Express controllers
- **Architecture**: Controllers → Services → Models → Utils (clean separation)
- **Async**: Use async/await everywhere, no Promises directly
- **Comments**: JSDoc for public functions, no inline comments unless complex logic
- **Formatting**: 2-space indentation, single quotes for strings, trailing commas

## Cursor Rules
Follow `.cursor/rules/api-runner-standards.mdc` and `.cursor/rules/data_model.mdc` for project-specific standards.

---

# Agent Definitions & Catalog for AgentRunner System

This document serves as the authoritative registry of agents available in the AgentRunner system. Each agent is represented by a unique `agent_id`, is triggered via a dedicated webhook path, and integrates with a workflow in n8n.

| Agent ID       | Agent Name                   | Mode          | Webhook Path                | Description                                     |
|----------------|------------------------------|---------------|-----------------------------|-------------------------------------------------|
| `crawl_agent`  | Web Crawler                   | Independent   | `/webhook/agent/crawl_agent`| Crawls target domains/URLs, extracts hyperlinks and metadata. |
| `triage_agent` | Alert Triage                  | Independent   | `/webhook/agent/triage_agent`| Evaluates incoming alerts, prioritises based on risk. |
| `report_agent` | Consolidated Report Generator | Independent   | `/webhook/agent/report_agent`| Generates structured OSINT reports from multiple inputs. |
| `swarm_agent`  | Multi-Agent Swarm Orchestrator| Integrated    | `/webhook/orchestrator/swarm_agent`| Routes a series of agents (crawl → triage → report) and merges outputs. |

## Agent Fields

- **agent_id**: Unique string identifier (lowercase, underscore-separated).  
- **agent_name**: Human-readable name.  
- **mode**: Either `independent` or `integrated`.  
- **n8n_webhook_url**: Full URL where n8n workflow is triggered (stored in the `Agent` table).  
- **webhook_secret_header**: Shared secret to validate requests from backend → n8n.  
- **description**: Summary of what the agent does.  
- **input_schema**: JSON schema (example) of parameters the agent expects.  
- **output_schema**: JSON schema of what the agent returns → includes `execution_id`, `status`, `token_cost`, `output_data`, `visualization_data`.

### Example Agent Definition
```
agent_id: "crawl_agent"
agent_name: "Web Crawler"
mode: "independent"
n8n_webhook_url: "https://n8n.company.internal/webhook/crawl_agent
"
webhook_secret_header: "X-API-KEY: abc123"
description: "Crawls a provided target URL or domain and extracts hyperlink graph and metadata."
input_schema:
{
"target_url": "string",
"depth": "integer (1-3)",
"options": { "include_subdomains": "boolean" }
}
output_schema:
{
"execution_id": "string",
"status": "completed|failed",
"token_cost": "integer",
"output_data": { "summary": "string", "link_count": "integer" },
"visualization_data": { "nodes": [...], "edges": [...] },
"error_message": null
}
```

## Onboarding New Agents
Only create the functionality to interact with the frontend layer which will send the data.

1. Admin creates a new `Agent` record in the database with metadata.  
2. Admin designs corresponding n8n workflow and obtains production webhook URL.  
3. Admin sets `n8n_webhook_url` and `webhook_secret_header` fields in the new record.  
4. Admin publishes the workflow, commits the JSON export to `./n8n-workflows/agent-<agent_id>.json`.  
5. Admin updates this `AGENTS.md` file: add row for new agent, tag version if needed.  
6. Admin sends sample payload to webhook path for smoke test.

---

## Versioning & Review

- Each time an agent’s logic or schema changes, increment version annotated in database and record in changelog.  
- Quarterly review of agents: validate token usage, cost effectiveness, ROI and retire obsolete agents.

---

## Contact & Governance

For questions about new agent creation or modification, contact the lead AI engineer.  
All modifications to this file require peer-review and commit in Git.

---

*Document generated: 2025-11-23 by technical consultant + AI assistant. All rights reserved.*
