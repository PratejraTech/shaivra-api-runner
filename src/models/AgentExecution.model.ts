import {
  Entity,
  Column,
  PrimaryColumn,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  Index,
} from "typeorm";
import { Agent } from "./Agent.model";

/**
 * Execution Status Enum
 * Matches PostgreSQL enum: execution_status
 */
export enum ExecutionStatus {
  QUEUED = "queued",
  RUNNING = "running",
  COMPLETED = "completed",
  FAILED = "failed",
}

/**
 * AgentExecution Entity
 * Tracks the lifecycle and results of agent execution requests
 * Table: AgentExecution
 */
@Entity({ name: "agentexecution" })
export class AgentExecution {
  @PrimaryColumn({ type: "uuid", default: () => "gen_random_uuid()" })
  execution_id!: string;

  @Column({ type: "varchar", length: 255, nullable: false })
  @Index()
  agent_id!: string;

  @ManyToOne(() => Agent, { onDelete: "RESTRICT" })
  @JoinColumn({ name: "agent_id" })
  agent!: Agent;

  @Column({ type: "varchar", length: 255, nullable: false })
  @Index()
  user_id!: string;

  @Column({ type: "jsonb", nullable: false })
  input_params!: Record<string, any>;

  @Column({
    type: "enum",
    enum: ExecutionStatus,
    nullable: false,
    default: ExecutionStatus.QUEUED,
  })
  @Index()
  status!: ExecutionStatus;

  @Column({ type: "varchar", length: 500, nullable: true })
  callback_url?: string;

  @Column({ type: "integer", nullable: true })
  token_cost?: number;

  @Column({ type: "jsonb", nullable: true })
  visualization_data?: {
    nodes: Array<{
      id: string;
      label: string;
      type: string;
      metadata?: Record<string, any>;
    }>;
    edges: Array<{
      source_id: string;
      target_id: string;
      relationship_type: string;
      metadata?: Record<string, any>;
    }>;
  };

  @Column({ type: "jsonb", nullable: true })
  output_data?: Record<string, any>;

  @Column({ type: "text", nullable: true })
  error_message?: string;

  @CreateDateColumn({ type: "timestamp", default: () => "CURRENT_TIMESTAMP" })
  @Index()
  created_at!: Date;

  @Column({ type: "timestamp", nullable: true })
  started_at?: Date;

  @Column({ type: "timestamp", nullable: true })
  completed_at?: Date;

  @Column({ type: "integer", nullable: false })
  user_budget_remaining!: number;
}
