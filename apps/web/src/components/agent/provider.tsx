"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AGENT_PROTOCOL } from "@ui-lab/contracts";
import type { AgentConnectionState, AgentHealth, AgentPairingRequest, AgentPairingResponse } from "@ui-lab/contracts";
import { errorCode, isAgentIdentity, requestAgent } from "./client";

type AgentContextValue = {
  state: AgentConnectionState;
  canPair: boolean;
  hasSession: boolean;
  markNotInstalled: () => void;
  pair: (code: string) => Promise<string | undefined>;
  endSession: (reason: "disconnect" | "revoke") => Promise<string | undefined>;
};

const AgentContext = createContext<AgentContextValue | null>(null);

export function useAgent() {
  const context = useContext(AgentContext);
  if (!context) throw new Error("Local Agent provider is missing.");
  return context;
}

export const connectionLabels: Record<AgentConnectionState["status"], string> = {
  "not-installed": "Agent not installed",
  "not-running": "Agent not running",
  running: "Agent running",
  "awaiting-pairing": "Awaiting pairing",
  connected: "Connected",
  scanning: "Scanning",
  disconnected: "Disconnected",
  revoked: "Authorization revoked",
  error: "Connection error",
};

export function LocalAgentProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AgentConnectionState>({ status: "disconnected" });
  const [canPair, setCanPair] = useState(false);
  const [hasSession, setHasSession] = useState(false);
  const token = useRef<string | undefined>(undefined);
  const offlineChoice = useRef(false);
  const endReason = useRef<"revoked" | "disconnected" | undefined>(undefined);

  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      const sessionToken = token.current;
      const stale = () => disposed || sessionToken !== token.current;
      try {
        if (sessionToken) {
          const response = await requestAgent("/v1/session", { token: sessionToken });
          const data: unknown = await response.json();
          if (stale()) return;
          if (response.status === 401) {
            token.current = undefined;
            setHasSession(false);
            endReason.current = typeof data === "object" && data && "code" in data && data.code === "revoked"
              ? "revoked" : "disconnected";
            setState({ status: endReason.current });
          } else if (response.ok && isAgentIdentity(data)) {
            setState({ status: "connected", session: data });
          } else {
            setState({ status: "error", message: "The Local Agent returned an unexpected session response." });
          }
        } else {
          const response = await requestAgent("/v1/health");
          const data: Partial<AgentHealth> = await response.json();
          if (stale()) return;
          if (!response.ok || data.protocol !== AGENT_PROTOCOL || typeof data.pairingAvailable !== "boolean") {
            setCanPair(false);
            setState({ status: "error", message: "The service on the Agent port is incompatible." });
            return;
          }
          setCanPair(data.pairingAvailable);
          setState({ status: data.pairingAvailable ? "awaiting-pairing" : endReason.current ?? "running" });
        }
      } catch {
        if (stale()) return;
        setCanPair(false);
        setState({
          status: sessionToken || endReason.current ? endReason.current ?? "disconnected"
            : offlineChoice.current ? "not-installed" : "not-running",
        });
      } finally {
        if (!disposed) timer = setTimeout(poll, 1500);
      }
    }
    void poll();
    return () => {
      disposed = true;
      clearTimeout(timer);
    };
  }, []);

  async function pair(code: string) {
    try {
      const body: AgentPairingRequest = { code };
      const response = await requestAgent("/v1/pair", { method: "POST", body });
      if (!response.ok) return (await errorCode(response)) === "already-paired"
        ? "An Agent session is already active. Disconnect it or type revoke in the Agent terminal."
        : "The code was invalid or expired. Type pair in the Agent terminal for a fresh code.";
      const data: Partial<AgentPairingResponse> = await response.json();
      if (typeof data.token !== "string" || !/^[A-Za-z0-9_-]{43}$/.test(data.token) || !isAgentIdentity(data.session)) {
        return "The Local Agent returned an invalid pairing response.";
      }
      token.current = data.token;
      endReason.current = undefined;
      offlineChoice.current = false;
      setCanPair(false);
      setHasSession(true);
      setState({ status: "connected", session: data.session });
      return undefined;
    } catch {
      return "The Local Agent could not be reached. Check that it is running.";
    }
  }

  async function endSession(reason: "disconnect" | "revoke") {
    const sessionToken = token.current;
    if (!sessionToken) return undefined;
    try {
      const response = await requestAgent(`/v1/${reason}`, { method: "POST", token: sessionToken });
      if (!response.ok && response.status !== 401) return "The Local Agent could not end this session.";
      const code = response.status === 401 ? await errorCode(response) : undefined;
      token.current = undefined;
      setHasSession(false);
      setCanPair(false);
      endReason.current = code === "revoked" || (response.ok && reason === "revoke") ? "revoked" : "disconnected";
      setState({ status: endReason.current });
      return undefined;
    } catch {
      return "The Agent could not be reached. To revoke immediately, type revoke in its terminal or stop the Agent.";
    }
  }

  return (
    <AgentContext.Provider value={{
      state, canPair, hasSession, pair, endSession,
      markNotInstalled() {
        offlineChoice.current = true;
        setState({ status: "not-installed" });
      },
    }}>
      {children}
    </AgentContext.Provider>
  );
}
