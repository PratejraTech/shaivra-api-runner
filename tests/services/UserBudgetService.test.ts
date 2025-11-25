import "reflect-metadata";
import { AppDataSource } from "../../src/config/index";
import { UserBudget } from "../../src/models/UserBudget.model";
import UserBudgetService from "../../src/services/userBudget.service";
import { AppError } from "../../src/middlewares/error.middleware";

describe("UserBudgetService", () => {
  beforeAll(async () => {
    await AppDataSource.initialize();
  });

  afterAll(async () => {
    await AppDataSource.destroy();
  });

  beforeEach(async () => {
    await AppDataSource.getRepository(UserBudget).delete({});
  });

  describe("getBudget", () => {
    it("should fetch existing budget", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      const fetchedBudget = await UserBudgetService.getBudget("user_123");
      expect(fetchedBudget).not.toBeNull();
      expect(fetchedBudget?.user_id).toBe("user_123");
      expect(fetchedBudget?.budget_tokens).toBe(1000);
    });

    it("should create default budget for non-existent user", async () => {
      const budget = await UserBudgetService.getBudget("non_existent_user");
      expect(budget).not.toBeNull();
      expect(budget.user_id).toBe("non_existent_user");
      expect(budget.budget_tokens).toBe(0);
      expect(budget.used_tokens).toBe(0);
    });
  });

  describe("deductTokens", () => {
    it("should successfully deduct tokens", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      const updatedBudget = await UserBudgetService.deductTokens("user_123", 150);
      expect(updatedBudget.budget_tokens).toBe(850);
      expect(updatedBudget.used_tokens).toBe(150);
    });

    it("should throw error for insufficient budget", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 100,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      await expect(
        UserBudgetService.deductTokens("user_123", 150)
      ).rejects.toThrow();
    });

    it("should throw error for negative tokens", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      await expect(
        UserBudgetService.deductTokens("user_123", -50)
      ).rejects.toThrow();
    });

    it("should create default budget if missing and fail deduction", async () => {
      // The service creates a default budget with 0 tokens, so deduction will fail
      await expect(
        UserBudgetService.deductTokens("new_user", 100)
      ).rejects.toThrow();
    });
  });

  describe("initializeBudget", () => {
    it("should initialize budget for new user", async () => {
      const budget = await UserBudgetService.initializeBudget("new_user", 500);
      expect(budget.user_id).toBe("new_user");
      expect(budget.budget_tokens).toBe(500);
      expect(budget.used_tokens).toBe(0);
    });

    it("should not re-initialize existing budget", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const existingBudget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 200,
      });
      await budgetRepository.save(existingBudget);

      const budget = await UserBudgetService.initializeBudget("user_123", 500);
      expect(budget.budget_tokens).toBe(1000); // Should keep existing budget
      expect(budget.used_tokens).toBe(200);
    });
  });

  describe("hasSufficientBudget", () => {
    it("should return true when budget is sufficient", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 1000,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      const hasBudget = await UserBudgetService.hasSufficientBudget("user_123", 500);
      expect(hasBudget).toBe(true);
    });

    it("should return false when budget is insufficient", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 100,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      const hasBudget = await UserBudgetService.hasSufficientBudget("user_123", 500);
      expect(hasBudget).toBe(false);
    });

    it("should return true when budget equals required", async () => {
      const budgetRepository = AppDataSource.getRepository(UserBudget);
      const budget = budgetRepository.create({
        user_id: "user_123",
        budget_tokens: 500,
        used_tokens: 0,
      });
      await budgetRepository.save(budget);

      const hasBudget = await UserBudgetService.hasSufficientBudget("user_123", 500);
      expect(hasBudget).toBe(true);
    });
  });
});

