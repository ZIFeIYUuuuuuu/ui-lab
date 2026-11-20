import { AGENT_CLIENT_HEADER, AGENT_PORT, AGENT_PROTOCOL } from "@ui-lab/contracts";
import type { AgentErrorCode, AgentIdentity } from "@ui-lab/contracts";

const configuredPort = Number(process.env.NEXT_PUBLIC_UI_LAB_AGENT_PORT ?? AGENT_PORT);
const port = Number.isInteger(configuredPort) && configuredPort > 0 && configuredPort <= 65535
  ? configuredPort : AGENT_PORT;

export const agentUrl = `http://127.0.0.1:${port}`;

export function requestAgent(path: string, options: { token?: string; method?: "POST"; body?: object } = {}) {
  const headers: Record<string, string> = { [AGENT_CLIENT_HEADER]: AGENT_PROTOCOL };
  if (options.token) headers.Authorization = `Bearer ${options.token}`;
  if (options.body) headers["Content-Type"] = "application/json";
  return fetch(agentUrl + path, {
    method: options.method ?? "GET",
    headers,
    body: options.body && JSON.stringify(options.body),
    credentials: "omit",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(3000),
  });
}

export function isAgentIdentity(value: unknown): value is AgentIdentity {
  return typeof value === "object" && value !== null && "id" in value && typeof value.id === "string"
    && "connectedAt" in value && typeof value.connectedAt === "string";
}

export async function errorCode(response: Response): Promise<AgentErrorCode | undefined> {
  const data = await response.json().catch(() => undefined);
  return data?.code;
}
