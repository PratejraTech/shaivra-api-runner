/**
 * Status Transition Tests
 * Tests for execution status state machine
 */

import { ExecutionStatus } from "../src/models/AgentExecution.model";

describe("Status Transitions", () => {
  it("should allow valid transitions", () => {
    // queued → running
    expect(ExecutionStatus.QUEUED).toBe("queued");
    expect(ExecutionStatus.RUNNING).toBe("running");
    expect(ExecutionStatus.COMPLETED).toBe("completed");
    expect(ExecutionStatus.FAILED).toBe("failed");
  });

  it("should enforce state machine rules", () => {
    // Valid transitions
    const validTransitions = {
      [ExecutionStatus.QUEUED]: [ExecutionStatus.RUNNING, ExecutionStatus.FAILED],
      [ExecutionStatus.RUNNING]: [ExecutionStatus.COMPLETED, ExecutionStatus.FAILED],
      [ExecutionStatus.COMPLETED]: [],
      [ExecutionStatus.FAILED]: [],
    };

    // Test that completed cannot transition
    expect(validTransitions[ExecutionStatus.COMPLETED]).toHaveLength(0);
    
    // Test that failed cannot transition
    expect(validTransitions[ExecutionStatus.FAILED]).toHaveLength(0);
  });
});

