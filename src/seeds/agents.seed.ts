import { AppDataSource } from "../config/index";
import { Agent, AgentMode } from "../models/Agent.model";
import logger from "../utils/logger.util";

/**
 * Seed initial agents
 * Creates default agents: crawl_agent, triage_agent, report_agent, swarm_agent
 */
export async function seedAgents(): Promise<void> {
  try {
    const agentRepository = AppDataSource.getRepository(Agent);

    const agents: Partial<Agent>[] = [
      {
        agent_id: "crawl_agent",
        agent_name: "Web Crawler",
        n8n_webhook_url: "https://n8n.company.internal/webhook/agent/crawl_agent",
        webhook_secret: "crawl_agent_secret_123",
        mode: AgentMode.INDEPENDENT,
      },
      {
        agent_id: "triage_agent",
        agent_name: "Alert Triage",
        n8n_webhook_url: "https://n8n.company.internal/webhook/agent/triage_agent",
        webhook_secret: "triage_agent_secret_123",
        mode: AgentMode.INDEPENDENT,
      },
      {
        agent_id: "report_agent",
        agent_name: "Consolidated Report Generator",
        n8n_webhook_url: "https://n8n.company.internal/webhook/agent/report_agent",
        webhook_secret: "report_agent_secret_123",
        mode: AgentMode.INDEPENDENT,
      },
      {
        agent_id: "swarm_agent",
        agent_name: "Multi-Agent Swarm Orchestrator",
        n8n_webhook_url: "https://n8n.company.internal/webhook/orchestrator/swarm_agent",
        webhook_secret: "swarm_agent_secret_123",
        mode: AgentMode.INTEGRATED,
      },
    ];

    for (const agentData of agents) {
      const existingAgent = await agentRepository.findOne({
        where: { agent_id: agentData.agent_id! },
      });

      if (!existingAgent) {
        const agent = agentRepository.create(agentData as Agent);
        await agentRepository.save(agent);
        logger.info(`Seeded agent: ${agentData.agent_id}`);
      } else {
        logger.debug(`Agent already exists: ${agentData.agent_id}`);
      }
    }

    logger.info("Agent seeding completed");
  } catch (error) {
    logger.error("Error seeding agents:", error);
    throw error;
  }
}

/**
 * Run all seeds
 */
export async function runSeeds(): Promise<void> {
  try {
    await seedAgents();
    logger.info("All seeds completed successfully");
  } catch (error) {
    logger.error("Error running seeds:", error);
    throw error;
  }
}

