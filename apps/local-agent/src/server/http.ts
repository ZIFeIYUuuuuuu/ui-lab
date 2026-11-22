import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { AGENT_CLIENT_HEADER, AGENT_PORT, AGENT_PROTOCOL } from "@ui-lab/contracts";
import type { AgentError, AgentErrorCode, AgentHealth, AgentSessionSnapshot, AgentPairingRequest, AgentPairingResponse, ProjectAuthorizationRequest, ProjectInspection, ProjectScanRequest, ScanError } from "@ui-lab/contracts";
import type { DesignAnalysisRequest, DesignAnalysisResult } from "@ui-lab/contracts";
import { runDesignAnalysis } from "../codex/design-workflow.ts";
import { asRecord } from "../codex/protocol.ts";
import { ScanFailure } from "../scanner/files.ts";
import { createProjects } from "./projects.ts";
import { createSessions } from "./session.ts";

const loopback = "127.0.0.1";
const bodyLimit = 4096;

const methods: Record<string, string> = {
  "/v1/health": "GET",
  "/v1/pair": "POST",
  "/v1/session": "GET",
  "/v1/disconnect": "POST",
  "/v1/revoke": "POST",
  "/v1/projects": "GET",
  "/v1/projects/authorize": "POST",
  "/v1/projects/scan": "POST",
  "/v1/projects/design": "POST",
};

const allowedHeaders = new Set([AGENT_CLIENT_HEADER, "authorization", "content-type"]);

function reply(response: ServerResponse, status: number, payload: AgentHealth | AgentSessionSnapshot | AgentPairingResponse | AgentError | ProjectInspection | ProjectInspection[] | ScanError | DesignAnalysisResult) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(payload));
}

function fail(response: ServerResponse, status: number, code: AgentErrorCode) {
  reply(response, status, { code });
}

async function readJson(request: IncomingMessage): Promise<unknown> {
  if (request.headers["content-type"] !== "application/json") return undefined;
  let length = 0;
  const chunks: Buffer[] = [];
  for await (const chunk of request.iterator({ destroyOnReturn: false })) {
    const buffer = Buffer.from(chunk);
    length += buffer.length;
    if (length > bodyLimit) return undefined;
    chunks.push(buffer);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    return undefined;
  }
}

function isStringField<K extends string>(data: unknown, field: K): data is Record<K, string> {
  return typeof data === "object" && data !== null && Object.hasOwn(data, field)
    && typeof (data as Record<K, unknown>)[field] === "string" && Object.keys(data).length === 1;
}

export async function startAgent({
  port = AGENT_PORT,
  webOrigin = "http://127.0.0.1:3000",
  now = Date.now,
}: { port?: number; webOrigin?: string; now?: () => number } = {}) {
  const origin = new URL(webOrigin);
  if (origin.hostname !== loopback || origin.protocol !== "http:" || origin.origin !== webOrigin) {
    throw new Error("Use a Web origin such as http://127.0.0.1:3000.");
  }

  const sessions = createSessions(now);
  const projects = createProjects();
  const analyzing = new WeakSet<AbortSignal>();
  let host: string;
  let stopped = false;

  async function handle(request: IncomingMessage, response: ServerResponse) {
    response.setHeader("Cache-Control", "no-store");
    response.setHeader("X-Content-Type-Options", "nosniff");
    response.setHeader("Vary", "Origin, Access-Control-Request-Method, Access-Control-Request-Headers");

    if (stopped || request.socket.remoteAddress !== loopback || request.headers.host !== host
      || request.headersDistinct.host?.length !== 1 || request.headersDistinct.origin?.length !== 1
      || request.headers.origin !== webOrigin) {
      return fail(response, 403, "forbidden");
    }

    const path = request.url ?? "";
    const method = Object.hasOwn(methods, path) ? methods[path] : undefined;
    if (!method) return fail(response, 404, "not-found");
    response.setHeader("Access-Control-Allow-Origin", webOrigin);

    if (request.method === "OPTIONS") {
      const headers = request.headers["access-control-request-headers"]?.toLowerCase().split(",").map((name) => name.trim()) ?? [];
      if (request.headers["access-control-request-method"] !== method
        || !headers.includes(AGENT_CLIENT_HEADER) || headers.some((name) => !allowedHeaders.has(name))) {
        return fail(response, 403, "forbidden");
      }
      response.setHeader("Access-Control-Allow-Methods", method);
      response.setHeader("Access-Control-Allow-Headers", [...allowedHeaders].join(", "));
      // Older Chromium local-network preflights still require an explicit opt-in.
      if (request.headers["access-control-request-private-network"] === "true") {
        response.setHeader("Access-Control-Allow-Private-Network", "true");
      }
      response.writeHead(204).end();
      return;
    }

    if (request.method !== method || request.headers[AGENT_CLIENT_HEADER] !== AGENT_PROTOCOL) {
      return fail(response, 403, "forbidden");
    }

    if (path === "/v1/health") {
      return reply(response, 200, { protocol: AGENT_PROTOCOL, pairingAvailable: sessions.pairingAvailable() });
    }
    if (path === "/v1/pair") {
      const data = await readJson(request);
      if (!isStringField(data, "code")) return fail(response, 400, "invalid-request");
      const credentials: AgentPairingRequest = data;
      const pairing = sessions.pair(credentials.code);
      if (typeof pairing === "string") return fail(response, pairing === "already-paired" ? 409 : 401, pairing);
      return reply(response, 200, pairing);
    }

    const session = sessions.authenticate(request.headers.authorization);
    if (typeof session === "string") return fail(response, 401, session);
    if (path === "/v1/session") {
      const snapshot: AgentSessionSnapshot = { ...session.identity, ...projects.activity(session.signal) };
      return reply(response, 200, snapshot);
    }
    if (path === "/v1/disconnect" || path === "/v1/revoke") {
      sessions.clear(path === "/v1/revoke" ? "revoked" : "disconnected");
      return response.writeHead(204).end();
    }
    if (path === "/v1/projects") return reply(response, 200, projects.list(session.signal));

    const data = await readJson(request);
    if (session.signal.aborted) return fail(response, 401, "unauthorized");
    if (path === "/v1/projects/authorize" && isStringField(data, "directory")) {
      const authorization: ProjectAuthorizationRequest = data;
      try {
        const project = await projects.authorize(authorization.directory, session.signal);
        if (session.signal.aborted) return fail(response, 401, "unauthorized");
        return reply(response, 201, project);
      } catch (error) {
        if (session.signal.aborted) return fail(response, 401, "unauthorized");
        if (error instanceof ScanFailure) return reply(response, 400, error.detail);
        return fail(response, 500, "internal-error");
      }
    }
    if (path === "/v1/projects/design") {
      const input = asRecord(data);
      if (!input || Object.keys(input).length !== 3 || typeof input.projectId !== "string"
        || typeof input.componentId !== "string" || input.componentId.length > 700
        || typeof input.goal !== "string" || !input.goal.trim() || input.goal.length > 1200) {
        return fail(response, 400, "invalid-request");
      }
      const selection: DesignAnalysisRequest = { projectId: input.projectId, componentId: input.componentId, goal: input.goal };
      const scope = projects.designSelection(selection.projectId, session.signal);
      if (!scope || !scope.report.components.some(({ id, kind }) => id === selection.componentId && ["custom", "page"].includes(kind))) {
        return fail(response, 404, "not-found");
      }
      if (analyzing.has(session.signal)) return fail(response, 409, "invalid-request");
      const disconnected = new AbortController();
      const cancel = () => disconnected.abort();
      response.once("close", cancel);
      analyzing.add(session.signal);
      try {
        const signal = AbortSignal.any([disconnected.signal, session.signal]);
        const analysis = await runDesignAnalysis(scope.root, scope.report, selection, signal);
        if (!signal.aborted) return reply(response, 200, analysis);
        if (!response.destroyed) return fail(response, 401, "unauthorized");
        return;
      } catch {
        if (!response.destroyed) return fail(response, session.signal.aborted ? 401 : 500,
          session.signal.aborted ? "unauthorized" : "internal-error");
        return;
      } finally {
        analyzing.delete(session.signal);
        response.off("close", cancel);
      }
    }
    if (path === "/v1/projects/scan" && isStringField(data, "projectId")) {
      const scan: ProjectScanRequest = data;
      const project = projects.startScan(scan.projectId, session.signal);
      return project ? reply(response, 202, project) : fail(response, 404, "not-found");
    }
    return fail(response, 400, "invalid-request");
  }

  const server = createServer({ requestTimeout: 10_000, headersTimeout: 5_000, connectionsCheckingInterval: 1_000 }, (request, response) => {
    void handle(request, response).catch(() => {
      if (!response.headersSent) fail(response, 500, "internal-error");
      else response.destroy();
    });
  });

  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen({ host: loopback, port, exclusive: true }, () => {
      server.off("error", reject);
      const address = server.address();
      if (!address || typeof address === "string") return reject(new Error("Agent could not bind to loopback."));
      host = `${loopback}:${address.port}`;
      resolve();
    });
  });

  return {
    url: `http://${host!}`,
    issueCode: sessions.issueCode,
    revoke: () => sessions.clear("revoked"),
    async stop() {
      if (stopped) return;
      stopped = true;
      sessions.clear("revoked");
      await new Promise<void>((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      });
    },
  };
}
