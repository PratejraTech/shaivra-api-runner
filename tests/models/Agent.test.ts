import "reflect-metadata";
import { AppDataSource } from "../../src/config/index";
import { Agent, AgentMode } from "../../src/models/Agent.model";

describe("Agent Model", () => {
  beforeAll(async () => {
    await AppDataSource.initialize();
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    // Clean up before each test
    await AppDataSource.getRepository(Agent).delete({});
  });

  describe("CRUD Operations", () => {
    it("should create an agent", async () => {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent = agentRepository.create({
        agent_id: "test_agent",
        agent_name: "Test Agent",
        n8n_webhook_url: "https://example.com/webhook",
        webhook_secret: "secret123",
        mode: AgentMode.INDEPENDENT,
      });

      const savedAgent = await agentRepository.save(agent);
      expect(savedAgent.agent_id).toBe("test_agent");
      expect(savedAgent.agent_name).toBe("Test Agent");
      expect(savedAgent.mode).toBe(AgentMode.INDEPENDENT);
    });

    it("should read an agent by agent_id", async () => {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent = agentRepository.create({
        agent_id: "test_agent",
        agent_name: "Test Agent",
        n8n_webhook_url: "https://example.com/webhook",
        webhook_secret: "secret123",
        mode: AgentMode.INDEPENDENT,
      });
      await agentRepository.save(agent);

      const foundAgent = await agentRepository.findOne({
        where: { agent_id: "test_agent" },
      });

      expect(foundAgent).not.toBeNull();
      expect(foundAgent?.agent_id).toBe("test_agent");
    });

    it("should update an agent", async () => {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent = agentRepository.create({
        agent_id: "test_agent",
        agent_name: "Test Agent",
        n8n_webhook_url: "https://example.com/webhook",
        webhook_secret: "secret123",
        mode: AgentMode.INDEPENDENT,
      });
      await agentRepository.save(agent);

      agent.agent_name = "Updated Agent";
      await agentRepository.save(agent);

      const updatedAgent = await agentRepository.findOne({
        where: { agent_id: "test_agent" },
      });
      expect(updatedAgent?.agent_name).toBe("Updated Agent");
    });

    it("should delete an agent", async () => {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent = agentRepository.create({
        agent_id: "test_agent",
        agent_name: "Test Agent",
        n8n_webhook_url: "https://example.com/webhook",
        webhook_secret: "secret123",
        mode: AgentMode.INDEPENDENT,
      });
      await agentRepository.save(agent);

      await agentRepository.delete({ agent_id: "test_agent" });

      const deletedAgent = await agentRepository.findOne({
        where: { agent_id: "test_agent" },
      });
      expect(deletedAgent).toBeNull();
    });
  });

  describe("Mode Constraint Validation", () => {
    it("should accept independent mode", async () => {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent = agentRepository.create({
        agent_id: "test_agent",
        agent_name: "Test Agent",
        n8n_webhook_url: "https://example.com/webhook",
        webhook_secret: "secret123",
        mode: AgentMode.INDEPENDENT,
      });

      const savedAgent = await agentRepository.save(agent);
      expect(savedAgent.mode).toBe(AgentMode.INDEPENDENT);
    });

    it("should accept integrated mode", async () => {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent = agentRepository.create({
        agent_id: "test_agent",
        agent_name: "Test Agent",
        n8n_webhook_url: "https://example.com/webhook",
        webhook_secret: "secret123",
        mode: AgentMode.INTEGRATED,
      });

      const savedAgent = await agentRepository.save(agent);
      expect(savedAgent.mode).toBe(AgentMode.INTEGRATED);
    });
  });

  describe("Unique Constraint", () => {
    it("should enforce unique agent_id", async () => {
      const agentRepository = AppDataSource.getRepository(Agent);
      const agent1 = agentRepository.create({
        agent_id: "test_agent",
        agent_name: "Test Agent",
        n8n_webhook_url: "https://example.com/webhook",
        webhook_secret: "secret123",
        mode: AgentMode.INDEPENDENT,
      });
      await agentRepository.save(agent1);

      const agent2 = agentRepository.create({
        agent_id: "test_agent", // Duplicate ID
        agent_name: "Another Agent",
        n8n_webhook_url: "https://example.com/webhook2",
        webhook_secret: "secret456",
        mode: AgentMode.INDEPENDENT,
      });

      await expect(agentRepository.save(agent2)).rejects.toThrow();
    });
  });
});

