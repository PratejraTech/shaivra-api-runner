import { Entity, Column, PrimaryColumn, UpdateDateColumn, Index } from "typeorm";

/**
 * UserBudget Entity
 * Tracks user token budgets and usage
 * Table: UserBudget
 */
@Entity({ name: "userbudget" })
export class UserBudget {
  @PrimaryColumn({ type: "varchar", length: 255 })
  user_id!: string;

  @Column({ type: "integer", nullable: false, default: 0 })
  budget_tokens!: number;

  @Column({ type: "integer", nullable: false, default: 0 })
  used_tokens!: number;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  @Index()
  updated_at!: Date;

  /**
   * Calculate remaining budget
   */
  get remaining(): number {
    return this.budget_tokens - this.used_tokens;
  }
}

