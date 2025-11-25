import { AppDataSource } from "../config/index";
import { UserBudget } from "../models/UserBudget.model";
import logger from "../utils/logger.util";
import { AppError } from "../middlewares/error.middleware";

/**
 * User Budget Service
 * Handles user budget operations: getBudget, deductTokens
 */
class UserBudgetService {
  private userBudgetRepository = AppDataSource.getRepository(UserBudget);

  /**
   * Get user budget
   * Returns user budget or creates one if it doesn't exist
   */
  async getBudget(userId: string): Promise<UserBudget> {
    try {
      let budget = await this.userBudgetRepository.findOne({
        where: { user_id: userId },
      });

      if (!budget) {
        // Create default budget if user doesn't have one
        budget = this.userBudgetRepository.create({
          user_id: userId,
          budget_tokens: 0,
          used_tokens: 0,
        });
        budget = await this.userBudgetRepository.save(budget);
        logger.info(`Created default budget for user: ${userId}`);
      }

      return budget;
    } catch (error) {
      logger.error(`Error getting budget for user ${userId}:`, error);
      throw new AppError("Failed to get user budget", 500);
    }
  }

  /**
   * Deduct tokens from user budget
   * Decrements budget_tokens and increments used_tokens
   */
  async deductTokens(userId: string, tokens: number): Promise<UserBudget> {
    try {
      const budget = await this.getBudget(userId);

      if (budget.remaining < tokens) {
        throw new AppError(
          `Insufficient budget. Required: ${tokens}, Available: ${budget.remaining}`,
          400
        );
      }

      budget.budget_tokens -= tokens;
      budget.used_tokens += tokens;
      budget.updated_at = new Date();

      const updatedBudget = await this.userBudgetRepository.save(budget);
      logger.info(
        `Deducted ${tokens} tokens from user ${userId}. Remaining: ${updatedBudget.remaining}`
      );

      return updatedBudget;
    } catch (error) {
      if (error instanceof AppError) {
        throw error;
      }
      logger.error(`Error deducting tokens for user ${userId}:`, error);
      throw new AppError("Failed to deduct tokens", 500);
    }
  }

  /**
   * Check if user has sufficient budget
   */
  async hasSufficientBudget(userId: string, requiredTokens: number): Promise<boolean> {
    try {
      const budget = await this.getBudget(userId);
      return budget.remaining >= requiredTokens;
    } catch (error) {
      logger.error(`Error checking budget for user ${userId}:`, error);
      return false;
    }
  }
}

export default new UserBudgetService();

