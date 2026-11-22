"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AGENT_PROTOCOL } from "@ui-lab/contracts";
import type { AgentConnectionState, AgentHealth, AgentPairingRequest, AgentPairingResponse, AgentSessionSnapshot, ProjectAuthorizationRequest, ProjectInspection, ProjectScanRequest } from "@ui-lab/contracts";
import type { DesignAnalysisRequest, DesignAnalysisResult } from "@ui-lab/contracts";
import { errorCode, isAgentIdentity, requestAgent } from "./client";

type AgentContextValue = {
  state: AgentConnectionState;
  canPair: boolean;
  hasSession: boolean;
  projects: ProjectInspection[];
  authorize: (directory: string) => Promise<string | undefined>;
  scan: (projectId: string) => Promise<string | undefined>;
  analyzeDesign: (request: DesignAnalysisRequest, signal: AbortSignal) => Promise<DesignAnalysisResult>;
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
  const [projects, setProjects] = useState<ProjectInspection[]>([]);
  const lastRevision = useRef<number | undefined>(undefined);
  const mutationEpoch = useRef(0);
  const token = useRef<string | undefined>(undefined);
  const offlineChoice = useRef(false);
  const endReason = useRef<"revoked" | "disconnected" | undefined>(undefined);

  useEffect(() => {
    let disposed = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      const sessionToken = token.current;
      const epoch = mutationEpoch.current;
      const stale = () => disposed || sessionToken !== token.current || epoch !== mutationEpoch.current;
      try {
        if (sessionToken) {
          const response = await requestAgent("/v1/session", { token: sessionToken });
          const data: unknown = await response.json();
          if (stale()) return;
          if (response.status === 401) {
            token.current = undefined;
            setHasSession(false);
            setProjects([]);
            lastRevision.current = undefined;
            endReason.current = typeof data === "object" && data && "code" in data && data.code === "revoked"
              ? "revoked" : "disconnected";
            setState({ status: endReason.current });
          } else if (response.ok && isAgentIdentity(data) && "projectRevision" in data && typeof data.projectRevision === "number"
            && "scanning" in data && typeof data.scanning === "boolean") {
            const snapshot: AgentSessionSnapshot = { ...data, projectRevision: data.projectRevision, scanning: data.scanning };
            if (snapshot.projectRevision !== lastRevision.current) {
              if (snapshot.projectRevision === 0) {
                setProjects([]);
              } else {
                const inventory = await requestAgent("/v1/projects", { token: sessionToken });
                if (!inventory.ok) throw new Error("Project inventory is unavailable.");
                const records: ProjectInspection[] = await inventory.json();
                if (!Array.isArray(records) || records.some((entry) => entry.report && entry.report.schemaVersion !== 1)) {
                  throw new Error("Unrecognized project inventory.");
                }
                if (stale()) return;
                setProjects(records);
              }
              lastRevision.current = snapshot.projectRevision;
            }
            setState({ status: snapshot.scanning ? "scanning" : "connected", session: snapshot });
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
        setProjects([]);
        lastRevision.current = undefined;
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
      lastRevision.current = undefined;
      setProjects([]);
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
      if (token.current !== sessionToken && token.current !== undefined) return undefined;
      token.current = undefined;
      setProjects([]);
      lastRevision.current = undefined;
      setHasSession(false);
      setCanPair(false);
      endReason.current = code === "revoked" || (response.ok && reason === "revoke") ? "revoked" : "disconnected";
      setState({ status: endReason.current });
      return undefined;
    } catch {
      return "The Agent could not be reached. To revoke immediately, type revoke in its terminal or stop the Agent.";
    }
  }

  async function changeProject(
    endpoint: "/v1/projects/authorize" | "/v1/projects/scan",
    body: ProjectAuthorizationRequest | ProjectScanRequest,
  ) {
    const sessionToken = token.current;
    if (!sessionToken) return "Pair the Local Agent before accessing projects.";
    mutationEpoch.current++;

    try {
      const response = await requestAgent(endpoint, { token: sessionToken, method: "POST", body });
      if (!response.ok) {
        const error = await response.json().catch(() => undefined);
        return typeof error?.message === "string" ? error.message.slice(0, 240) : "The Agent could not complete the project request.";
      }
      const record: ProjectInspection = await response.json();
      if (sessionToken !== token.current) return "This Agent session has ended.";
      setProjects([record]);
      if (record.project.status === "scanning") {
        setState((current) => current.status === "connected" ? { ...current, status: "scanning" } : current);
      }
      return undefined;
    } catch {
      return "The Local Agent could not be reached.";
    } finally {
      // A heartbeat might have started while the mutation was in flight.
      mutationEpoch.current++;
      lastRevision.current = undefined;
    }
  }

  async function analyzeDesign(request: DesignAnalysisRequest, signal: AbortSignal): Promise<DesignAnalysisResult> {
    const sessionToken = token.current;
    if (!sessionToken) throw new Error("请先与本地代理配对。");
    const response = await requestAgent("/v1/projects/design", {
      token: sessionToken, method: "POST", body: request, signal, timeoutMs: 230_000,
    });
    if (sessionToken !== token.current || response.status === 401) throw new Error("本地代理会话已结束。");
    if (response.status === 404) throw new Error("已授权扫描中找不到此组件，请重新扫描。");
    if (response.status === 409) throw new Error("本地代理正在分析另一个组件。");
    if (!response.ok) throw new Error("Codex 未能完成设计分析，请检查本机 Codex 登录状态和扫描报告。");
    return response.json();
  }

  return (
    <AgentContext.Provider value={{
      state, canPair, hasSession, projects, pair, endSession, analyzeDesign,
      authorize: (directory) => changeProject("/v1/projects/authorize", { directory }),
      scan: (projectId) => changeProject("/v1/projects/scan", { projectId }),
      markNotInstalled() {
        offlineChoice.current = true;
        setState({ status: "not-installed" });
      },
    }}>
      {children}
    </AgentContext.Provider>
  );
}
