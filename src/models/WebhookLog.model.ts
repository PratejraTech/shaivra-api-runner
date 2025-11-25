import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from "typeorm";
import { AgentExecution } from "./AgentExecution.model";

/**
 * WebhookLog Entity
 * Audit log for all webhook requests
 * Table: WebhookLog
 */
@Entity({ name: "webhooklog" })
export class WebhookLog {
  @PrimaryGeneratedColumn({ type: "integer" })
  id!: number;

  @Column({ type: "uuid", nullable: true })
  @Index()
  execution_id?: string;

  @ManyToOne(() => AgentExecution, { onDelete: "SET NULL", nullable: true })
  @JoinColumn({ name: "execution_id" })
  execution?: AgentExecution;

  @Column({ type: "varchar", length: 255, nullable: true })
  @Index()
  agent_id?: string;

  @Column({ type: "varchar", length: 45, nullable: false })
  ip_address!: string;

  @Column({ type: "varchar", length: 500, nullable: true })
  user_agent?: string;

  @Column({ type: "jsonb", nullable: false })
  headers!: Record<string, any>;

  @Column({ type: "jsonb", nullable: false })
  payload!: Record<string, any>;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  @Index()
  received_at!: Date;
}
