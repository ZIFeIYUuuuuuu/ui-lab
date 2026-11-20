import { request } from "node:http";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { startAgent } from "../../apps/local-agent/src/server/http";

const origin = "http://127.0.0.1:3000";
let agent: Awaited<ReturnType<typeof startAgent>>;
let time: number;

beforeEach(async () => {
  time = Date.now();
  agent = await startAgent({ port: 0, now: () => time });
});

afterEach(async () => {
  await agent.stop();
});

function call(path: string, options?: { method?: string; code?: string; token?: string; origin?: string }) {
  const headers: Record<string, string> = { Origin: options?.origin ?? origin, "X-UI-Lab-Client": "1" };
  if (options?.token) headers.Authorization = `Bearer ${options.token}`;
  if (options?.code) headers["Content-Type"] = "application/json";
  return fetch(agent.url + path, {
    method: options?.method ?? "GET",
    headers,
    body: options?.code && JSON.stringify({ code: options.code }),
  });
}

async function pair() {
  const code = agent.issueCode()!.code;
  const response = await call("/v1/pair", { method: "POST", code });
  expect(response.status).toBe(200);
  return { code, ...(await response.json()) } as { code: string; token: string };
}

describe("loopback pairing", () => {
  it("discovers a running agent but refuses an unpaired or wrong bearer", async () => {
    expect(await (await call("/v1/health")).json()).toEqual({ protocol: "1", pairingAvailable: false });
    expect((await call("/v1/session")).status).toBe(401);
    expect((await call("/v1/session", { token: "x".repeat(43) })).status).toBe(401);
  });

  it("limits strict preflight to the configured origin and protocol headers", async () => {
    const response = await fetch(agent.url + "/v1/pair", {
      method: "OPTIONS",
      headers: {
        Origin: origin,
        "Access-Control-Request-Method": "POST",
        "Access-Control-Request-Headers": "content-type,x-ui-lab-client",
      },
    });
    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-origin")).toBe(origin);
    expect(response.headers.get("access-control-allow-methods")).toBe("POST");
    expect(response.headers.get("access-control-allow-credentials")).toBeNull();
    expect((await call("/v1/health", { origin: "https://malicious.example" })).status).toBe(403);
    expect((await fetch(agent.url + "/v1/health", { headers: { Origin: origin } })).status).toBe(403);
  });

  it("rejects a request whose Host does not match the loopback listener", async () => {
    const status = await new Promise<number | undefined>((resolve, reject) => {
      request(agent.url + "/v1/health", {
        headers: { Host: "malicious.example", Origin: origin, "X-UI-Lab-Client": "1" },
      }, (response) => {
        response.resume();
        resolve(response.statusCode);
      }).on("error", reject).end();
    });
    expect(status).toBe(403);
  });

  it("rejects an expired code and bounds incorrect guesses", async () => {
    const code = agent.issueCode()!.code;
    time += 120_000;
    expect((await call("/v1/pair", { method: "POST", code })).status).toBe(401);
    const newCode = agent.issueCode()!.code;
    for (let attempt = 0; attempt < 8; attempt++) {
      expect((await call("/v1/pair", { method: "POST", code: "x".repeat(32) })).status).toBe(401);
    }
    expect((await call("/v1/pair", { method: "POST", code: newCode })).status).toBe(401);
  });

  it("consumes the code, and disconnect invalidates the session and code", async () => {
    const { token, code } = await pair();
    expect((await call("/v1/pair", { method: "POST", code })).status).toBe(409);
    expect((await call("/v1/session", { token })).status).toBe(200);
    expect((await call("/v1/disconnect", { method: "POST", token })).status).toBe(204);
    expect((await call("/v1/pair", { method: "POST", code })).status).toBe(401);
    expect((await call("/v1/session", { token })).status).toBe(401);
  });

  it("rejects a revoked token even after another session pairs", async () => {
    const { token } = await pair();
    expect((await call("/v1/revoke", { method: "POST", token })).status).toBe(204);
    const newSession = await pair();
    const revoked = await call("/v1/session", { token });
    expect(revoked.status).toBe(401);
    expect(await revoked.json()).toEqual({ code: "revoked" });
    expect((await call("/v1/session", { token: newSession.token })).status).toBe(200);
  });

  it("ends idle sessions and stops serving requests on shutdown", async () => {
    const { token } = await pair();
    time += 30 * 60_000;
    expect((await call("/v1/session", { token })).status).toBe(401);
    await agent.stop();
    await expect(call("/v1/health")).rejects.toThrow();
  });
});
