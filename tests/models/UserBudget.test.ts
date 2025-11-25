import "reflect-metadata";
import { AppDataSource } from "../../src/config/index";
import { UserBudget } from "../../src/models/UserBudget.model";

describe("UserBudget Model", () => {
  beforeAll(async () => {
    await AppDataSource.initialize();
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    await AppDataSource.getRepository(UserBudget).delete({});
  });

  describe("Budget Creation and Retrieval", () => {
    it("should create a user budget", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });

      const savedBudget = await budgetRepository.save(budget);
      expect(savedBudget.user_id).toBe("user_123");
      expect(savedBudget.budget_tokens).toBe(1000);
      expect(savedBudget.used_tokens).toBe(0);
    });

    it("should retrieve an existing budget", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      const foundBudget = await budgetRepository.findOne({
        where: { user_id: "user_123" },
      });

      expect(foundBudget).not.toBeNull();
      expect(foundBudget?.user_id).toBe("user_123");
    });
  });

  describe("Token Deduction Flow", () => {
    it("should deduct tokens correctly", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      budget.budget_tokens -= 150;
      budget.used_tokens += 150;
      await budgetRepository.save(budget);

      const updatedBudget = await budgetRepository.findOne({
        where: { user_id: "user_123" },
      });
      expect(updatedBudget?.budget_tokens).toBe(850);
      expect(updatedBudget?.used_tokens).toBe(150);
    });

    it("should calculate remaining budget correctly", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 200,
      });
      await budgetRepository.save(budget);

      expect(budget.remaining).toBe(800);
    });

    it("should handle multiple deductions", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      // First deduction
      budget.budget_tokens -= 100;
      budget.used_tokens += 100;
      await budgetRepository.save(budget);

      // Second deduction
      budget.budget_tokens -= 200;
      budget.used_tokens += 200;
      await budgetRepository.save(budget);

      const finalBudget = await budgetRepository.findOne({
        where: { user_id: "user_123" },
      });
      expect(finalBudget?.budget_tokens).toBe(700);
      expect(finalBudget?.used_tokens).toBe(300);
      expect(finalBudget?.remaining).toBe(700);
    });
  });

  describe("Insufficient Budget Handling", () => {
    it("should detect insufficient budget", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 100,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      expect(budget.remaining).toBe(100);
      expect(budget.remaining).toBeLessThan(150);
    });

    it("should handle zero budget", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 0,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      expect(budget.remaining).toBe(0);
    });
  });

  describe("Default Values", () => {
    it("should default budget_tokens to 0", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        used_tokens: 0,
      });

      const savedBudget = await budgetRepository.save(budget);
      expect(savedBudget.budget_tokens).toBe(0);
    });

    it("should default used_tokens to 0", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
      });

      const savedBudget = await budgetRepository.save(budget);
      expect(savedBudget.used_tokens).toBe(0);
    });
  });
});

