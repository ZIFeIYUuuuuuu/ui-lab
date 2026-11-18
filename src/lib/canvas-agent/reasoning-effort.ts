/** 画布 Agent 思考强度。值直接对应 OpenAI 兼容的 reasoning_effort。 */
export const AGENT_REASONING_EFFORTS = ["none", "minimal", "low", "medium", "high"] as const;

export type AgentReasoningEffort = (typeof AGENT_REASONING_EFFORTS)[number];

export const DEFAULT_AGENT_REASONING_EFFORT: AgentReasoningEffort = "none";

export function isAgentReasoningEffort(value: unknown): value is AgentReasoningEffort {
  return typeof value === "string" && (AGENT_REASONING_EFFORTS as readonly string[]).includes(value);
}
