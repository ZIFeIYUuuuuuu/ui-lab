export const AGENT_PORT = 4318;
export const AGENT_CLIENT_HEADER = "x-ui-lab-client";
export const AGENT_PROTOCOL = "1";

export interface AgentPairingRequest {
  code: string;
}

export interface AgentIdentity {
  id: string;
  connectedAt: string;
}

export interface AgentSessionSnapshot extends AgentIdentity {
  projectRevision: number;
  scanning: boolean;
}

export interface AgentPairingResponse {
  token: string;
  session: AgentIdentity;
}

export interface AgentHealth {
  protocol: typeof AGENT_PROTOCOL;
  pairingAvailable: boolean;
}

export type AgentErrorCode =
  | "forbidden"
  | "unauthorized"
  | "revoked"
  | "invalid-request"
  | "invalid-code"
  | "already-paired"
  | "not-found"
  | "internal-error";

export interface AgentError {
  code: AgentErrorCode;
}

export type AgentConnectionState =
  | { status: "not-installed" | "not-running" | "running" | "awaiting-pairing" | "disconnected" | "revoked" }
  | { status: "connected" | "scanning"; session: AgentIdentity }
  | { status: "error"; message: string };
