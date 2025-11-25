import { Registry, Counter, Histogram } from "prom-client";

/**
 * Prometheus metrics registry
 */
export const register = new Registry();

/**
 * Agent execution latency histogram
 * Tracks execution duration in seconds
 * Metric: agent_execution_latency_seconds
 */
export const agentExecutionLatency = new Histogram({
  name: "agent_execution_latency_seconds",
  help: "Duration of agent execution in seconds",
  labelNames: ["agent_id", "status"],
  buckets: [0.1, 0.5, 1, 2, 5, 10, 30, 60, 120], // Buckets in seconds
  registers: [register],
});

/**
 * Agent execution status counter
 * Tracks total executions by status
 * Metric: agent_execution_status_total
 */
export const agentExecutionStatusTotal = new Counter({
  name: "agent_execution_status_total",
  help: "Total number of agent executions by status",
  labelNames: ["agent_id", "status"],
  registers: [register],
});

// Register default metrics (CPU, memory, etc.)
register.setDefaultLabels({
  app: "agent-runner",
});

export default {
  register,
  agentExecutionLatency,
  agentExecutionStatusTotal,
};

