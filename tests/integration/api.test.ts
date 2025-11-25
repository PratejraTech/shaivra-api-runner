import "reflect-metadata";
import request from "supertest";
import app from "../../src/app";
import { AppDataSource } from "../../src/config/index";
import { Agent, AgentMode } from "../../src/models/Agent.model";

describe("API Integration Tests", () => {
  beforeAll(async () => {
    await AppDataSource.initialize();
    // Seed a test agent
    const agentRepository = AppDataSource.getRepository(Agent);
    const testAgent = agentRepository.create({
      agent_id: "test_agent",
      agent_name: "Test Agent",
      n8n_webhook_url: "https://example.com/webhook",
      webhook_secret: "test_secret",
      mode: AgentMode.INDEPENDENT,
    });
    await agentRepository.save(testAgent);
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  describe("Health Check", () => {
    it("GET /health should return 200 OK", async () => {
      const response = await request(app).get("/health");
      expect(response.status).toBe(200);
      expect(response.body).toEqual({ status: "ok" });
    });
  });

  describe("Metrics Endpoint", () => {
    it("GET /metrics should return Prometheus metrics", async () => {
      const response = await request(app).get("/metrics");
      expect(response.status).toBe(200);
      expect(response.text).toContain("# HELP");
    });
  });

  describe("Agent Run Endpoint", () => {
    it("POST /api/agent-run should create execution with valid payload", async () => {
      const payload = {
        agent_id: "test_agent",
        user_context: {
          user_id: "user_123",
          budget_remaining: 1000,
        },
        input_params: {
          test: "data",
        },
        callback_url: "https://example.com/callback",
      };

      const response = await request(app)
        .post("/api/agent-run")
        .send(payload);

      expect(response.status).toBe(202);
      expect(response.body).toHaveProperty("execution_id");
      expect(response.body.status).toBe("queued");
    });

    it("POST /api/agent-run should reject invalid payload", async () => {
      const payload = {
        agent_id: "test_agent",
        // Missing required fields
      };

      const response = await request(app)
        .post("/api/agent-run")
        .send(payload);

      expect(response.status).toBe(400);
    });
  });
});

