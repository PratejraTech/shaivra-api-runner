import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn, Index } from "typeorm";

/**
 * Agent Mode Enum
 * Matches PostgreSQL enum: agent_mode
 */
export enum AgentMode {
  INDEPENDENT = "independent",
  INTEGRATED = "integrated",
}

/**
 * Agent Entity
 * Stores metadata and configuration for each agent available in the system
 * Table: Agent
 */
@Entity({ name: "agent" })
export class Agent {
  @PrimaryColumn({ type: "varchar", length: 255 })
  agent_id!: string;

  @Column({ type: "varchar", length: 255, nullable: false })
  agent_name!: string;

  @Column({ type: "varchar", length: 500, nullable: false })
  n8n_webhook_url!: string;

  @Column({ type: "varchar", length: 255, nullable: false })
  webhook_secret!: string;

  @Column({
    type: "enum",
    enum: AgentMode,
    nullable: false,
  })
  @Index()
  mode!: AgentMode;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  created_at!: Date;

  @UpdateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  updated_at!: Date;
}
