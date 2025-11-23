# Task Group: Schema Development & Integration
Task 1: Agent Table Implementation

1.1 Define the SQL migration file for Agent table with fields: agent_id, agent_name, n8n_webhook_url, webhook_secret, mode, created_at, updated_at.

1.2 Add index(es) or constraints: ensure mode is constrained to 'independent'/'integrated'.

1.3 Add seed or sample data for initial agents (for testing).

1.4 Create corresponding ORM/model definition in your service layer (Agent.model.ts).

1.5 Add unit tests for model — verify CRUD operations, validation of mode constraint, retrieval by agent_id.

1.6 Document the Agent table in schema docs: purpose, relationships, example row.

# Task 2: AgentExecution Table Implementation

2.1 Define the SQL migration file for AgentExecution table with fields: execution_id, agent_id, user_id, input_params, status, callback_url, token_cost, visualization_data, output_data, error_message, created_at, started_at, completed_at, user_budget_remaining.

2.2 Add foreign key constraint linking agent_id to Agent(agent_id).

2.3 Ensure status field is constrained to ('queued','running','completed','failed').

2.4 Define default values for created_at and initial status = ‘queued’ on insert.

2.5 Create ORM/model file (AgentExecution.model.ts) with correct types and JSONB fields.

2.6 Add unit tests for model: insert new execution, update status transitions, verify budget decrement logic.

2.7 Add indexes for queries: e.g., on user_id, status, agent_id.

2.8 Document the table in schema docs: sequence of lifecycle, example rows, typical queries.

# Task 3: WebhookLog Table Implementation

3.1 Write SQL migration for WebhookLog table: id, execution_id, agent_id, ip_address, user_agent, headers, payload, received_at.

3.2 Decide on whether execution_id should reference AgentExecution(execution_id) (optional). Implement foreign key if desired.

3.3 Create ORM/model file (WebhookLog.model.ts).

3.4 Add middleware or logging logic in backend to capture webhook calls (incoming to /api/agent-run and callback endpoint) and write to this table.

3.5 Implement tests to verify logging: mock webhook call, ensure log inserted with headers/payload.

3.6 Document the table: use case of audit/tracing, ensure data retention policy (e.g., drop logs after 90/180 days).

# Task 4: UserBudget Table Implementation

4.1 Define SQL migration for UserBudget table: user_id, budget_tokens, used_tokens, updated_at.

4.2 Integrate with user lifecycle: when a user is created, initialize their budget.

4.3 Implement logic in backend: when AgentExecution completed, decrement budget_tokens by token_cost, increment used_tokens, update updated_at.

4.4 Create ORM/model (UserBudget.model.ts) and service functions: getBudget(user_id), deductTokens(user_id, tokens).

4.5 Add tests: user has budget, runs agent, cost deducted, budget_remaining returned.

4.6 Document the budget model: examples, error handling (budget exceed), UI display integration.

# Task 5: JSON Webhook Payload Schemas

5.1 Define JSON Schema for Incoming Webhook Payload (Frontend → AgentRunner → n8n).

Fields: execution_id, agent_id, agent_name, timestamp, user_context { user_id, email, budget_remaining }, input_params, callback_url, auth_token.

5.2 Write validation logic (middleware) in Express to validate incoming payload against schema. Use a library like ajv.

5.3 Add tests: valid payload passes, invalid payload fails with 400 error.

5.4 Document schema in documentation (developer docs).

5.5 Version the schema in code/documentation for backward compatibility.

5.6 Define JSON Schema for Agent Workflow Callback Payload (n8n → AgentRunner).

Fields: execution_id, agent_id, status, token_cost, output_data, visualization_data { nodes, edges }, find_updates, error_message.

5.7 Develop validation logic for callback payload in Express callback endpoint.

5.8 Add tests: successful callback updates execution; status failed updates accordingly.

5.9 Document schema and data example.

# Task 6: Visualization Data Schema

6.1 Define visualization_data schema: nodes (array of node objects) and edges (array of edge objects).

Node object: id: string, label: string, type: string, metadata?: object.

Edge object: source_id: string, target_id: string, relationship_type: string, metadata?: object.

6.2 Add tests to ensure that models accept this structure, validate edges reference existing node ids if possible.

6.3 Document the visualization schema in developer docs with example JSON.

6.4 Implement service/helper to merge multiple visualization_data sets (for orchestrator workflow) by unioning nodes and edges and de-duplicating.

6.5 Add tests: merging two sets with overlapping nodes/edges produces union without duplication.

# Task 7: Backend Service Logic & Workflow Integration

7.1 Implement service method to create a new AgentExecution record when /api/agent-run is called.

7.2 Implement service logic to fetch agent metadata, send HTTP POST to n8n_webhook_url with correct headers (x-api-key, webhook_secret).

7.3 Add logic to immediately respond to frontend with status queued.

7.4 Implement callback service: validate payload, handle idempotency, update AgentExecution record, adjust UserBudget, insert WebhookLog entry.

7.5 Add logic for orchestrator mode: detect if agent.metadata.mode == ‘integrated’, and if so route to orchestrator path versus independent.

7.6 Add tests for service logic: simulate agent-run call, validate HTTP call to mock n8n; simulate callback, validate DB updates.

7.7 Document service logic, sequence diagrams of flow (user → API → n8n → callback → DB updates).

# Task 8: Lifecycle & Status Transitions

8.1 Define lifecycle state machine for statuses: queued → running → completed/failed.

8.2 In database/model enforce transitions: e.g., cannot move from completed back to queued.

8.3 Add tests verifying invalid transitions are rejected.

8.4 Update documentation of possible statuses, transition diagrams.

# Task 9: Schema Versioning & Migration Strategy

9.1 Decide on migration tooling (e.g., knex.js, typeorm, sequelize-cli).

9.2 Create initial migration files for each table.

9.3 Establish versioning convention for schema changes (e.g., date-prefix).

9.4 Define backup and change management policy: inform devs of major schema updates.

9.5 Add tests verifying migration apply/rollback.

9.6 Document migration strategy and schema change process (aligns with best practices from articles). 
cockroachlabs.com
+2
fivetran.com
+2

# Task 10: Documentation & Data Dictionary

10.1 Create a data-dictionary file (Markdown) listing each table, field, type, description, constraints, example value.

10.2 Include JSON schema files (incoming payload, callback payload, visualization_data).

10.3 Ensure naming conventions comply with best practices (singular table names, no reserved words) 
Integrate.io
+1

10.4 Publish documentation internally (e.g., in developer docs section) and include schema diagrams (ERDs).

10.5 Add version history of schemas: change log of field additions/removals.