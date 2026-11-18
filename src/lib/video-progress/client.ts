import { authFetch } from "@/store/auth";
import {
  isVideoProgressMessage,
  isTerminalVideoProgressStatus,
  VIDEO_PROGRESS_TICKET_PATH,
  VIDEO_PROGRESS_WS_PATH,
  type VideoProgressConnectionStatus,
  type VideoProgressMessage,
} from "./contracts";

type TicketResponse = Readonly<
  | { progressMode: "websocket"; ticket: string; expiresAt: number }
  | { progressMode: "polling" }
>;

type SubscribeInput = Readonly<{
  projectId: string;
  runId: string;
  onMessage: (message: VideoProgressMessage) => void;
  onStatus: (status: VideoProgressConnectionStatus) => void;
}>;

const MAX_RECONNECT_ATTEMPTS = 5;

class VideoProgressTicketError extends Error {
  constructor(readonly status: number) {
    super(`实时进度 ticket 获取失败（HTTP ${status}）`);
    this.name = "VideoProgressTicketError";
  }
}

export async function requestAutoCutProgressTicket(projectId: string, runId: string): Promise<TicketResponse> {
  const response = await authFetch(`/api/video/editing/projects/${encodeURIComponent(projectId)}/auto-cut-runs/${encodeURIComponent(runId)}${VIDEO_PROGRESS_TICKET_PATH}`, { cache: "no-store" });
  if (!response.ok) throw new VideoProgressTicketError(response.status);
  const payload = await response.json() as { progressMode?: unknown; ticket?: unknown; expiresAt?: unknown };
  if (payload.progressMode === "polling") return { progressMode: "polling" };
  if (!payload.ticket || typeof payload.expiresAt !== "number") throw new Error("实时进度 ticket 无效");
  return { progressMode: "websocket", ticket: String(payload.ticket), expiresAt: payload.expiresAt };
}

export function subscribeToAutoCutProgress(input: SubscribeInput): () => void {
  let disposed = false;
  let socket: WebSocket | null = null;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  let reconnectAttempt = 0;
  let terminal = false;

  const scheduleReconnect = () => {
    if (disposed || terminal || reconnectTimer !== null) return;
    if (reconnectAttempt >= MAX_RECONNECT_ATTEMPTS) {
      input.onStatus("unavailable");
      return;
    }
    reconnectAttempt += 1;
    input.onStatus("reconnecting");
    const delay = Math.min(10_000, 500 * 2 ** Math.min(reconnectAttempt - 1, 4));
    reconnectTimer = setTimeout(() => {
      reconnectTimer = null;
      void connect();
    }, delay);
  };

  const connect = async () => {
    if (disposed || terminal) return;
    input.onStatus(reconnectAttempt ? "reconnecting" : "connecting");
    try {
      const capability = await requestAutoCutProgressTicket(input.projectId, input.runId);
      if (capability.progressMode === "polling") {
        input.onStatus("polling");
        return;
      }
      if (disposed || terminal) return;
      socket = new WebSocket(createWebSocketUrl(capability.ticket));
      socket.onopen = () => {
        input.onStatus("connected");
      };
      socket.onmessage = (event) => {
        let payload: unknown;
        try { payload = JSON.parse(String(event.data)); } catch { return; }
        if (!isVideoProgressMessage(payload) || payload.projectId !== input.projectId || payload.runId !== input.runId) return;
        reconnectAttempt = 0;
        input.onMessage(payload);
        if (payload.type === "error") input.onStatus("unavailable");
        if (payload.type === "terminal" && isTerminalVideoProgressStatus(payload.run.status)) {
          terminal = true;
          input.onStatus("terminal");
          socket?.close();
        }
      };
      socket.onerror = () => {
        if (!disposed && !terminal) input.onStatus("unavailable");
      };
      socket.onclose = () => {
        socket = null;
        if (!disposed && !terminal) scheduleReconnect();
        else if (!disposed && terminal) input.onStatus("terminal");
      };
    } catch (error) {
      if (!disposed && !terminal) {
        input.onStatus("unavailable");
        if (error instanceof VideoProgressTicketError && [401, 403, 404, 503].includes(error.status)) return;
        scheduleReconnect();
      }
    }
  };

  void connect();
  return () => {
    disposed = true;
    if (reconnectTimer !== null) clearTimeout(reconnectTimer);
    reconnectTimer = null;
    socket?.close();
    socket = null;
    input.onStatus("closed");
  };
}

export function createWebSocketUrl(ticket: string): string {
  const configured = process.env.NEXT_PUBLIC_VIDEO_PROGRESS_WS_URL?.replace(/\/$/, "");
  if (configured) return `${configured}${VIDEO_PROGRESS_WS_PATH}?ticket=${encodeURIComponent(ticket)}`;
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  const configuredPort = process.env.NEXT_PUBLIC_VIDEO_PROGRESS_WS_PORT;
  const isDirectNext = ["127.0.0.1", "localhost", "::1"].includes(window.location.hostname) && window.location.port === "3000";
  const authority = configuredPort ? `${window.location.hostname}:${configuredPort}` : isDirectNext ? `127.0.0.1:3001` : window.location.host;
  return `${protocol}//${authority}${VIDEO_PROGRESS_WS_PATH}?ticket=${encodeURIComponent(ticket)}`;
}
