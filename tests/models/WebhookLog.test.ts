import "reflect-metadata";
import { AppDataSource } from "../../src/config/index";
import { WebhookLog } from "../../src/models/WebhookLog.model";

describe("WebhookLog Model", () => {
  beforeAll(async () => {
    await AppDataSource.initialize();
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    await AppDataSource.getRepository(WebhookLog).delete({});
  });

  describe("Log Insertion", () => {
    it("should create a webhook log with all fields", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const log = webhookLogRepository.create({
        execution_id: "550e8400-e29b-41d4-a716-446655440000",
        agent_id: "test_agent",
        ip_address: "192.168.1.100",
        user_agent: "Mozilla/5.0",
        headers: {
          "content-type": "application/json",
          "x-api-key": "[REDACTED]",
        },
        payload: {
          execution_id: "550e8400-e29b-41d4-a716-446655440000",
          status: "completed",
        },
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.id).toBeDefined();
      expect(savedLog.ip_address).toBe("192.168.1.100");
      expect(savedLog.user_agent).toBe("Mozilla/5.0");
      expect(savedLog.received_at).toBeDefined();
    });

    it("should capture IP address correctly", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const log = webhookLogRepository.create({
        ip_address: "10.0.0.1",
        headers: {},
        payload: {},
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.ip_address).toBe("10.0.0.1");
    });

    it("should capture user-agent correctly", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const log = webhookLogRepository.create({
        ip_address: "192.168.1.100",
        user_agent: "curl/7.68.0",
        headers: {},
        payload: {},
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.user_agent).toBe("curl/7.68.0");
    });

    it("should store headers as JSONB", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const headers = {
        "content-type": "application/json",
        "x-api-key": "[REDACTED]",
        "x-forwarded-for": "192.168.1.1",
      };

      const log = webhookLogRepository.create({
        ip_address: "192.168.1.100",
        headers: headers,
        payload: {},
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.headers).toEqual(headers);
    });

    it("should store payload as JSONB", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const payload = {
        execution_id: "550e8400-e29b-41d4-a716-446655440000",
        agent_id: "test_agent",
        status: "completed",
        token_cost: 150,
      };

      const log = webhookLogRepository.create({
        ip_address: "192.168.1.100",
        headers: {},
        payload: payload,
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.payload).toEqual(payload);
    });
  });

  describe("Optional Fields", () => {
    it("should allow null execution_id", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const log = webhookLogRepository.create({
        ip_address: "192.168.1.100",
        headers: {},
        payload: {},
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.execution_id).toBeUndefined();
    });

    it("should allow null agent_id", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const log = webhookLogRepository.create({
        ip_address: "192.168.1.100",
        headers: {},
        payload: {},
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.agent_id).toBeUndefined();
    });

    it("should allow null user_agent", async () => {
      const webhookLogRepository = AppDataSource.getRepository(WebhookLog);
      const log = webhookLogRepository.create({
        ip_address: "192.168.1.100",
        headers: {},
        payload: {},
      });

      const savedLog = await webhookLogRepository.save(log);
      expect(savedLog.user_agent).toBeUndefined();
    });
  });
});

