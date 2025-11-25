import "reflect-metadata";
import { AppDataSource } from "../../src/config/index";
import { Agent, AgentMode } from "../../src/models/Agent.model";
import { AgentExecution, ExecutionStatus } from "../../src/models/AgentExecution.model";
import generateUUID from "../../src/utils/uuid.util";

describe("AgentExecution Model", () => {
  let testAgent: Agent;

  beforeAll(async () => {
    await AppDataSource.initialize();
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    // Create a test agent for foreign key constraint
    const agentRepository = AppDataSource.getRepository(Agent);
    testAgent = agentRepository.create({
      agent_id: "test_agent",
      agent_name: "Test Agent",
      n8n_webhook_url: "https://example.com/webhook",
      webhook_secret: "secret123",
      mode: AgentMode.INDEPENDENT,
    });
    await agentRepository.save(testAgent);

    // Clean up executions
    await AppDataSource.getRepository(AgentExecution).delete({});
  });

  afterEach(async () => {
    // Clean up
    await AppDataSource.getRepository(AgentExecution).delete({});
    await AppDataSource.getRepository(Agent).delete({});
  });

  describe("Insert Operations", () => {
    it("should create a new execution with queued status", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: testAgent.agent_id,
        user_id: "user_123",
        input_params: { test: "data" },
        status: ExecutionStatus.QUEUED,
        user_budget_remaining: 1000,
      });

      const savedExecution = await executionRepository.save(execution);
      expect(savedExecution.status).toBe(ExecutionStatus.QUEUED);
      expect(savedExecution.created_at).toBeDefined();
    });

    it("should default status to queued if not specified", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: testAgent.agent_id,
        user_id: "user_123",
        input_params: { test: "data" },
        user_budget_remaining: 1000,
      });

      const savedExecution = await executionRepository.save(execution);
      expect(savedExecution.status).toBe(ExecutionStatus.QUEUED);
    });
  });

  describe("Status Transitions", () => {
    it("should transition from queued to running", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: testAgent.agent_id,
        user_id: "user_123",
        input_params: { test: "data" },
        status: ExecutionStatus.QUEUED,
        user_budget_remaining: 1000,
      });
      await executionRepository.save(execution);

      execution.status = ExecutionStatus.RUNNING;
      execution.started_at = new Date();
      await executionRepository.save(execution);

      const updatedExecution = await executionRepository.findOne({
        where: { execution_id: execution.execution_id },
      });
      expect(updatedExecution?.status).toBe(ExecutionStatus.RUNNING);
      expect(updatedExecution?.started_at).toBeDefined();
    });

    it("should transition from running to completed", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: testAgent.agent_id,
        user_id: "user_123",
        input_params: { test: "data" },
        status: ExecutionStatus.RUNNING,
        started_at: new Date(),
        user_budget_remaining: 1000,
      });
      await executionRepository.save(execution);

      execution.status = ExecutionStatus.COMPLETED;
      execution.completed_at = new Date();
      execution.token_cost = 150;
      await executionRepository.save(execution);

      const updatedExecution = await executionRepository.findOne({
        where: { execution_id: execution.execution_id },
      });
      expect(updatedExecution?.status).toBe(ExecutionStatus.COMPLETED);
      expect(updatedExecution?.completed_at).toBeDefined();
      expect(updatedExecution?.token_cost).toBe(150);
    });

    it("should transition from running to failed", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: testAgent.agent_id,
        user_id: "user_123",
        input_params: { test: "data" },
        status: ExecutionStatus.RUNNING,
        started_at: new Date(),
        user_budget_remaining: 1000,
      });
      await executionRepository.save(execution);

      execution.status = ExecutionStatus.FAILED;
      execution.completed_at = new Date();
      execution.error_message = "Test error";
      await executionRepository.save(execution);

      const updatedExecution = await executionRepository.findOne({
        where: { execution_id: execution.execution_id },
      });
      expect(updatedExecution?.status).toBe(ExecutionStatus.FAILED);
      expect(updatedExecution?.error_message).toBe("Test error");
    });
  });

  describe("JSONB Fields", () => {
    it("should store and retrieve input_params as JSONB", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const inputParams = {
        target_url: "https://example.com",
        depth: 2,
        options: { include_subdomains: true },
      };

      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: testAgent.agent_id,
        user_id: "user_123",
        input_params: inputParams,
        user_budget_remaining: 1000,
      });
      await executionRepository.save(execution);

      const foundExecution = await executionRepository.findOne({
        where: { execution_id: execution.execution_id },
      });
      expect(foundExecution?.input_params).toEqual(inputParams);
    });

    it("should store and retrieve visualization_data as JSONB", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const visualizationData = {
        nodes: [
          { id: "n1", label: "Node 1", type: "Person" },
        ],
        edges: [
          { source_id: "n1", target_id: "n2", relationship_type: "MemberOf" },
        ],
      };

      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: testAgent.agent_id,
        user_id: "user_123",
        input_params: {},
        visualization_data: visualizationData,
        user_budget_remaining: 1000,
      });
      await executionRepository.save(execution);

      const foundExecution = await executionRepository.findOne({
        where: { execution_id: execution.execution_id },
      });
      expect(foundExecution?.visualization_data).toEqual(visualizationData);
    });
  });

  describe("Foreign Key Constraints", () => {
    it("should enforce foreign key to Agent", async () => {
      const executionRepository = AppDataSource.getRepository(AgentExecution);
      const execution = executionRepository.create({
        execution_id: generateUUID(),
        agent_id: "non_existent_agent",
        user_id: "user_123",
        input_params: {},
        user_budget_remaining: 1000,
      });

      await expect(executionRepository.save(execution)).rejects.toThrow();
    });
  });
});

